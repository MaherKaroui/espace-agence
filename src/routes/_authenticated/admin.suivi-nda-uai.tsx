import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/hooks/use-role";
import { useAuth } from "@/hooks/use-auth";
import { normalizeKey } from "@/lib/qualiopi-xlsx";
import {
  EXTENSION_VALUES, STATUT_VALUES, parseNdaUaiWorkbook, downloadNdaUaiWorkbook,
  type NdaUaiRow, type NdaUaiInput, type ExtensionValue, type StatutValue,
} from "@/lib/nda-uai-xlsx";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { FileBadge, Plus, Upload, Download, Pencil, Trash2, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/suivi-nda-uai")({
  head: () => ({
    meta: [
      { title: "Suivi Extension NDA UAI — IZISuivis" },
      { name: "description", content: "Suivi des demandes d'extension NDA et UAI des centres de formation." },
    ],
  }),
  component: SuiviNdaUai,
});

const TABLE = "suivi_extensions_nda_uai";
const COLUMNS = "id, centre, date_demande_nda, extension_nda, date_demande_uai, extension_uai, statut_global, observations";
const NONE = "__none__";

const EXT_COLORS: Record<ExtensionValue, string> = {
  OUI: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  NON: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  "EN COURS": "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "Pas Besoin": "bg-muted text-muted-foreground border-border",
};
const STATUT_COLORS: Record<StatutValue, string> = {
  OK: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  "PAS OK": "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  "EN ATTENTE": "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
};

const EMPTY: NdaUaiInput = {
  centre: "", date_demande_nda: null, extension_nda: null, date_demande_uai: null,
  extension_uai: null, statut_global: null, observations: null,
};
const FIELDS = ["date_demande_nda", "extension_nda", "date_demande_uai", "extension_uai", "statut_global", "observations"] as const;

const dateFr = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "");

