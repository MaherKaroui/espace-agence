import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/logo";
import { RDV_TYPES, findRdvType, parisDateTime, rdvDurationLabel, rdvTypeLabel, weekdayOf, formatRdvParis } from "@/lib/rdv";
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

const DAYS_SHOWN = 15;

function parisToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
}

function nextWorkingDays(count: number) {
  const out: string[] = [];
  const d = new Date(`${parisToday()}T12:00:00Z`);
  while (out.length < count) {
    const ymd = d.toISOString().slice(0, 10);
    const wd = weekdayOf(ymd);
    if (wd !== 0 && wd !== 6) out.push(ymd);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

function dayLabel(ymd: string) {
  const d = new Date(`${ymd}T12:00:00Z`);
  return {
    weekday: d.toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" }).replace(".", ""),
    day: d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", ""),
  };
}

function RdvPublicPage() {
  const days = useMemo(() => nextWorkingDays(DAYS_SHOWN), []);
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
  const canSubmit = prenom.trim() && nom.trim() && emailOk && rdvType && date && hour !== null && !submit.isPending;
  const type = findRdvType(rdvType);

  if (submit.data?.ok) {
    return (
      <Shell>
        <div className="text-center space-y-4 py-6">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h1 className="font-display text-2xl">Demande envoyée</h1>
          <p className="text-muted-foreground">
            Merci {prenom}. Votre demande pour le {formatRdvParis(parisDateTime(date, hour!))} a bien été reçue.
            Vous recevrez un e-mail de confirmation à <strong>{email}</strong> dès qu'elle sera validée.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          if (canSubmit) submit.mutate();
        }}
      >
        <div>
          <h1 className="font-display text-2xl sm:text-3xl flex items-center gap-2">
            <CalendarCheck className="h-7 w-7 text-gold" /> Prendre rendez-vous
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Du lundi au vendredi, de 9 h à 18 h. Votre demande est confirmée par e-mail.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="rdv-prenom">Prénom</Label>
            <Input id="rdv-prenom" autoComplete="given-name" required maxLength={80} value={prenom} onChange={(e) => setPrenom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rdv-nom">Nom</Label>
            <Input id="rdv-nom" autoComplete="family-name" required maxLength={80} value={nom} onChange={(e) => setNom(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="rdv-email">E-mail</Label>
            <Input id="rdv-email" type="email" autoComplete="email" inputMode="email" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="rdv-type">Type de rendez-vous</Label>
            <Select value={rdvType} onValueChange={(v) => { setRdvType(v); setHour(null); }}>
              <SelectTrigger id="rdv-type"><SelectValue placeholder="Choisissez dans la liste…" /></SelectTrigger>
              <SelectContent>
                {RDV_TYPES.map((t) => (
                  <SelectItem key={t.label} value={t.label}>{rdvTypeLabel(t)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Champ piège pour les robots, invisible pour les visiteurs. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>Site web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        </div>

        <fieldset className="space-y-2" disabled={!rdvType}>
          <legend className="text-sm font-medium">Jour {!rdvType && <span className="text-muted-foreground font-normal">— choisissez d'abord le type</span>}</legend>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {days.map((d) => {
              const l = dayLabel(d);
              const active = d === date;
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setDate(d); setHour(null); setError(null); }}
                  className={
                    "shrink-0 rounded-md border px-3 py-2 text-center min-w-16 transition disabled:opacity-40 " +
                    (active ? "border-primary bg-primary text-primary-foreground" : "hover:bg-gold/10")
                  }
                >
                  <div className="text-xs uppercase">{l.weekday}</div>
                  <div className="text-sm font-medium whitespace-nowrap">{l.day}</div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {date && rdvType && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Heure {type && <span className="text-muted-foreground font-normal">— durée {rdvDurationLabel(type.minutes)}</span>}</legend>
            {availability.isLoading ? (
              <div className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Recherche des créneaux…</div>
            ) : availability.isError ? (
              <div className="text-sm text-destructive">Impossible de charger les créneaux. <button type="button" className="underline" onClick={() => availability.refetch()}>Réessayer</button></div>
            ) : hours.length === 0 ? (
              <div className="text-sm text-muted-foreground">Plus de créneau libre ce jour-là, choisissez un autre jour.</div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {hours.map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={hour === h}
                    onClick={() => { setHour(h); setError(null); }}
                    className={
                      "rounded-md border py-2 text-sm font-medium transition " +
                      (hour === h ? "border-primary bg-primary text-primary-foreground" : "hover:bg-gold/10 text-emerald-700 dark:text-emerald-400")
                    }
                  >
                    {String(h).padStart(2, "0")}h00
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )}

        <div className="space-y-2">
          <Label htmlFor="rdv-message">Message <span className="text-muted-foreground font-normal">(facultatif)</span></Label>
          <Textarea id="rdv-message" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>

        {error && <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}

        <Button type="submit" className="w-full" size="lg" disabled={!canSubmit}>
          {submit.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Envoi…</> : "Envoyer ma demande"}
        </Button>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="mx-auto max-w-2xl px-4 py-4"><Logo /></div>
      </div>
      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <Card className="p-4 sm:p-6 relative">{children}</Card>
      </main>
    </div>
  );
}
