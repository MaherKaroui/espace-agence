// Rendez-vous : types proposés, horaires d'ouverture et fuseau Europe/Paris.
// Partagé par la page client, la page publique /rdv et le serveur.

export const RDV_TYPES = [
  { label: "Certification", minutes: 30 },
  { label: "Cession de parts", minutes: 30 },
  { label: "CFA", minutes: 30 },
  { label: "Consultation client (Partenariat)", minutes: 30 },
  { label: "Consultation client payante (100 €)", minutes: 60 },
  { label: "Création d'entreprise", minutes: 30 },
  { label: "Création de centre de formation", minutes: 60 },
  { label: "Gérer son centre", minutes: 120 },
  { label: "Procédure contradictoire", minutes: 30 },
  { label: "Procédure EDOF", minutes: 30 },
  { label: "Qualiopi", minutes: 30 },
  { label: "Rendez-vous client", minutes: 45 },
  { label: "Suivis client", minutes: 30 },
  { label: "Suivis partenaire", minutes: 30 },
] as const;

export const RDV_PUBLIC_PATH = "/rdv";

/**
 * Créneaux 7 j/7, débuts de 9 h à 20 h, fin au plus tard à 21 h (heure de Paris).
 * Le samedi et le dimanche, le rendez-vous se tient uniquement en distanciel.
 */
export const RDV_OPEN_HOUR = 9;
/** Dernière heure de début proposée aux visiteurs. */
export const RDV_LAST_START_HOUR = 20;
/** Au-delà de cette heure, aucun rendez-vous ne peut se terminer. */
export const RDV_CLOSE_HOUR = RDV_LAST_START_HOUR + 1;

export function rdvDurationLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}

export function rdvTypeLabel(t: { label: string; minutes: number }) {
  return `${t.label} (${rdvDurationLabel(t.minutes)})`;
}

export function findRdvType(label: string) {
  return RDV_TYPES.find((t) => t.label === label);
}

/** Instant UTC correspondant à `ymd` (AAAA-MM-JJ) à `hour` h 00, heure de Paris. */
export function parisDateTime(ymd: string, hour: number): Date {
  const guess = new Date(`${ymd}T${String(hour).padStart(2, "0")}:00:00Z`);
  const parisHour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", hourCycle: "h23" }).format(guess),
  );
  const offset = (parisHour - hour + 24) % 24;
  return new Date(guess.getTime() - offset * 3600_000);
}

/** Jour de la semaine (0 = dimanche) d'une date AAAA-MM-JJ. */
export function weekdayOf(ymd: string) {
  return new Date(`${ymd}T12:00:00Z`).getUTCDay();
}

/** Un rendez-vous du week-end (heure de Paris) se tient en distanciel. */
export function rdvIsDistanciel(iso: string | Date) {
  const wd = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short" }).format(new Date(iso));
  return wd === "Sat" || wd === "Sun";
}

/** Date et heure de Paris, suivies de « en distanciel » le week-end. */
export function formatRdvParis(iso: string | Date) {
  const label = new Date(iso).toLocaleString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris",
  });
  return rdvIsDistanciel(iso) ? `${label} — en distanciel` : label;
}