function Pill({ value, colors }: { value: string | null; colors: Record<string, string> }) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${colors[value] ?? ""}`}>{value}</span>;
}

type ImportPlan = { creates: NdaUaiInput[]; updates: Array<{ id: string; centre: string; patch: Partial<NdaUaiInput> }>; unchanged: number; problems: string[] };

function SuiviNdaUai() {
  const { isStaff } = useRole();
  const { user } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<(NdaUaiInput & { id?: string }) | null>(null);
  const [toDelete, setToDelete] = useState<NdaUaiRow | null>(null);
  const [importPlan, setImportPlan] = useState<ImportPlan | null>(null);

  const q = useQuery({
    queryKey: ["suivi-nda-uai"],
    enabled: isStaff,
    queryFn: async () => {
      const { data, error } = await supabase.from(TABLE as any).select(COLUMNS)
        .order("date_demande_nda", { ascending: true, nullsFirst: false }).order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as NdaUaiRow[];
    },
  });
  const rows = useMemo(() => q.data ?? [], [q.data]);
  const filtered = useMemo(() => {
    const k = normalizeKey(search);
    return k ? rows.filter((r) => normalizeKey(`${r.centre} ${r.observations ?? ""}`).includes(k)) : rows;
  }, [rows, search]);

  const counts = useMemo(() => ({
    total: rows.length,
    ok: rows.filter((r) => r.statut_global === "OK").length,
    ndaAttente: rows.filter((r) => r.date_demande_nda && !r.extension_nda).length,
    uaiAttente: rows.filter((r) => r.date_demande_uai && !r.extension_uai).length,
  }), [rows]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["suivi-nda-uai"] });

  const save = useMutation({
    mutationFn: async (r: NdaUaiInput & { id?: string }) => {
      const { id, ...body } = r;
      const payload = { ...body, centre: body.centre.trim(), observations: body.observations?.trim() || null, updated_by: user?.id ?? null };
      const { error } = id
        ? await supabase.from(TABLE as any).update(payload as any).eq("id", id)
        : await supabase.from(TABLE as any).insert({ ...payload, created_by: user?.id ?? null } as any);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Enregistré"); setEdit(null); refresh(); },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(TABLE as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Supprimé"); setToDelete(null); refresh(); },
    onError: (e: any) => toast.error(e.message ?? "Erreur"),
  });

  const importXlsx = async (file: File) => {
    try {
      const parsed = parseNdaUaiWorkbook(await file.arrayBuffer());
      if (parsed.rows.length === 0) { toast.error(parsed.problems[0] ?? "Aucune ligne trouvée dans le fichier."); return; }
      const byCentre = new Map(rows.map((r) => [normalizeKey(r.centre), r]));
      const plan: ImportPlan = { creates: [], updates: [], unchanged: 0, problems: parsed.problems };
      for (const row of parsed.rows) {
        const found = byCentre.get(normalizeKey(row.centre));
        if (!found) { plan.creates.push(row); continue; }
        const patch: Partial<NdaUaiInput> = {};
        FIELDS.forEach((k) => { if (row[k] && row[k] !== found[k]) (patch as any)[k] = row[k]; });
        if (Object.keys(patch).length > 0) plan.updates.push({ id: found.id, centre: found.centre, patch });
        else plan.unchanged++;
      }
      setImportPlan(plan);
    } catch (e: any) {
      toast.error(e.message ?? "Import impossible");
    }
  };

  const confirmImport = useMutation({
    mutationFn: async (plan: ImportPlan) => {
      if (plan.creates.length > 0) {
        const { error } = await supabase.from(TABLE as any)
          .insert(plan.creates.map((r) => ({ ...r, created_by: user?.id ?? null, updated_by: user?.id ?? null })) as any);
        if (error) throw error;
      }
      for (const u of plan.updates) {
        const { error } = await supabase.from(TABLE as any).update({ ...u.patch, updated_by: user?.id ?? null } as any).eq("id", u.id);
        if (error) throw error;
      }
    },
    onSuccess: (_d, plan) => {
      toast.success(`Import terminé — ${plan.creates.length} création(s), ${plan.updates.length} mise(s) à jour`);
      setImportPlan(null);
      refresh();
    },
    onError: (e: any) => { toast.error(e.message ?? "Erreur import"); refresh(); },
  });

  if (!isStaff) return <Card className="p-6 text-sm">Accès réservé à l'équipe.</Card>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl flex items-center gap-2"><FileBadge className="h-6 w-6 text-primary" /> Suivi Extension NDA UAI</h1>
          <p className="text-sm text-muted-foreground">Demandes d'extension NDA et UAI des centres de formation, au format du fichier de suivi.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) importXlsx(f); e.target.value = ""; }} />
          <Button variant="outline" onClick={() => { downloadNdaUaiWorkbook(rows); toast.success(`${rows.length} ligne(s) exportée(s)`); }} disabled={rows.length === 0}>
            <Download className="h-4 w-4 mr-2" /> Exporter Excel
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4 mr-2" /> Importer un fichier Excel</Button>
          <Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4 mr-2" /> Ajouter un centre</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Centres suivis", counts.total],
          ["Statut OK", counts.ok],
          ["Réponse NDA attendue", counts.ndaAttente],
          ["Réponse UAI attendue", counts.uaiAttente],
        ].map(([label, n]) => (
          <Card key={label as string} className="p-3">
            <div className="text-2xl font-semibold tabular-nums">{n}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </Card>
        ))}
      </div>

      <Card className="p-3 space-y-3">
        <div className="relative max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un centre, une observation…" className="pl-8" />
        </div>

        {q.error ? (
          <p className="text-sm text-destructive">Impossible de charger le suivi : {(q.error as any).message}</p>
        ) : q.isLoading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">{rows.length === 0 ? "Aucun centre pour l'instant : importez le fichier Excel ou ajoutez un centre." : "Aucun résultat."}</p>
        ) : (
          <div className="overflow-x-auto -mx-3">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 w-10">N°</th>
                  <th className="px-3 py-2">Centre de formation</th>
                  <th className="px-3 py-2">Date demande extension NDA</th>
                  <th className="px-3 py-2">Extension NDA</th>
                  <th className="px-3 py-2">Date demande UAI</th>
                  <th className="px-3 py-2">Extension UAI</th>
                  <th className="px-3 py-2">Statut global</th>
                  <th className="px-3 py-2">Observations</th>
                  <th className="px-3 py-2 w-20"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{i + 1}</td>
                    <td className="px-3 py-2 font-medium">{r.centre}</td>
                    <td className="px-3 py-2 tabular-nums">{dateFr(r.date_demande_nda) || <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-3 py-2"><Pill value={r.extension_nda} colors={EXT_COLORS} /></td>
                    <td className="px-3 py-2 tabular-nums">{dateFr(r.date_demande_uai) || <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-3 py-2"><Pill value={r.extension_uai} colors={EXT_COLORS} /></td>
                    <td className="px-3 py-2"><Pill value={r.statut_global} colors={STATUT_COLORS} /></td>
                    <td className="px-3 py-2 text-muted-foreground max-w-[280px]">{r.observations}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={`Modifier ${r.centre}`} onClick={() => setEdit({ ...r })}><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`Supprimer ${r.centre}`} onClick={() => setToDelete(r)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Ajout / modification */}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{edit?.id ? "Modifier le centre" : "Ajouter un centre"}</DialogTitle></DialogHeader>
          {edit && (
            <form id="nda-uai-form" className="grid grid-cols-2 gap-3"
              onSubmit={(e) => { e.preventDefault(); if (!edit.centre.trim()) { toast.error("Le nom du centre est obligatoire."); return; } save.mutate(edit); }}>
              <div className="col-span-2 space-y-1">
                <Label htmlFor="nu-centre">Centre de formation</Label>
                <Input id="nu-centre" value={edit.centre} onChange={(e) => setEdit({ ...edit, centre: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-dnda">Date demande extension NDA</Label>
                <Input id="nu-dnda" type="date" value={edit.date_demande_nda ?? ""} onChange={(e) => setEdit({ ...edit, date_demande_nda: e.target.value || null })} />
              </div>
              <ValueSelect label="Extension NDA" value={edit.extension_nda} values={EXTENSION_VALUES} onChange={(v) => setEdit({ ...edit, extension_nda: v })} />
              <div className="space-y-1">
                <Label htmlFor="nu-duai">Date demande UAI</Label>
                <Input id="nu-duai" type="date" value={edit.date_demande_uai ?? ""} onChange={(e) => setEdit({ ...edit, date_demande_uai: e.target.value || null })} />
              </div>
              <ValueSelect label="Extension UAI" value={edit.extension_uai} values={EXTENSION_VALUES} onChange={(v) => setEdit({ ...edit, extension_uai: v })} />
              <ValueSelect label="Statut global" value={edit.statut_global} values={STATUT_VALUES} onChange={(v) => setEdit({ ...edit, statut_global: v })} />
              <div className="col-span-2 space-y-1">
                <Label htmlFor="nu-obs">Observations</Label>
                <Textarea id="nu-obs" rows={3} value={edit.observations ?? ""} onChange={(e) => setEdit({ ...edit, observations: e.target.value })} />
              </div>
            </form>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEdit(null)}>Annuler</Button>
            <Button type="submit" form="nda-uai-form" disabled={save.isPending}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suppression */}
      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Supprimer « {toDelete?.centre} » ?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">La ligne sera retirée du suivi. Cette action est définitive.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>Annuler</Button>
            <Button variant="destructive" disabled={remove.isPending} onClick={() => toDelete && remove.mutate(toDelete.id)}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Aperçu import */}
      <Dialog open={!!importPlan} onOpenChange={(o) => !o && setImportPlan(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Importer le fichier Excel</DialogTitle></DialogHeader>
          {importPlan && (
            <div className="space-y-3 text-sm">
              <ul className="space-y-1">
                <li><strong>{importPlan.creates.length}</strong> centre(s) à créer{importPlan.creates.length > 0 && ` : ${importPlan.creates.map((r) => r.centre).join(", ")}`}</li>
                <li><strong>{importPlan.updates.length}</strong> centre(s) à mettre à jour{importPlan.updates.length > 0 && ` : ${importPlan.updates.map((u) => u.centre).join(", ")}`}</li>
                <li><strong>{importPlan.unchanged}</strong> centre(s) inchangé(s)</li>
              </ul>
              <p className="text-xs text-muted-foreground">Les centres sont rapprochés par leur nom. Une cellule vide du fichier n'efface pas une valeur déjà saisie.</p>
              {importPlan.problems.length > 0 && (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-2 text-xs space-y-1">
                  {importPlan.problems.map((p) => <div key={p}>{p}</div>)}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportPlan(null)}>Annuler</Button>
            <Button disabled={confirmImport.isPending || (!!importPlan && importPlan.creates.length + importPlan.updates.length === 0)}
              onClick={() => importPlan && confirmImport.mutate(importPlan)}>Importer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ValueSelect<T extends string>({ label, value, values, onChange }: { label: string; value: T | null; values: readonly T[]; onChange: (v: T | null) => void }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <Select value={value ?? NONE} onValueChange={(v) => onChange(v === NONE ? null : (v as T))}>
        <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>—</SelectItem>
          {values.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
