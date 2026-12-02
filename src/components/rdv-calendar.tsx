import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ChevronLeft, ChevronRight, Check, X, CalendarCog, CreditCard } from "lucide-react";
import { rdvIsDistanciel } from "@/lib/rdv";

export type RdvCalendarItem = {
  id: string;
  client_id: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  notes: string | null;
  rdv_type: string | null;
  payment_url: string | null;
  clientName: string;
  clientEmail: string;
};

export const RDV_STATUS_STYLES = {
  confirme: {
    label: "Confirmé",
    dot: "bg-success",
    pill: "bg-success/15 text-foreground border-success/40 hover:bg-success/25",
    badge: "bg-success/15 text-foreground border-success/40",
    cardAccent: "border-l-4 border-l-success",
    timeBox: "bg-success/15 text-foreground border border-success/35",
  },
  en_attente: {
    label: "En attente",
    dot: "bg-warning",
    pill: "bg-warning/20 text-foreground border-warning/50 hover:bg-warning/30",
    badge: "bg-warning/20 text-foreground border-warning/50",
    cardAccent: "border-l-4 border-l-warning",
    timeBox: "bg-warning/20 text-foreground border border-warning/45",
  },
  refuse: {
    label: "Refusé",
    dot: "bg-destructive",
    pill: "bg-destructive/12 text-destructive border-destructive/30 hover:bg-destructive/20",
    badge: "bg-destructive/12 text-destructive border-destructive/30",
    cardAccent: "border-l-4 border-l-destructive",
    timeBox: "bg-destructive/12 text-destructive border border-destructive/30",
  },
  annule: {
    label: "Annulé",
    dot: "bg-muted-foreground",
    pill: "bg-muted text-muted-foreground border-border hover:bg-muted/80 line-through",
    badge: "bg-muted text-muted-foreground border-border",
    cardAccent: "border-l-4 border-l-muted-foreground/50",
    timeBox: "bg-muted text-muted-foreground border border-border",
  },
} as const;

export type RdvStatusKey = keyof typeof RDV_STATUS_STYLES;

export function getRdvStatusStyle(status: string) {
  if (status in RDV_STATUS_STYLES) return RDV_STATUS_STYLES[status as RdvStatusKey];
  return RDV_STATUS_STYLES.annule;
}

const PARIS_YMD = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const PARIS_HOUR = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  hour: "2-digit",
  minute: "2-digit",
});

function parisYmd(date: string | Date) {
  return PARIS_YMD.format(typeof date === "string" ? new Date(date) : date);
}

function parisHour(iso: string) {
  return PARIS_HOUR.format(new Date(iso));
}

