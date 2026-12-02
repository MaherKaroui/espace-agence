import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { categorieLabel } from "@/lib/labels";
import { ClipboardList, CheckCircle2, FileText, CalendarCheck, Award, Plus, Trash2, Loader2, PenLine } from "lucide-react";

const QUALIOPI_EVENT_LABEL: Record<string, string> = {
  planifie: "Audit planifié",
  en_attente: "Audit en attente",
  realise: "Audit réalisé",
  annule: "Audit annulé",
  certificat_a_recuperer: "Certificat à récupérer",
  certificat_recu: "Certificat reçu",
};

const fmt = (d: string | null | undefined) => (d ? format(new Date(d), "d MMM yyyy", { locale: fr }) : "");

/**
 * Fiche client : tout ce que l'agence a déjà réalisé pour le client, déduit
 * automatiquement (dossiers, tâches terminées, documents livrés, RDV, audits
 * Qualiopi) + des prestations ajoutées à la main par l'équipe.
 */
export function ClientFiche({ clientId, dossiers }: { clientId: string; dossiers: any[] }) {
  const { user } = useAuth();
  const { isAdmin } = useRole();
  const qc = useQueryClient();
  const dossierIds = dossiers.map((d) => d.id);
  const idsKey = dossierIds.join(",");

  const { data: auto } = useQuery({
    queryKey: ["client-fiche-auto", clientId, idsKey],
    enabled: dossierIds.length > 0,
    queryFn: async () => {
      const [tks, docs, audits] = await Promise.all([
        supabase.from("taches").select("id, titre, completed_at, dossier_id")
          .in("dossier_id", dossierIds).eq("statut", "termine").order("completed_at", { ascending: true }),
        supabase.from("documents").select("id, nom, created_at, dossier_id")
          .in("dossier_id", dossierIds).eq("from_agence", true).order("created_at", { ascending: true }),
        supabase.from("qualiopi_calendar_events").select("id, dossier_id, audit_date, status, certifier_organization, certifier_name, formation")
          .in("dossier_id", dossierIds).order("audit_date", { ascending: true }),
      ]);
      return { taches: tks.data ?? [], docs: docs.data ?? [], audits: audits.data ?? [] };
    },
  });

  const { data: rdvs = [] } = useQuery({
    queryKey: ["client-fiche-rdv", clientId],
    queryFn: async () =>
      (await supabase.from("rendez_vous").select("id, starts_at, status, dossier_id")
        .eq("client_id", clientId).eq("status", "confirme").lte("starts_at", new Date().toISOString())
        .order("starts_at", { ascending: true })).data ?? [],
  });

  const { data: prestations = [], error: prestationsError } = useQuery({
    queryKey: ["client-prestations", clientId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("client_prestations")
        .select("id, dossier_id, date_realisation, libelle, detail, author_id")
        .eq("client_id", clientId).order("date_realisation", { ascending: false });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const byDossier = useMemo(() => {
    const group = <T extends { dossier_id: string | null }>(rows: T[]) => {
      const m = new Map<string, T[]>();
      for (const r of rows) if (r.dossier_id) m.set(r.dossier_id, [...(m.get(r.dossier_id) ?? []), r]);
      return m;
    };
    return {
      taches: group(auto?.taches ?? []),
      docs: group(auto?.docs ?? []),
      audits: group(auto?.audits ?? []),
      rdvs: group(rdvs as any[]),
      prestations: group(prestations),
    };
  }, [auto, rdvs, prestations]);

  // Dossiers les plus anciens d'abord : la fiche se lit comme un historique.
  const ordered = useMemo(
    () => [...dossiers].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)),
    [dossiers],
  );
  const services = Array.from(new Set(dossiers.map((d) => categorieLabel(d.categorie))));
  const clientSince = ordered[0]?.created_at;

  const [form, setForm] = useState({ libelle: "", detail: "", date: format(new Date(), "yyyy-MM-dd"), dossierId: "" });
  const addPrestation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase as any).from("client_prestations").insert({
        client_id: clientId,
        author_id: user!.id,
        libelle: form.libelle.trim(),
        detail: form.detail.trim() || null,
        date_realisation: form.date,
        dossier_id: form.dossierId || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Prestation ajoutée à la fiche");
      setForm((f) => ({ ...f, libelle: "", detail: "" }));
      qc.invalidateQueries({ queryKey: ["client-prestations", clientId] });
    },
    onError: (e: any) => toast.error(e.message),
  });
  const delPrestation = useMutation({
    mutationFn: async (pid: string) => {
      const { error } = await (supabase as any).from("client_prestations").delete().eq("id", pid);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client-prestations", clientId] }),
    onError: (e: any) => toast.error(e.message),
  });

  const prestationItem = (p: any) => (
    <li key={p.id} className="flex items-start gap-2 text-sm">
      <PenLine className="h-3.5 w-3.5 mt-0.5 text-gold shrink-0" />
      <div className="flex-1 min-w-0">
        <span className="font-medium">{p.libelle}</span>
        <span className="text-xs text-muted-foreground"> · {fmt(p.date_realisation)}</span>
        {p.detail && <p className="text-xs text-muted-foreground whitespace-pre-wrap">{p.detail}</p>}
      </div>
      {(p.author_id === user?.id || isAdmin) && (
        <button
          onClick={() => delPrestation.mutate(p.id)}
          className="text-muted-foreground hover:text-destructive"
          aria-label="Supprimer la prestation"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </li>
  );

  const unlinked = prestations.filter((p) => !p.dossier_id || !dossierIds.includes(p.dossier_id));

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-1">
        <ClipboardList className="h-5 w-5 text-primary" />
        <h2 className="font-display text-xl">Fiche client — ce qu'on a déjà fait</h2>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Remplie automatiquement à partir des dossiers, tâches terminées, documents livrés, rendez-vous et audits.
        Ajoutez ci-dessous ce qui n'apparaît pas encore.
      </p>

      <div className="flex flex-wrap gap-2 mb-5 text-xs">
        {clientSince && <Badge variant="outline">Client depuis le {fmt(clientSince)}</Badge>}
        {services.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
        <Badge variant="outline">{auto?.taches.length ?? 0} tâches réalisées</Badge>
        <Badge variant="outline">{auto?.docs.length ?? 0} documents livrés</Badge>
        <Badge variant="outline">{rdvs.length} RDV effectués</Badge>
        <Badge variant="outline">{prestations.length} prestations ajoutées</Badge>
      </div>

      {ordered.length === 0 && unlinked.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">Rien de réalisé pour l'instant.</p>
      )}

      <div className="space-y-4">
        {ordered.map((d) => {
          const taches = byDossier.taches.get(d.id) ?? [];
          const docs = byDossier.docs.get(d.id) ?? [];
          const audits = byDossier.audits.get(d.id) ?? [];
          const rdvList = byDossier.rdvs.get(d.id) ?? [];
          const manual = byDossier.prestations.get(d.id) ?? [];
          return (
            <div key={d.id} className="border rounded-md">
              <div className="flex items-center justify-between gap-2 bg-muted/40 px-3 py-2 flex-wrap">
                <div className="min-w-0">
                  <span className="text-xs uppercase tracking-wider text-gold font-medium">{categorieLabel(d.categorie)}</span>
                  <Link to="/dossiers/$id" params={{ id: d.id }} className="ml-2 text-sm font-medium hover:underline">{d.titre}</Link>
                  {d.organisme_nom && <span className="text-xs text-muted-foreground"> · {d.organisme_nom}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{d.avancement}%</span>
                  <StatusBadge statut={d.statut} />
                </div>
              </div>
              <div className="px-3 py-2 space-y-2 text-sm">
                <div className="text-xs text-muted-foreground">
                  Ouvert le {fmt(d.created_at)}
                  {d.statut === "termine" && ` · terminé le ${fmt(d.updated_at)}`}
                  {d.qualiopi_scopes?.length > 0 && ` · périmètre : ${d.qualiopi_scopes.join(", ")}`}
                  {d.nb_stagiaires != null && ` · ${d.nb_stagiaires} stagiaire(s)`}
                </div>
                {audits.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2">
                    <Award className="h-3.5 w-3.5 text-success shrink-0" />
                    <span>{QUALIOPI_EVENT_LABEL[a.status] ?? a.status}</span>
                    <span className="text-xs text-muted-foreground">
                      {a.audit_date && `le ${fmt(a.audit_date)}`}
                      {(a.certifier_organization || a.certifier_name) && ` · ${a.certifier_organization || a.certifier_name}`}
                      {a.formation && ` · ${a.formation}`}
                    </span>
                  </div>
                ))}
                {taches.length > 0 && (
                  <ul className="space-y-0.5">
                    {taches.map((t: any) => (
                      <li key={t.id} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 text-success shrink-0" />
                        <span>{t.titre}</span>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{fmt(t.completed_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {docs.length > 0 && (
                  <div className="flex items-start gap-2">
                    <FileText className="h-3.5 w-3.5 mt-0.5 text-info shrink-0" />
                    <span className="text-xs">
                      <span className="font-medium">Documents livrés :</span> {docs.map((x: any) => x.nom).join(", ")}
                    </span>
                  </div>
                )}
                {rdvList.length > 0 && (
                  <div className="flex items-start gap-2">
                    <CalendarCheck className="h-3.5 w-3.5 mt-0.5 text-warning shrink-0" />
                    <span className="text-xs">
                      <span className="font-medium">RDV effectués :</span> {rdvList.map((r: any) => fmt(r.starts_at)).join(", ")}
                    </span>
                  </div>
                )}
                {manual.length > 0 && <ul className="space-y-1">{manual.map(prestationItem)}</ul>}
                {taches.length + docs.length + audits.length + rdvList.length + manual.length === 0 && (
                  <p className="text-xs text-muted-foreground italic">Aucune réalisation enregistrée sur ce dossier.</p>
                )}
              </div>
            </div>
          );
        })}

        {unlinked.length > 0 && (
          <div className="border rounded-md px-3 py-2">
            <div className="text-xs uppercase tracking-wider text-gold font-medium mb-2">Autres prestations</div>
            <ul className="space-y-1">{unlinked.map(prestationItem)}</ul>
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t space-y-2">
        <div className="text-sm font-medium">Ajouter une prestation réalisée</div>
        {prestationsError && (
          <p className="text-xs text-destructive">
            L'ajout manuel sera disponible une fois la base mise à jour (publication Lovable).
          </p>
        )}
        <div className="grid gap-2 md:grid-cols-[1fr_160px_220px]">
          <Input
            placeholder="Ex. Site internet livré, accompagnement audit initial, BPF 2025 déposé…"
            value={form.libelle}
            onChange={(e) => setForm({ ...form, libelle: e.target.value })}
          />
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <select
            className="h-10 rounded-md border bg-background px-2 text-sm"
            value={form.dossierId}
            onChange={(e) => setForm({ ...form, dossierId: e.target.value })}
            aria-label="Dossier concerné"
          >
            <option value="">Sans dossier</option>
            {ordered.map((d) => (
              <option key={d.id} value={d.id}>{categorieLabel(d.categorie)} — {d.titre}</option>
            ))}
          </select>
        </div>
        <Textarea
          rows={2}
          placeholder="Détail (facultatif)"
          value={form.detail}
          onChange={(e) => setForm({ ...form, detail: e.target.value })}
        />
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => addPrestation.mutate()}
            disabled={addPrestation.isPending || !form.libelle.trim() || !form.date}
          >
            {addPrestation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
            Ajouter à la fiche
          </Button>
        </div>
      </div>
    </Card>
  );
}
