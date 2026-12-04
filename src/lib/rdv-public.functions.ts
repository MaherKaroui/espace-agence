import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  RDV_CLOSE_HOUR, RDV_OPEN_HOUR, findRdvType, formatRdvParis, parisDateTime,
} from "@/lib/rdv";

/**
 * Prise de rendez-vous publique (page /rdv, sans compte).
 * Écrit avec la clé service : le visiteur n'a aucun accès direct à la table,
 * il ne voit que les heures libres, jamais les rendez-vous des autres.
 */

const MIN_NOTICE_MS = 2 * 3600_000;
const MAX_AHEAD_DAYS = 90;
const MAX_PENDING_PER_EMAIL = 3;

const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const rdvTypeLabel = z.string().refine((v) => !!findRdvType(v), "Type de rendez-vous inconnu");

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Heures de début libres (heure de Paris) pour ce jour et ce type de rendez-vous. */
async function freeHours(date: string, minutes: number): Promise<number[]> {
  const dayStart = parisDateTime(date, RDV_OPEN_HOUR);
  const dayEnd = parisDateTime(date, RDV_CLOSE_HOUR);
  const now = Date.now();
  if (dayStart.getTime() > now + MAX_AHEAD_DAYS * 86400_000) return [];

  const { data, error } = await (await db())
    .from("rendez_vous")
    .select("starts_at, ends_at")
    .not("status", "in", "(annule,refuse)")
    .lt("starts_at", dayEnd.toISOString())
    .gt("ends_at", dayStart.toISOString());
  if (error) throw new Error("Impossible de lire les disponibilités");
  const busy = (data ?? []).map((r) => [new Date(r.starts_at).getTime(), new Date(r.ends_at).getTime()]);

  const hours: number[] = [];
  for (let h = RDV_OPEN_HOUR; h < RDV_CLOSE_HOUR; h++) {
    const start = parisDateTime(date, h).getTime();
    const end = start + minutes * 60_000;
    if (end > dayEnd.getTime()) continue;
    if (start < now + MIN_NOTICE_MS) continue;
    // Les créneaux sont à l'heure pile : une heure entamée par un RDV est prise.
    const slotEnd = Math.max(end, start + 3600_000);
    if (busy.some(([s, e]) => s < slotEnd && e > start)) continue;
    hours.push(h);
  }
  return hours;
}

export const getRdvAvailability = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ date: ymd, rdvType: rdvTypeLabel }).parse(d))
  .handler(async ({ data }) => {
    return { hours: await freeHours(data.date, findRdvType(data.rdvType)!.minutes) };
  });

export const requestRdv = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      prenom: z.string().trim().min(1).max(80),
      nom: z.string().trim().min(1).max(80),
      email: z.string().trim().toLowerCase().email().max(200),
      telephone: z.union([z.literal(""), z.string().trim().regex(/^\+?[\d\s.()-]{8,20}$/, "Numéro de téléphone invalide")]).optional(),
      rdvType: rdvTypeLabel,
      date: ymd,
      hour: z.number().int().min(RDV_OPEN_HOUR).max(RDV_CLOSE_HOUR - 1),
      message: z.string().trim().max(1000).optional(),
      // Champ piège invisible : rempli uniquement par les robots.
      website: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };
    const type = findRdvType(data.rdvType)!;
    const supabase = await db();

    const { count } = await supabase
      .from("rendez_vous")
      .select("id", { count: "exact", head: true })
      .eq("guest_email", data.email)
      .eq("status", "en_attente")
      .gte("starts_at", new Date().toISOString());
    if ((count ?? 0) >= MAX_PENDING_PER_EMAIL) {
      return { ok: false as const, error: "Vous avez déjà plusieurs demandes en attente. Nous revenons vers vous rapidement." };
    }

    const hours = await freeHours(data.date, type.minutes);
    if (!hours.includes(data.hour)) {
      return { ok: false as const, error: "Ce créneau n'est plus disponible, choisissez-en un autre." };
    }

    const start = parisDateTime(data.date, data.hour);
    const end = new Date(start.getTime() + type.minutes * 60_000);
    const { data: row, error } = await supabase
      .from("rendez_vous")
      .insert({
        client_id: null,
        guest_prenom: data.prenom,
        guest_nom: data.nom,
        guest_email: data.email,
        guest_telephone: data.telephone?.trim() || null,
        rdv_type: type.label,
        notes: data.message || null,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        status: "en_attente",
      })
      .select("id")
      .single();
    if (error) {
      if (error.message.includes("rendez_vous_slot_unique")) {
        return { ok: false as const, error: "Ce créneau vient d'être réservé, choisissez-en un autre." };
      }
      console.error("[rdv-public] insert failed", error.message);
      return { ok: false as const, error: "La demande n'a pas pu être enregistrée. Réessayez." };
    }

    const { sendAppEmail } = await import("@/lib/email/send.server");
    const { APP_URL } = await import("@/lib/app-url");
    const startsAt = formatRdvParis(start);
    const clientName = `${data.prenom} ${data.nom}`;
    await Promise.all([
      sendAppEmail({
        templateName: "admin-new-rdv",
        idempotencyKey: `admin-new-rdv-${row.id}`,
        templateData: { clientName, clientEmail: data.email, clientPhone: data.telephone?.trim() || undefined, rdvType: type.label, startsAt, notes: data.message, appUrl: APP_URL },
      }),
      sendAppEmail({
        templateName: "client-rdv-statut",
        recipientEmail: data.email,
        idempotencyKey: `client-rdv-recu-${row.id}`,
        templateData: { statut: "en_attente", prenom: data.prenom, rdvType: type.label, dateLabel: startsAt },
      }),
    ]);
    return { ok: true as const };
  });
