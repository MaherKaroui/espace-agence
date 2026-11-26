import { createFileRoute } from "@tanstack/react-router";
import { requireCronAuth } from "@/lib/cron-auth";

/**
 * Alerte quotidienne (18 h Europe/Paris) : audits Qualiopi du lendemain inscrits au
 * calendrier — organisme, périmètre AF/BC/VAE/CFA, type d'audit, certificateur, auditeur.
 * Un mail chaque jour (même sans audit) + une notification Push sur le téléphone
 * quand au moins un audit est prévu.
 * Test : POST ?force=1&to=adresse → mail seul à cette adresse, ni Push ni anti-doublon.
 */

const APP_URL = "https://izisuivis.com";
const DESTINATAIRE = "izibusinessnadine@gmail.com";

const STATUS_LABELS: Record<string, string> = {
  planifie: "Planifié",
  en_attente: "En attente",
  realise: "Réalisé",
  certificat_a_recuperer: "Certificat à récupérer",
  certificat_recu: "Certificat reçu",
};

const clean = (v?: string | null) => (v ?? "").replace(/\s+/g, " ").trim();
const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

export const Route = createFileRoute("/api/public/hooks/audits-demain")({
  server: {
    handlers: {
      GET: async () => Response.json({ ok: true, hint: "POST pour envoyer les audits Qualiopi du lendemain" }),
      POST: async ({ request }) => {
        const denied = requireCronAuth(request);
        if (denied) return denied;
        try {
          const url = new URL(request.url);
          const force = url.searchParams.get("force") === "1";
          const to = url.searchParams.get("to")?.trim() || undefined;
          if (to && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
            return Response.json({ ok: false, error: "adresse invalide" }, { status: 400 });
          }
          const { isParisHour } = await import("@/lib/supervision.server");
          if (!force && !isParisHour(18)) {
            return Response.json({ ok: true, skipped: "hors créneau 18h Europe/Paris" });
          }

          const { parisDateKey } = await import("@/lib/daily-activity-report.server");
          const { parseFormation, dateFr } = await import("@/lib/certificat-mails");
          const { sendAppEmail } = await import("@/lib/email/send.server");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as any;

          const demain = parisDateKey(new Date(Date.now() + 86_400_000));
          // Audit d'un jour (audit_date) ou sur plusieurs jours (audit_date → audit_date_end).
          const { data: rows, error } = await db
            .from("qualiopi_calendar_events")
            .select("organism_name, formation, certificate_status, audit_date, audit_date_end, auditor_name, certifier_name, certifier_organization, status, observation")
            .lte("audit_date", demain)
            .or(`audit_date.eq.${demain},audit_date_end.gte.${demain}`)
            .neq("status", "annule")
            .order("organism_name");
          if (error) throw error;

          const audits = (rows ?? []).map((r: any) => {
            const { codes, auditType } = parseFormation(r.formation, r.certificate_status);
            const multi = r.audit_date_end && r.audit_date_end !== r.audit_date;
            return {
              organisme: clean(r.organism_name) || "Organisme non renseigné",
              perimetre: codes.length ? codes.join(", ") : clean(r.formation) || "Non renseigné",
              typeAudit: auditType ? cap(auditType) : "Non renseigné",
              certificateur: clean(r.certifier_name) || clean(r.certifier_organization) || "Non renseigné",
              auditeur: clean(r.auditor_name) || "Non renseigné",
              statut: STATUS_LABELS[r.status] ?? r.status,
              periode: multi ? `Du ${dateFr(r.audit_date)} au ${dateFr(r.audit_date_end)}` : undefined,
              observation: clean(r.observation) || undefined,
            };
          });
          const dateLabel = `demain ${dateFr(demain, true)}`;

          if (to) {
            const res = await sendAppEmail({ templateName: "audits-demain", recipientEmail: to, templateData: { dateLabel, audits, appUrl: APP_URL } });
            return Response.json({ ok: res.success, test: true, date: demain, audits: audits.length, res });
          }

          const { data: profil } = await db.from("profiles").select("id").eq("email", DESTINATAIRE).maybeSingle();
          // Anti-doublon (cron lancé à 16 h et 17 h UTC pour couvrir l'heure d'été) : une seule alerte par jour.
          if (profil?.id) {
            const { data: claimed, error: claimErr } = await db.from("pc_rappels_envoyes")
              .upsert({ kind: "audits_demain", entity_id: profil.id, cle: demain }, { onConflict: "kind,entity_id,cle", ignoreDuplicates: true })
              .select("kind");
            if (claimErr) throw claimErr;
            if ((claimed ?? []).length === 0) return Response.json({ ok: true, skipped: "déjà envoyé", date: demain });
          }

          const mail = await sendAppEmail({
            templateName: "audits-demain",
            recipientEmail: DESTINATAIRE,
            idempotencyKey: `audits-demain-${demain}`,
            templateData: { dateLabel, audits, appUrl: APP_URL },
          });

          let push = false;
          if (profil?.id && audits.length > 0) {
            const detail = audits.map((a: any) => `${a.organisme} (${a.perimetre} · ${a.typeAudit} · ${a.certificateur} · ${a.auditeur})`).join(" — ");
            const { error: nErr } = await db.from("notifications").insert({
              user_id: profil.id,
              type: "rappel",
              titre: `${audits.length} audit(s) Qualiopi demain`,
              message: detail.slice(0, 1000),
              link: "/admin/calendrier-qualiopi",
            });
            if (nErr) console.error("[audits-demain] notification failed", nErr.message);
            push = !nErr;
          }

          return Response.json({ ok: mail.success, date: demain, audits: audits.length, mail, push });
        } catch (e: any) {
          console.error("[audits-demain] failed", e);
          return Response.json({ ok: false, error: e?.message ?? String(e) }, { status: 500 });
        }
      },
    },
  },
});
