import * as XLSX from "xlsx";
import { normalizeKey } from "@/lib/qualiopi-xlsx";

export const EXTENSION_VALUES = ["OUI", "NON", "EN COURS", "Pas Besoin"] as const;
export const STATUT_VALUES = ["OK", "PAS OK", "EN ATTENTE"] as const;
export type ExtensionValue = (typeof EXTENSION_VALUES)[number];
export type StatutValue = (typeof STATUT_VALUES)[number];

export type NdaUaiRow = {
  id: string;
  centre: string;
  date_demande_nda: string | null;
  extension_nda: ExtensionValue | null;
  date_demande_uai: string | null;
  extension_uai: ExtensionValue | null;
  statut_global: StatutValue | null;
  observations: string | null;
};
export type NdaUaiInput = Omit<NdaUaiRow, "id">;

export const SHEET_NAME = "Suivi Demandes";
export const TITLE = "SUIVI DES DEMANDES D'EXTENSION — NDA & UAI";
export const SUBTITLE = "Centres de Formation — Statut des demandes";
export const HEADERS = [
  "N°", "Centre de Formation", "Date demande\nEXTENSION NDA", "Extension\nNDA",
  "Date demande\nUAI", "Extension\nUAI", "Statut global", "Observations",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Date Excel (numéro de série ou « jj/mm/aaaa ») → « aaaa-mm-jj », ou null si absente/invalide. */
function toIsoDate(v: unknown): { iso: string | null; invalid?: string } {
  if (v === null || v === undefined || v === "") return { iso: null };
  if (typeof v === "number") {
    // Numéro de série Excel : jours depuis le 30/12/1899.
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000);
    return { iso: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` };
  }
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/) ?? null;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const [y, mo, d] = m ? [+m[3], +m[2], +m[1]] : iso ? [+iso[1], +iso[2], +iso[3]] : [0, 0, 0];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (!y || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return { iso: null, invalid: s };
  }
  return { iso: `${y}-${pad(mo)}-${pad(d)}` };
}

function pickValue<T extends string>(v: unknown, allowed: readonly T[]): T | null {
  const k = normalizeKey(v);
  return allowed.find((a) => normalizeKey(a) === k) ?? null;
}

export type ParseResult = { rows: NdaUaiInput[]; problems: string[] };

/** Lit le classeur « Suivi Extensions NDA UAI » (première feuille, en-têtes ligne 4). */
export function parseNdaUaiWorkbook(buf: ArrayBuffer): ParseResult {
  const wb = XLSX.read(buf, { type: "array", cellDates: false });
  const sheet = wb.Sheets[wb.SheetNames.find((n) => normalizeKey(n).includes("suivi")) ?? wb.SheetNames[0]];
  const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true, blankrows: true });
  const problems: string[] = [];

  const headerIdx = grid.findIndex((r) => r.some((c) => normalizeKey(c).includes("centre de formation")));
  if (headerIdx < 0) return { rows: [], problems: ["Colonne « Centre de Formation » introuvable : ce n'est pas le modèle Suivi Extensions NDA UAI."] };

  const rows: NdaUaiInput[] = [];
  grid.slice(headerIdx + 1).forEach((r, i) => {
    const line = headerIdx + 2 + i;
    const centre = String(r[1] ?? "").trim();
    if (!centre) return;
    const nda = toIsoDate(r[2]);
    const uai = toIsoDate(r[4]);
    const notes = [String(r[7] ?? "").trim()];
    if (nda.invalid) { notes.push(`Date demande NDA saisie « ${nda.invalid} » (invalide)`); problems.push(`Ligne ${line} (${centre}) : date NDA « ${nda.invalid} » invalide, laissée vide.`); }
    if (uai.invalid) { notes.push(`Date demande UAI saisie « ${uai.invalid} » (invalide)`); problems.push(`Ligne ${line} (${centre}) : date UAI « ${uai.invalid} » invalide, laissée vide.`); }
    rows.push({
      centre,
      date_demande_nda: nda.iso,
      extension_nda: pickValue(r[3], EXTENSION_VALUES),
      date_demande_uai: uai.iso,
      extension_uai: pickValue(r[5], EXTENSION_VALUES),
      statut_global: pickValue(r[6], STATUT_VALUES),
      observations: notes.filter(Boolean).join(" — ") || null,
    });
  });
  return { rows, problems };
}

const toExcelDate = (iso: string | null) => (iso ? new Date(iso + "T00:00:00Z") : "");

/** Produit un classeur identique au modèle (titre, sous-titre, en-têtes ligne 4). */
export function downloadNdaUaiWorkbook(rows: NdaUaiRow[]) {
  const aoa: unknown[][] = [
    [TITLE], [SUBTITLE], [], HEADERS,
    ...rows.map((r, i) => [
      i + 1, r.centre, toExcelDate(r.date_demande_nda), r.extension_nda ?? "",
      toExcelDate(r.date_demande_uai), r.extension_uai ?? "", r.statut_global ?? "", r.observations ?? "",
    ]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa, { cellDates: true, dateNF: "dd/mm/yyyy" });
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }];
  ws["!cols"] = [6, 28, 16, 12, 16, 12, 14, 40].map((wch) => ({ wch }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, SHEET_NAME);
  const d = new Date();
  XLSX.writeFile(wb, `Suivi_Extensions_NDA_UAI_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.xlsx`);
}

