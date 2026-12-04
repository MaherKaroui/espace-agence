import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock, Loader2, Mail, ShieldCheck, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/logo";
import { RDV_TYPES, findRdvType, parisDateTime, rdvDurationLabel, rdvTypeLabel, formatRdvParis, weekdayOf } from "@/lib/rdv";
import { getRdvAvailability, requestRdv } from "@/lib/rdv-public.functions";

/** Prise de rendez-vous publique : aucun compte IZISuivis n'est nécessaire. */
export const Route = createFileRoute("/rdv")({
  head: () => ({
    meta: [
      { title: "Prendre rendez-vous — IZI Business" },
      { name: "description", content: "Demandez un rendez-vous en ligne : choisissez le motif, le jour et l'heure." },
      { property: "og:title", content: "Prendre rendez-vous — IZI Business" },
      { property: "og:description", content: "Demandez un rendez-vous en ligne : choisissez le motif, le jour et l'heure." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RdvPublicPage,
});

const WEEKS_SHOWN = 3;
const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function parisToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
}

function addDaysYmd(ymd: string, n: number) {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Semaines du lundi au dimanche à partir de la semaine en cours ; les jours passés valent null. */
function bookingWeeks(weeks: number) {
  const today = parisToday();
  const wd = weekdayOf(today);
  const monday = addDaysYmd(today, wd === 0 ? -6 : 1 - wd);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const ymd = addDaysYmd(monday, w * 7 + i);
      return ymd < today ? null : ymd;
    }),
  );
}

function isWeekend(ymd: string) {
  const wd = weekdayOf(ymd);
  return wd === 0 || wd === 6;
}

function monthLabel(ymd: string) {
  return new Date(`${ymd}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" }).replace(".", "");
}

function StepTitle({ n, done, tone, children }: { n: number; done?: boolean; tone: "primary" | "info" | "gold"; children: React.ReactNode }) {
  const badgeClass = done
    ? "bg-success text-success-foreground ring-4 ring-success/20"
    : tone === "info"
      ? "bg-info text-info-foreground ring-4 ring-info/20"
      : tone === "gold"
        ? "bg-gold text-gold-foreground ring-4 ring-gold/25"
        : "bg-primary text-primary-foreground ring-4 ring-primary/15";
  return (
    <h2 className="flex items-center gap-3 font-display text-lg sm:text-xl">
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold font-sans transition-colors ${badgeClass}`}>
        {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : n}
      </span>
      {children}
    </h2>
  );
}