function formatYmdLong(ymd: string) {
  return new Date(`${ymd}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

type Props = {
  rdvs: RdvCalendarItem[];
  busy?: boolean;
  onAccept: (id: string) => void;
  onRefuse: (id: string) => void;
  onReschedule: (id: string) => void;
  onPayment: (id: string) => void;
};

export function RdvCalendar({ rdvs, busy, onAccept, onRefuse, onReschedule, onPayment }: Props) {
  const todayYmd = parisYmd(new Date());
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedYmd, setSelectedYmd] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthLabel = cursor.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

  const byDay = useMemo(() => {
    const map = new Map<string, RdvCalendarItem[]>();
    for (const r of rdvs) {
      const key = parisYmd(r.starts_at);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return map;
  }, [rdvs]);

  const monthCounts = useMemo(() => {
    const counts = { confirme: 0, en_attente: 0, refuse: 0, annule: 0 };
    for (const r of rdvs) {
      if (!parisYmd(r.starts_at).startsWith(monthPrefix)) continue;
      if (r.status in counts) counts[r.status as RdvStatusKey] += 1;
    }
    return counts;
  }, [rdvs, monthPrefix]);

  const selectedRdvs = selectedYmd ? (byDay.get(selectedYmd) ?? []) : [];

  const jumpToday = () => {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedYmd(todayYmd);
  };

  return (
    <Card className="overflow-hidden border-primary/15">
      <div className="p-3 sm:p-4 border-b bg-gradient-to-r from-primary/8 via-gold/12 to-info/10 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:items-center">
          <Button variant="outline" size="icon" className="h-10 w-10 sm:h-8 sm:w-8 shrink-0 bg-card" onClick={() => setCursor(new Date(year, month - 1, 1))} aria-label="Mois précédent">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex min-w-0 items-center justify-center gap-1.5 sm:min-w-[168px]">
            <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
            <span className="capitalize font-display text-base sm:text-lg font-semibold truncate">
              {monthLabel}
            </span>
          </div>
          <Button variant="outline" size="icon" className="h-10 w-10 sm:h-8 sm:w-8 shrink-0 bg-card" onClick={() => setCursor(new Date(year, month + 1, 1))} aria-label="Mois suivant">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex" onClick={jumpToday}>Aujourd'hui</Button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-1.5">
          <Button variant="secondary" size="sm" className="sm:hidden w-full" onClick={jumpToday}>Revenir à aujourd'hui</Button>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs">
          {(["confirme", "en_attente", "refuse", "annule"] as const).map((k) => {
            const st = RDV_STATUS_STYLES[k];
            return (
              <span key={k} className={`inline-flex items-center gap-1 rounded-full border px-2 sm:px-2.5 py-0.5 font-medium ${st.badge}`}>
                <span className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${st.dot}`} />
                {st.label} ({monthCounts[k]})
              </span>
            );
          })}
          </div>
        </div>
      </div>

      <div className="p-1.5 sm:p-3">
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-[11px] sm:text-xs mb-1">
          {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d, i) => (
            <div key={d} className={`py-1 sm:py-1.5 text-center font-semibold rounded-md ${i >= 5 ? "text-info bg-info/8" : "text-muted-foreground"}`}>
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`pad-${i}`} className="rounded-lg bg-muted/20 min-h-[48px] sm:min-h-[92px]" />
          ))}

          {Array.from({ length: daysInMonth }, (_, idx) => {
            const day = idx + 1;
            const ymd = `${monthPrefix}-${String(day).padStart(2, "0")}`;
            const list = byDay.get(ymd) ?? [];
            const isToday = ymd === todayYmd;
            const isSelected = ymd === selectedYmd;
            const colIdx = (firstWeekday + idx) % 7;
            const isWeekend = colIdx >= 5;
            const hasPending = list.some((r) => r.status === "en_attente");
            const hasConfirmed = list.some((r) => r.status === "confirme");
            const dayTone = isSelected
              ? "border-primary bg-primary/8 ring-2 ring-gold/70"
              : isToday
                ? "border-info/60 bg-info/8"
                : hasPending
                  ? "border-warning/45 bg-warning/8 hover:bg-warning/14"
                  : hasConfirmed
                    ? "border-success/40 bg-success/8 hover:bg-success/14"
                    : isWeekend
                      ? "border-border/70 bg-muted/30 hover:bg-muted/50"
                      : "border-border/80 bg-card hover:bg-accent/50";

            return (
              <button
                key={ymd}
                type="button"
                aria-label={`${day} ${monthLabel}, ${list.length} rendez-vous`}
                aria-pressed={isSelected}
                onClick={() => setSelectedYmd(isSelected ? null : ymd)}
                className={`rounded-lg border p-1 sm:p-1.5 min-h-[48px] sm:min-h-[92px] flex flex-col items-center justify-between sm:items-stretch sm:justify-start gap-1 text-center sm:text-left transition-colors ${dayTone}`}
              >
                <div className="flex items-center justify-center sm:justify-between gap-1 w-full">
                  <span className={`text-xs font-semibold inline-flex items-center justify-center h-6 w-6 rounded-full ${isToday ? "bg-primary text-primary-foreground" : "text-foreground"}`}>
                    {day}
                  </span>
                  {list.length > 0 && (
                    <span className="hidden sm:inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-background/80 border text-foreground">
                      {list.length}
                    </span>
                  )}
                </div>

                {/* Pastilles compactes sur mobile */}
                <div className="flex items-center justify-center gap-0.5 min-h-[8px] sm:hidden">
                  {list.slice(0, 3).map((r) => (
                    <span key={r.id} className={`h-1.5 w-1.5 rounded-full ${getRdvStatusStyle(r.status).dot}`} />
                  ))}
                  {list.length > 3 && <span className="text-[9px] leading-none font-bold text-muted-foreground">+</span>}
                </div>

                {/* Étiquettes horaires détaillées sur tablette et bureau */}
                <div className="hidden sm:flex flex-col gap-1 w-full min-w-0">
                  {list.slice(0, 3).map((r) => {
                    const st = getRdvStatusStyle(r.status);
                    return (
                      <div key={r.id} className={`text-[11px] leading-tight truncate rounded px-1.5 py-0.5 border font-medium ${st.pill}`}>
                        <span className="font-semibold">{parisHour(r.starts_at)}</span> · {r.clientName}
                      </div>
                    );
                  })}
                  {list.length > 3 && (
                    <div className="text-[10px] text-muted-foreground font-medium px-1">
                      +{list.length - 3} autre{list.length - 3 > 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        {!selectedYmd && (
          <p className="sm:hidden text-[11px] text-muted-foreground text-center pt-2">
            Touchez un jour pour afficher ses rendez-vous.
          </p>
        )}
      </div>

      {selectedYmd && (
        <div className="border-t bg-muted/25 p-3 sm:p-4 space-y-2.5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <div className="font-medium text-sm min-w-0">
              <span className="inline-block first-letter:uppercase">{formatYmdLong(selectedYmd)}</span> · {selectedRdvs.length} rendez-vous
            </div>
            <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setSelectedYmd(null)}>Fermer</Button>
          </div>

          {selectedRdvs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun rendez-vous ce jour-là.</p>
          ) : (
            <div className="grid gap-2">
              {selectedRdvs.map((r) => {
                const st = getRdvStatusStyle(r.status);
                return (
                  <div key={r.id} className={`rounded-lg border bg-card p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 ${st.cardAccent}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0">
                      <div className={`self-start sm:self-auto rounded-md px-2.5 py-1 text-xs font-semibold shrink-0 ${st.timeBox}`}>
                        {parisHour(r.starts_at)} – {parisHour(r.ends_at)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-sm break-words">{r.clientName}</span>
                          <Badge variant="outline" className={`text-[11px] ${st.badge}`}>{st.label}</Badge>
                          {rdvIsDistanciel(r.starts_at) && <Badge variant="outline" className="text-[10px] bg-info/10 text-foreground border-info/30">Distanciel</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground break-words mt-0.5">
                          {r.rdv_type ?? "Rendez-vous"}{r.clientEmail && <> · {r.clientEmail}</>}
                        </div>
                        {r.notes && <div className="text-xs text-muted-foreground mt-0.5 break-words">« {r.notes} »</div>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 w-full sm:w-auto">
                      {r.status === "en_attente" && (
                        <>
                          <Button size="sm" variant="outline" className="w-full sm:w-auto" disabled={busy} onClick={() => onRefuse(r.id)}>
                            <X className="h-3.5 w-3.5 mr-1" /> Refuser
                          </Button>
                          <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => onReschedule(r.id)}>
                            <CalendarCog className="h-3.5 w-3.5 mr-1" /> Replanifier
                          </Button>
                          <Button size="sm" className="col-span-2 sm:col-span-1 w-full sm:w-auto" disabled={busy} onClick={() => onAccept(r.id)}>
                            <Check className="h-3.5 w-3.5 mr-1" /> Accepter
                          </Button>
                        </>
                      )}
                      {r.status === "confirme" && (
                        <>
                          <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => onPayment(r.id)}>
                            <CreditCard className="h-3.5 w-3.5 mr-1" /> {r.payment_url ? "Paiement" : "Ajouter un paiement"}
                          </Button>
                          <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => onReschedule(r.id)}>
                            <CalendarCog className="h-3.5 w-3.5 mr-1" /> Replanifier
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}