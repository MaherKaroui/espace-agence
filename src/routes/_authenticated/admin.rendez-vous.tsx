import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Check, X, CalendarClock, CalendarCog, Search, CreditCard, Link2, Copy, Send } from "lucide-react";
import { sendTransactionalEmail } from "@/lib/email/send";
import { APP_URL } from "@/lib/app-url";
import { RDV_PUBLIC_PATH, formatRdvParis, rdvIsDistanciel } from "@/lib/rdv";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LoadingState, EmptyState, ErrorState } from "@/components/state-views";
import { RdvCalendar, getRdvStatusStyle } from "@/components/rdv-calendar";


export const Route = createFileRoute("/_authenticated/admin/rendez-vous")({
  head: () => ({ meta: [{ title: "Rendez-vous — Admin" }] }),
  beforeLoad: async ({ context }) => {
    const u = { user: context.user };
    if (!u.user) throw redirect({ to: "/auth" });
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
    const ok = roles?.some((r) => ["admin","direction"].includes(r.role));
    if (!ok) throw redirect({ to: "/dashboard" });
  },
  component: AdminRdv,
});

type Rdv = {
  id: string;
  client_id: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  notes: string | null;
  rdv_type: string | null;
  payment_url: string | null;
  guest_prenom: string | null;
  guest_nom: string | null;
  guest_email: string | null;
  guest_telephone: string | null;
  profiles?: { nom: string | null; prenom: string | null; email: string | null } | null;
};

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const BOOKING_URL = `${APP_URL}${RDV_PUBLIC_PATH}`;