function RdvPublicPage() {
  const today = useMemo(() => parisToday(), []);
  const weeks = useMemo(() => bookingWeeks(WEEKS_SHOWN), []);
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [rdvType, setRdvType] = useState("");
  const [date, setDate] = useState("");
  const [hour, setHour] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);

  const availability = useQuery({
    queryKey: ["rdv-public-availability", date, rdvType],
    enabled: !!date && !!rdvType,
    queryFn: () => getRdvAvailability({ data: { date, rdvType } }),
  });
  const hours = availability.data?.hours ?? [];

  const submit = useMutation({
    mutationFn: () =>
      requestRdv({
        data: { prenom, nom, email, telephone, rdvType, date, hour: hour!, message: message || undefined, website },
      }),
    onSuccess: (res) => {
      if (!res.ok) {
        setError(res.error);
        setHour(null);
        availability.refetch();
      }
    },
    onError: () => setError("La demande n'a pas pu être envoyée. Vérifiez vos informations et réessayez."),
  });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneOk = !telephone.trim() || /^\+?[\d\s.()-]{8,20}$/.test(telephone.trim());
  const contactOk = !!prenom.trim() && !!nom.trim() && emailOk && phoneOk;
  const slotOk = !!rdvType && !!date && hour !== null;
  const canSubmit = contactOk && !!rdvType && !!date && hour !== null && !submit.isPending;
  const type = findRdvType(rdvType);
  const chosen = date && hour !== null ? formatRdvParis(parisDateTime(date, hour)) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-info/10 via-background to-gold/15">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-8 lg:py-12">
        <aside className="bg-gradient-hero border-b-4 border-b-gold lg:border-b-0 lg:border-l-4 lg:border-l-gold px-5 py-8 text-primary-foreground shadow-lg sm:px-8 lg:sticky lg:top-12 lg:self-start lg:rounded-2xl lg:p-10">
          <div className="flex items-center gap-3">
            <Logo size={44} className="rounded-lg ring-2 ring-gold/60" />
            <div>
              <div className="font-display text-xl leading-tight">IZI Business</div>
              <div className="text-sm text-gold">Cabinet d'affaires — marché de la formation</div>
            </div>
          </div>
          <h1 className="mt-6 lg:mt-8 font-display text-3xl leading-tight sm:text-4xl">Prendre rendez-vous</h1>
          <p className="mt-3 max-w-md text-primary-foreground/85">
            Choisissez le motif et le créneau qui vous conviennent. Aucun compte n'est nécessaire.
          </p>
          <ul className="mt-6 space-y-3 text-sm lg:mt-8 lg:space-y-4">
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gold/20 text-gold">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <span><strong className="font-medium">Du lundi au vendredi</strong>, de 9 h à 18 h</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-info/30 text-info-foreground">
                <Video className="h-4 w-4" aria-hidden="true" />
              </span>
              <span><strong className="font-medium">Samedi et dimanche</strong>, de 9 h à 18 h, en distanciel</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-success/30 text-success-foreground">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Confirmation envoyée <strong className="font-medium">par e-mail</strong>, avec un rappel la veille et 1 h avant</span>
            </li>
            <li className="hidden items-start gap-3 sm:flex">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-foreground/15 text-gold">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Vos informations servent uniquement à organiser le rendez-vous</span>
            </li>
          </ul>
        </aside>

        <main className="px-4 py-6 sm:px-8 lg:px-0 lg:py-0">
          {submit.data?.ok ? (
            <div className="rounded-2xl border border-success/30 border-t-4 border-t-success bg-card p-6 text-center shadow-md sm:p-10">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15 text-success">
                <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl">Demande envoyée</h2>
              <p className="mx-auto mt-3 max-w-md text-muted-foreground">
                Merci {prenom}. Votre demande pour le <strong className="text-foreground">{chosen}</strong> est bien
                reçue. Vous recevrez la confirmation à <strong className="text-foreground">{email}</strong>.
              </p>
            </div>
          ) : (
            <form
              className="relative space-y-8 rounded-2xl border border-primary/15 border-t-4 border-t-gold bg-card p-5 shadow-md sm:p-8"
              onSubmit={(e) => {
                e.preventDefault();
                setError(null);
                if (canSubmit) submit.mutate();
              }}
            >
              <section className="space-y-4">
                <StepTitle n={1} done={contactOk} tone="primary">Vos coordonnées</StepTitle>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-prenom">Prénom</Label>
                    <Input id="rdv-prenom" autoComplete="given-name" required maxLength={80} className="h-11" value={prenom} onChange={(e) => setPrenom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-nom">Nom</Label>
                    <Input id="rdv-nom" autoComplete="family-name" required maxLength={80} className="h-11" value={nom} onChange={(e) => setNom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-email">E-mail</Label>
                    <Input id="rdv-email" type="email" autoComplete="email" inputMode="email" required maxLength={200} className="h-11" placeholder="vous@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-telephone">Téléphone <span className="font-normal text-muted-foreground">(facultatif)</span></Label>
                    <Input id="rdv-telephone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} className="h-11" placeholder="06 12 34 56 78" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
                  </div>
                </div>
              </section>

              {/* Champ piège pour les robots, invisible pour les visiteurs. */}
              <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0">
                <label>Site web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>

              <section className="space-y-4 border-t pt-8">
                <StepTitle n={2} done={slotOk} tone="info">Votre rendez-vous</StepTitle>
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-type">Type de rendez-vous</Label>
                  <Select value={rdvType} onValueChange={(v) => { setRdvType(v); setHour(null); setError(null); }}>
                    <SelectTrigger id="rdv-type" className="h-11 border-info/35 bg-info/[0.04]"><SelectValue placeholder="Choisissez dans la liste" /></SelectTrigger>
                    <SelectContent>
                      {RDV_TYPES.map((t) => (
                        <SelectItem key={t.label} value={t.label}>{rdvTypeLabel(t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {!rdvType ? (
                  <p className="rounded-xl border border-dashed border-info/40 bg-info/8 px-4 py-6 text-center text-sm text-foreground/80">
                    Choisissez le type de rendez-vous pour voir les jours disponibles.
                  </p>
                ) : (
                  <>
                    <fieldset className="min-w-0 space-y-2">
                      <legend className="mb-2 flex items-center gap-2 text-sm font-medium">
                        <CalendarDays className="h-4 w-4 text-info" aria-hidden="true" /> Jour
                      </legend>
                      <div className="grid grid-cols-7 gap-1 sm:gap-2">
                        {WEEKDAYS.map((w, idx) => (
                          <div key={w} className={`rounded-md py-1 text-center text-[11px] sm:text-xs font-semibold uppercase tracking-wide ${idx >= 5 ? "bg-info/15 text-info" : "bg-primary/6 text-primary/80"}`}>{w}</div>
                        ))}
                        {weeks.flat().map((d, i) =>
                          d === null ? (
                            <div key={`past-${i}`} aria-hidden="true" />
                          ) : (
                            <button
                              key={d}
                              type="button"
                              aria-pressed={d === date}
                              aria-label={new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) + (isWeekend(d) ? ", en distanciel" : "")}
                              onClick={() => { setDate(d); setHour(null); setError(null); }}
                              className={
                                "rounded-lg border py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold " +
                                (d === date
                                  ? "border-primary bg-primary text-primary-foreground ring-2 ring-gold shadow-sm"
                                  : d === today
                                    ? "border-gold bg-gold/18 text-foreground hover:bg-gold/28"
                                    : isWeekend(d)
                                      ? "border-info/40 bg-info/10 text-foreground hover:border-info hover:bg-info/20"
                                      : "border-primary/15 bg-primary/[0.03] text-foreground hover:border-gold hover:bg-gold/12")
                              }
                            >
                              <div className="text-base font-semibold leading-none sm:text-lg">{Number(d.slice(8))}</div>
                              <div className={"mt-1 text-[11px] " + (d === date ? "text-gold" : isWeekend(d) ? "text-info font-medium" : "text-muted-foreground")}>{monthLabel(d)}</div>
                            </button>
                          ),
                        )}
                      </div>
                      <p className="flex items-center gap-2 rounded-lg border border-info/25 bg-info/10 px-3 py-2 text-xs text-foreground">
                        <Video className="h-4 w-4 shrink-0 text-info" aria-hidden="true" />
                        <span>Le samedi et le dimanche (en bleu), le rendez-vous a lieu en distanciel.</span>
                      </p>
                    </fieldset>

                    {date && (
                      <fieldset className="min-w-0 space-y-2">
                        <legend className="mb-2 flex flex-wrap items-center gap-2 text-sm font-medium">
                          <Clock className="h-4 w-4 text-success" aria-hidden="true" /> Heure
                          {type && <span className="rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-foreground">Durée {rdvDurationLabel(type.minutes)}</span>}
                          {isWeekend(date) && <span className="rounded-full border border-info/35 bg-info/12 px-2.5 py-0.5 text-xs font-medium text-info">En distanciel</span>}
                        </legend>
                        {availability.isLoading ? (
                          <div className="flex items-center gap-2 text-sm text-info"><Loader2 className="h-4 w-4 animate-spin" /> Recherche des créneaux…</div>
                        ) : availability.isError ? (
                          <div className="text-sm text-destructive">Impossible de charger les créneaux. <button type="button" className="underline" onClick={() => availability.refetch()}>Réessayer</button></div>
                        ) : hours.length === 0 ? (
                          <p className="rounded-lg border border-warning/40 bg-warning/15 px-4 py-3 text-sm text-foreground">Plus de créneau libre ce jour-là, choisissez un autre jour.</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {hours.map((h) => (
                              <button
                                key={h}
                                type="button"
                                aria-pressed={hour === h}
                                onClick={() => { setHour(h); setError(null); }}
                                className={
                                  "h-11 rounded-lg border text-sm font-semibold tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold " +
                                  (hour === h
                                    ? "border-success bg-success text-success-foreground ring-2 ring-success/30 shadow-sm"
                                    : "border-info/30 bg-info/8 text-foreground hover:border-info hover:bg-info/18")
                                }
                              >
                                {String(h).padStart(2, "0")}:00
                              </button>
                            ))}
                          </div>
                        )}
                      </fieldset>
                    )}
                  </>
                )}
              </section>

              <section className="space-y-4 border-t pt-8">
                <StepTitle n={3} tone="gold">Confirmation</StepTitle>
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-message">Message <span className="font-normal text-muted-foreground">(facultatif)</span></Label>
                  <Textarea id="rdv-message" rows={3} maxLength={1000} placeholder="Précisez votre besoin si vous le souhaitez" value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>

                {type && chosen && (
                  <div className="flex items-start gap-3 rounded-xl border border-success/35 border-l-4 border-l-success bg-success/10 px-4 py-3 text-sm">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground">{type.label} · {rdvDurationLabel(type.minutes)}</div>
                      <div className="text-foreground/80 first-letter:uppercase">{chosen}</div>
                    </div>
                  </div>
                )}

                {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}

                <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={!canSubmit}>
                  {submit.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Envoi…</> : "Envoyer ma demande"}
                </Button>
                {!canSubmit && !submit.isPending && (
                  <p className="text-center text-xs text-muted-foreground">
                    {!contactOk ? "Renseignez vos coordonnées" : !rdvType ? "Choisissez le type de rendez-vous" : !date ? "Choisissez un jour" : "Choisissez une heure"} pour envoyer la demande.
                  </p>
                )}
              </section>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
