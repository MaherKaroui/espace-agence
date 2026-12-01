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

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-lg sm:text-xl">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-semibold text-gold-foreground font-sans">
        {n}
      </span>
      {children}
    </h2>
  );
}

function RdvPublicPage() {
  const weeks = useMemo(() => bookingWeeks(WEEKS_SHOWN), []);
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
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
        data: { prenom, nom, email, rdvType, date, hour: hour!, message: message || undefined, website },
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
  const contactOk = !!prenom.trim() && !!nom.trim() && emailOk;
  const canSubmit = contactOk && !!rdvType && !!date && hour !== null && !submit.isPending;
  const type = findRdvType(rdvType);
  const chosen = date && hour !== null ? formatRdvParis(parisDateTime(date, hour)) : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:px-8 lg:py-12">
        <aside className="bg-primary px-5 py-8 text-primary-foreground sm:px-8 lg:sticky lg:top-12 lg:self-start lg:rounded-2xl lg:p-10">
          <div className="flex items-center gap-3">
            <Logo size={44} className="rounded-lg ring-1 ring-white/20" />
            <div>
              <div className="font-display text-xl leading-tight">IZI Business</div>
              <div className="text-sm text-primary-foreground/70">Cabinet d'affaires — marché de la formation</div>
            </div>
          </div>
          <h1 className="mt-6 lg:mt-8 font-display text-3xl leading-tight sm:text-4xl">Prendre rendez-vous</h1>
          <p className="mt-3 max-w-md text-primary-foreground/80">
            Choisissez le motif et le créneau qui vous conviennent. Aucun compte n'est nécessaire.
          </p>
          <ul className="mt-6 space-y-3 text-sm lg:mt-8 lg:space-y-4">
            <li className="flex gap-3">
              <Clock className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <span><strong className="font-medium">Du lundi au vendredi</strong>, de 9 h à 18 h</span>
            </li>
            <li className="flex gap-3">
              <Video className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <span><strong className="font-medium">Samedi et dimanche</strong>, de 9 h à 18 h, en distanciel</span>
            </li>
            <li className="flex gap-3">
              <Mail className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <span>Confirmation envoyée <strong className="font-medium">par e-mail</strong>, avec un rappel la veille et 1 h avant</span>
            </li>
            <li className="hidden gap-3 sm:flex">
              <ShieldCheck className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <span>Vos informations servent uniquement à organiser le rendez-vous</span>
            </li>
          </ul>
        </aside>

        <main className="px-4 py-6 sm:px-8 lg:px-0 lg:py-0">
          {submit.data?.ok ? (
            <div className="rounded-2xl border bg-card p-6 text-center shadow-sm sm:p-10">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl">Demande envoyée</h2>
              <p className="mx-auto mt-3 max-w-md text-muted-foreground">
                Merci {prenom}. Votre demande pour le <strong className="text-foreground">{chosen}</strong> est bien
                reçue. Vous recevrez la confirmation à <strong className="text-foreground">{email}</strong>.
              </p>
            </div>
          ) : (
            <form
              className="relative space-y-8 rounded-2xl border bg-card p-5 shadow-sm sm:p-8"
              onSubmit={(e) => {
                e.preventDefault();
                setError(null);
                if (canSubmit) submit.mutate();
              }}
            >
              <section className="space-y-4">
                <StepTitle n={1}>Vos coordonnées</StepTitle>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-prenom">Prénom</Label>
                    <Input id="rdv-prenom" autoComplete="given-name" required maxLength={80} className="h-11" value={prenom} onChange={(e) => setPrenom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rdv-nom">Nom</Label>
                    <Input id="rdv-nom" autoComplete="family-name" required maxLength={80} className="h-11" value={nom} onChange={(e) => setNom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="rdv-email">E-mail</Label>
                    <Input id="rdv-email" type="email" autoComplete="email" inputMode="email" required maxLength={200} className="h-11" placeholder="vous@exemple.fr" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>
              </section>

              {/* Champ piège pour les robots, invisible pour les visiteurs. */}
              <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0">
                <label>Site web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>

              <section className="space-y-4 border-t pt-8">
                <StepTitle n={2}>Votre rendez-vous</StepTitle>
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-type">Type de rendez-vous</Label>
                  <Select value={rdvType} onValueChange={(v) => { setRdvType(v); setHour(null); setError(null); }}>
                    <SelectTrigger id="rdv-type" className="h-11"><SelectValue placeholder="Choisissez dans la liste" /></SelectTrigger>
                    <SelectContent>
                      {RDV_TYPES.map((t) => (
                        <SelectItem key={t.label} value={t.label}>{rdvTypeLabel(t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {!rdvType ? (
                  <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                    Choisissez le type de rendez-vous pour voir les jours disponibles.
                  </p>
                ) : (
                  <>
                    <fieldset className="min-w-0 space-y-2">
                      <legend className="mb-2 flex items-center gap-2 text-sm font-medium">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Jour
                      </legend>
                      <div className="grid grid-cols-7 gap-1 sm:gap-2">
                        {WEEKDAYS.map((w) => (
                          <div key={w} className="pb-1 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">{w}</div>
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
                                "rounded-lg border py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold " +
                                (d === date
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : (isWeekend(d) ? "border-dashed bg-muted/40" : "bg-background") + " hover:border-gold hover:bg-gold/10")
                              }
                            >
                              <div className="text-base font-semibold leading-none sm:text-lg">{Number(d.slice(8))}</div>
                              <div className={"mt-1 text-[11px] " + (d === date ? "text-primary-foreground/80" : "text-muted-foreground")}>{monthLabel(d)}</div>
                            </button>
                          ),
                        )}
                      </div>
                      <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                        <Video className="h-3.5 w-3.5" aria-hidden="true" /> Le samedi et le dimanche, le rendez-vous a lieu en distanciel.
                      </p>
                    </fieldset>

                    {date && (
                      <fieldset className="min-w-0 space-y-2">
                        <legend className="mb-2 flex items-center gap-2 text-sm font-medium">
                          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Heure
                          {type && <span className="font-normal text-muted-foreground">· durée {rdvDurationLabel(type.minutes)}</span>}
                          {isWeekend(date) && <span className="font-normal text-muted-foreground">· en distanciel</span>}
                        </legend>
                        {availability.isLoading ? (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Recherche des créneaux…</div>
                        ) : availability.isError ? (
                          <div className="text-sm text-destructive">Impossible de charger les créneaux. <button type="button" className="underline" onClick={() => availability.refetch()}>Réessayer</button></div>
                        ) : hours.length === 0 ? (
                          <p className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">Plus de créneau libre ce jour-là, choisissez un autre jour.</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {hours.map((h) => (
                              <button
                                key={h}
                                type="button"
                                aria-pressed={hour === h}
                                onClick={() => { setHour(h); setError(null); }}
                                className={
                                  "h-11 rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold " +
                                  (hour === h
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "bg-background hover:border-gold hover:bg-gold/10")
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
                <StepTitle n={3}>Confirmation</StepTitle>
                <div className="space-y-1.5">
                  <Label htmlFor="rdv-message">Message <span className="font-normal text-muted-foreground">(facultatif)</span></Label>
                  <Textarea id="rdv-message" rows={3} maxLength={1000} placeholder="Précisez votre besoin si vous le souhaitez" value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>

                {type && chosen && (
                  <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm">
                    <div className="font-medium">{type.label} · {rdvDurationLabel(type.minutes)}</div>
                    <div className="text-muted-foreground first-letter:uppercase">{chosen}</div>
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