function isPaymentUrl(v: string) {
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** E-mail au client (compte ou visiteur de la page /rdv) ; n'interrompt jamais l'action. */
function emailClient(r: Rdv, statut: string, extra: { startsAt?: string; paymentUrl?: string | null } = {}) {
  const to = r.profiles?.email ?? r.guest_email;
  if (!to) return;
  sendTransactionalEmail({
    templateName: "client-rdv-statut",
    recipientEmail: to,
    idempotencyKey: `client-rdv-${statut}-${r.id}-${extra.startsAt ?? r.starts_at}-${extra.paymentUrl ?? ""}`,
    templateData: {
      statut,
      prenom: r.profiles?.prenom ?? r.guest_prenom,
      rdvType: r.rdv_type,
      dateLabel: formatRdvParis(extra.startsAt ?? r.starts_at),
      paymentUrl: "paymentUrl" in extra ? extra.paymentUrl : r.payment_url,
      bookingUrl: r.client_id ? `${APP_URL}/rendez-vous` : BOOKING_URL,
    },
  });
}

function AdminRdv() {
  const qc = useQueryClient();
  const [accepting, setAccepting] = useState<Rdv | null>(null);
  const [paying, setPaying] = useState<Rdv | null>(null);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [reschedule, setReschedule] = useState<Rdv | null>(null);
  const [newDate, setNewDate] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "en_attente" | "confirme" | "refuse" | "annule">("all");


  const { data: rdvs = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-rendez-vous"],
    // Les demandes arrivent aussi de la page publique /rdv : la liste se met à jour seule.
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rendez_vous")
        .select("id, client_id, starts_at, ends_at, status, notes, rdv_type, payment_url, guest_prenom, guest_nom, guest_email, guest_telephone")
        .order("starts_at", { ascending: true });
      if (error) throw error;
      const list = (data ?? []) as Rdv[];
      const ids = Array.from(new Set(list.map((r) => r.client_id).filter((id): id is string => !!id)));
      if (ids.length) {
        const { data: profs } = await supabase
          .from("profiles").select("id, nom, prenom, email").in("id", ids);
        const m = new Map((profs ?? []).map((p) => [p.id, p]));
        for (const r of list) {
          const p = r.client_id ? m.get(r.client_id) : undefined;
          if (p) r.profiles = { nom: p.nom, prenom: p.prenom, email: p.email };
        }
      }
      return list;
    },
  });

  const decide = useMutation({
    mutationFn: async ({ rdv, status, payment }: { rdv: Rdv; status: "confirme" | "refuse" | "annule"; payment?: string }) => {
      const payment_url = status === "confirme" ? (payment?.trim() || null) : rdv.payment_url;
      const { error } = await supabase.from("rendez_vous").update({ status, payment_url }).eq("id", rdv.id);
      if (error) throw error;
      emailClient(rdv, status, { paymentUrl: payment_url });
    },
    onSuccess: (_, v) => {
      setAccepting(null);
      setPaymentUrl("");
      toast.success(
        v.status === "confirme" ? "Rendez-vous accepté" :
        v.status === "refuse" ? "Rendez-vous refusé" : "Rendez-vous annulé"
      );
      qc.invalidateQueries({ queryKey: ["admin-rendez-vous"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const setPayment = useMutation({
    mutationFn: async ({ rdv, url }: { rdv: Rdv; url: string }) => {
      const payment_url = url.trim() || null;
      const { error } = await supabase.from("rendez_vous").update({ payment_url }).eq("id", rdv.id);
      if (error) throw error;
      if (payment_url) emailClient(rdv, "paiement", { paymentUrl: payment_url });
    },
    onSuccess: (_, v) => {
      toast.success(v.url.trim() ? "Lien de paiement envoyé au client" : "Lien de paiement retiré");
      setPaying(null);
      setPaymentUrl("");
      qc.invalidateQueries({ queryKey: ["admin-rendez-vous"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const invite = useMutation({
    mutationFn: async (to: string) => {
      const ok = await sendTransactionalEmail({
        templateName: "rdv-invitation",
        recipientEmail: to.trim(),
        templateData: { bookingUrl: BOOKING_URL },
      });
      if (!ok) throw new Error("L'e-mail n'a pas pu être envoyé");
    },
    onSuccess: () => {
      toast.success("Lien de prise de rendez-vous envoyé");
      setInviteEmail("");
    },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(BOOKING_URL);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible, sélectionnez le lien à la main");
    }
  };

  const replan = useMutation({
    mutationFn: async ({ rdv, when }: { rdv: Rdv; when: string }) => {
      const start = new Date(when);
      if (isNaN(start.getTime())) throw new Error("Date invalide");
      const durMs = Math.max(15 * 60 * 1000, new Date(rdv.ends_at).getTime() - new Date(rdv.starts_at).getTime());
      const end = new Date(start.getTime() + durMs);
      const { error } = await supabase
        .from("rendez_vous")
        .update({ starts_at: start.toISOString(), ends_at: end.toISOString(), status: "confirme" })
        .eq("id", rdv.id);
      if (error) throw error;
      // Notification manuelle (le trigger ne se déclenche que sur changement de statut)
      if (rdv.client_id) {
        const d_str = start.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
        await supabase.from("notifications").insert({
          user_id: rdv.client_id,
          type: "rdv" as any,
          titre: "Rendez-vous replanifié",
          message: `Votre rendez-vous a été replanifié au ${d_str}.`,
          link: "/rendez-vous",
        });
      }
      emailClient(rdv, "replanifie", { startsAt: start.toISOString() });
    },
    onSuccess: () => {
      toast.success("Rendez-vous replanifié");
      setReschedule(null);
      setNewDate("");
      qc.invalidateQueries({ queryKey: ["admin-rendez-vous"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const openReschedule = (r: Rdv) => {
    setReschedule(r);
    setNewDate(toLocalInput(r.starts_at));
  };

  const clientName = (r: Rdv) =>
    r.profiles ? `${r.profiles.prenom ?? ""} ${r.profiles.nom ?? ""}`.trim() || r.profiles.email || "Client"
      : `${r.guest_prenom ?? ""} ${r.guest_nom ?? ""}`.trim() || r.guest_email || "Client";
  const clientEmail = (r: Rdv) => r.profiles?.email ?? r.guest_email ?? "";

  const matches = (r: Rdv) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (!q.trim()) return true;
    const name = clientName(r).toLowerCase();
    const email = clientEmail(r).toLowerCase();
    const s = q.toLowerCase();
    return name.includes(s) || email.includes(s);
  };

  const filteredRdvs = rdvs.filter(matches);
  const rdvById = new Map(rdvs.map((r) => [r.id, r]));
  const calendarItems = filteredRdvs.map((r) => ({
    ...r,
    clientName: clientName(r),
    clientEmail: clientEmail(r),
  }));
  const pending = rdvs.filter((r) => r.status === "en_attente").filter(matches);
  const upcoming = rdvs.filter((r) => r.status === "confirme" && new Date(r.starts_at) >= new Date()).filter(matches);
  const history = rdvs.filter((r) => !(r.status === "en_attente") && !(r.status === "confirme" && new Date(r.starts_at) >= new Date())).filter(matches);


  const fmt = (iso: string) =>
    new Date(iso).toLocaleString("fr-FR", { weekday: "short", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  const fmtHour = (iso: string) =>
    new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  const fmtDay = (iso: string) =>
    new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Paris" });


  const statusLabel = (s: string) =>
    s === "en_attente" ? "En attente" :
    s === "confirme" ? "Confirmé" :
    s === "refuse" ? "Refusé" :
    s === "annule" ? "Annulé" : s;

  // Regroupement par jour pour les RDV à venir
  const upcomingByDay = (() => {
    const groups = new Map<string, Rdv[]>();
    for (const r of upcoming) {
      const key = new Date(r.starts_at).toDateString();
      const arr = groups.get(key) ?? [];
      arr.push(r);
      groups.set(key, arr);
    }
    return Array.from(groups.entries()).map(([key, items]) => ({ key, day: items[0].starts_at, items }));
  })();

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Rendez-vous" }]} />
      <div>
        <h1 className="font-display text-2xl sm:text-3xl flex items-center gap-2">
          <CalendarClock className="h-6 w-6 sm:h-7 sm:w-7 text-gold shrink-0" /> Demandes de rendez-vous
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Acceptez, refusez ou replanifiez les créneaux demandés, avec ou sans lien de paiement.</p>
      </div>

      <Card className="p-3 sm:p-4 space-y-3">
        <div className="flex items-center gap-2 font-medium text-sm sm:text-base">
          <Link2 className="h-4 w-4 text-gold shrink-0" /> Lien de prise de rendez-vous (sans compte)
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input readOnly value={BOOKING_URL} className="flex-1 min-w-0" onFocus={(e) => e.currentTarget.select()} aria-label="Lien de prise de rendez-vous" />
          <Button variant="outline" className="w-full sm:w-auto shrink-0" onClick={copyLink}><Copy className="h-4 w-4 mr-1" /> Copier</Button>
        </div>
        <form
          className="flex flex-col sm:flex-row gap-2"
          onSubmit={(e) => { e.preventDefault(); if (inviteEmail.trim()) invite.mutate(inviteEmail); }}
        >
          <Input type="email" required placeholder="E-mail du destinataire" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="flex-1 min-w-0" aria-label="E-mail du destinataire" />
          <Button type="submit" className="w-full sm:w-auto shrink-0" disabled={invite.isPending}><Send className="h-4 w-4 mr-1" /> {invite.isPending ? "Envoi…" : "Envoyer le lien"}</Button>
        </form>
      </Card>

      {isError && (
        <ErrorState description="Impossible de charger les rendez-vous." onRetry={() => refetch()} />
      )}

      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
          <Input className="pl-9" placeholder="Rechercher un client (nom, e-mail)…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="en_attente">En attente</SelectItem>
            <SelectItem value="confirme">Confirmés</SelectItem>
            <SelectItem value="refuse">Refusés</SelectItem>
            <SelectItem value="annule">Annulés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <section>
        <h2 className="font-medium mb-3 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-warning" />
          En attente ({pending.length})
        </h2>
        {isLoading ? (
          <LoadingState label="Chargement des rendez-vous…" />
        ) : pending.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Aucune demande en attente" description="Les nouvelles demandes de vos clients apparaîtront ici." />
        ) : (
          <div className="grid gap-2">
            {pending.map((r) => (
              <Card key={r.id} className={`p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${getRdvStatusStyle(r.status).cardAccent}`}>
                <div className="min-w-0">
                  <div className="font-medium break-words">{fmt(r.starts_at)}{r.rdv_type && <> · {r.rdv_type}</>}</div>
                  <div className="text-xs text-muted-foreground break-words">
                    Client : {clientName(r)}{clientEmail(r) && <> — {clientEmail(r)}</>}
                    {!r.client_id && <Badge variant="outline" className="ml-2 text-[10px]">Sans compte</Badge>}
                    {rdvIsDistanciel(r.starts_at) && <Badge variant="outline" className="ml-2 text-[10px] bg-info/10 text-foreground border-info/30">Distanciel</Badge>}
                  </div>
                  {r.notes && <div className="text-sm mt-1 text-muted-foreground break-words">« {r.notes} »</div>}
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline" className="w-full sm:w-auto" disabled={decide.isPending}>
                        <X className="h-4 w-4 mr-1" /> Refuser
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Refuser ce rendez-vous ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {clientName(r)} sera notifié·e que le créneau du {fmt(r.starts_at)} n'a pas été retenu.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => decide.mutate({ rdv: r, status: "refuse" })}>
                          Refuser
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => openReschedule(r)}>
                    <CalendarCog className="h-4 w-4 mr-1" /> Replanifier
                  </Button>
                  <Button size="sm" className="col-span-2 sm:col-span-1 w-full sm:w-auto" onClick={() => { setAccepting(r); setPaymentUrl(r.payment_url ?? ""); }} disabled={decide.isPending}>
                    <Check className="h-4 w-4 mr-1" /> Accepter
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-medium mb-3 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-success" />
          Rendez-vous confirmés à venir ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Aucun rendez-vous à venir" description="Les rendez-vous acceptés apparaîtront ici, groupés par jour." />
        ) : (
          <div className="space-y-4">
            {upcomingByDay.map((g) => (
              <div key={g.key} className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                  {fmtDay(g.day)} · {g.items.length} RDV
                </div>
                {g.items.map((r) => (
                  <Card key={r.id} className={`p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${getRdvStatusStyle(r.status).cardAccent}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`rounded-md px-3 py-2 text-sm font-semibold shrink-0 ${getRdvStatusStyle(r.status).timeBox}`}>
                        {fmtHour(r.starts_at)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{clientName(r)}</div>
                        {r.guest_telephone && <a href={`tel:${r.guest_telephone.replace(/[^\d+]/g, "")}`} className="text-xs text-primary hover:underline">{r.guest_telephone}</a>}
                        <div className="text-xs text-muted-foreground break-words">
                          → {fmtHour(r.ends_at)}{r.rdv_type && <> · {r.rdv_type}</>}{rdvIsDistanciel(r.starts_at) && <> · en distanciel</>} {r.notes && <>· « {r.notes} »</>}
                        </div>
                        {r.payment_url && <Badge variant="outline" className="mt-1 text-[10px]"><CreditCard className="h-3 w-3 mr-1" />Lien de paiement envoyé</Badge>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
                      <Button size="sm" variant="outline" className="col-span-2 sm:col-span-1 w-full sm:w-auto" onClick={() => { setPaying(r); setPaymentUrl(r.payment_url ?? ""); }}>
                        <CreditCard className="h-4 w-4 mr-1" /> {r.payment_url ? "Paiement" : "Ajouter un paiement"}
                      </Button>
                      <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => openReschedule(r)}>
                        <CalendarCog className="h-4 w-4 mr-1" /> Replanifier
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="outline" className="w-full sm:w-auto" disabled={decide.isPending}>Annuler</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Annuler ce rendez-vous ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              {clientName(r)} sera notifié·e de l'annulation du {fmt(r.starts_at)}.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Ne pas annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => decide.mutate({ rdv: r, status: "annule" })}>
                              Confirmer l'annulation
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </Card>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      <RdvCalendar
        rdvs={calendarItems}
        busy={decide.isPending}
        onAccept={(id) => {
          const r = rdvById.get(id);
          if (r) { setAccepting(r); setPaymentUrl(r.payment_url ?? ""); }
        }}
        onRefuse={(id) => {
          const r = rdvById.get(id);
          if (r) decide.mutate({ rdv: r, status: "refuse" });
        }}
        onReschedule={(id) => {
          const r = rdvById.get(id);
          if (r) openReschedule(r);
        }}
        onPayment={(id) => {
          const r = rdvById.get(id);
          if (r) { setPaying(r); setPaymentUrl(r.payment_url ?? ""); }
        }}
      />

      {history.length > 0 && (
        <section>
          <h2 className="font-medium mb-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
            Historique
          </h2>
          <div className="grid gap-2">
            {history.map((r) => {
              const st = getRdvStatusStyle(r.status);
              return (
                <Card key={r.id} className={`p-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm ${st.cardAccent}`}>
                  <span className="min-w-0 break-words">{fmt(r.starts_at)} — {clientName(r)}</span>
                  <Badge variant="outline" className={`text-xs shrink-0 ${st.badge}`}>{statusLabel(r.status)}</Badge>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <Dialog open={!!accepting} onOpenChange={(o) => { if (!o) { setAccepting(null); setPaymentUrl(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accepter le rendez-vous</DialogTitle>
            <DialogDescription>
              {accepting && <>{clientName(accepting)} · {fmt(accepting.starts_at)}{accepting.rdv_type && <> · {accepting.rdv_type}</>}</>}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="accept-payment">Lien de paiement <span className="text-muted-foreground font-normal">(facultatif)</span></Label>
            <Input id="accept-payment" type="url" inputMode="url" placeholder="https://…" value={paymentUrl} onChange={(e) => setPaymentUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Laissez vide pour un rendez-vous gratuit. Le client reçoit la confirmation par e-mail, avec le bouton de paiement si un lien est saisi.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAccepting(null); setPaymentUrl(""); }}>Annuler</Button>
            <Button
              disabled={decide.isPending || (!!paymentUrl.trim() && !isPaymentUrl(paymentUrl))}
              onClick={() => accepting && decide.mutate({ rdv: accepting, status: "confirme", payment: paymentUrl })}
            >
              <Check className="h-4 w-4 mr-1" /> {decide.isPending ? "Envoi…" : "Accepter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!paying} onOpenChange={(o) => { if (!o) { setPaying(null); setPaymentUrl(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lien de paiement</DialogTitle>
            <DialogDescription>
              {paying && <>{clientName(paying)} · {fmt(paying.starts_at)}</>}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="pay-url">Lien de paiement</Label>
            <Input id="pay-url" type="url" inputMode="url" placeholder="https://…" value={paymentUrl} onChange={(e) => setPaymentUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Le client reçoit le lien par e-mail. Videz le champ pour retirer le lien.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setPaying(null); setPaymentUrl(""); }}>Annuler</Button>
            <Button
              disabled={setPayment.isPending || (!!paymentUrl.trim() && !isPaymentUrl(paymentUrl))}
              onClick={() => paying && setPayment.mutate({ rdv: paying, url: paymentUrl })}
            >
              {setPayment.isPending ? "Envoi…" : paymentUrl.trim() ? "Envoyer le lien" : "Retirer le lien"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reschedule} onOpenChange={(o) => { if (!o) { setReschedule(null); setNewDate(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replanifier le rendez-vous</DialogTitle>
            <DialogDescription>
              {reschedule && <>Client : {clientName(reschedule)} · Créneau actuel : {fmt(reschedule.starts_at)}</>}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="new-date">Nouveau créneau</Label>
            <Input id="new-date" type="datetime-local" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setReschedule(null); setNewDate(""); }}>Annuler</Button>
            <Button
              onClick={() => reschedule && newDate && replan.mutate({ rdv: reschedule, when: newDate })}
              disabled={!newDate || replan.isPending}
            >
              {replan.isPending ? "Enregistrement…" : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
