import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, FolderOpen, MessageSquare, Bell, Users, Users2, LogOut, Menu, X, ShieldCheck, TrendingUp, Settings, CalendarDays, UserCog, ListChecks, Mail, KeyRound, Archive, Award, FileBadge,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { roleLabelFr } from "@/lib/role-labels";
import { useRole } from "@/hooks/use-role";
import { useProfile } from "@/hooks/use-profile";
import { NotificationsBell } from "@/components/notifications-bell";
import { MyTasksButton } from "@/components/my-tasks-button";
import { NotificationsRealtime } from "@/components/notifications-realtime";
import { SessionTracker } from "@/components/session-tracker";
import { AdminFlaggedAlert } from "@/components/admin-flagged-alert";
import { ConsentBanner } from "@/components/consent-banner";
import { LegalFooter } from "@/components/legal-footer";
import { Logo } from "@/components/logo";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { AiAssistantWidget } from "@/components/ai-assistant-widget";

import { useQuery, useQueryClient } from "@tanstack/react-query";

type NavUnreadRow = { id: string; type: string; link: string | null };

function matchesSection(row: NavUnreadRow, to: string): boolean {
  const link = row.link ?? "";
  if (to === "/messages/groupes") return link.startsWith("/messages/groupes");
  if (to === "/messages") return link.startsWith("/messages") && !link.startsWith("/messages/groupes");
  if (to === "/admin/messages") return row.type === "message" || link.startsWith("/admin/messages") || (link.startsWith("/messages") && !link.startsWith("/messages/groupes"));
  if (to === "/admin/internal-messages") return row.type === "internal_message" || link.startsWith("/admin/internal-messages");
  if (to === "/admin/dossiers") return link.startsWith("/dossiers") || link.startsWith("/admin/dossiers") || row.type.startsWith("document") || row.type === "statut_change" || row.type.startsWith("tache");
  if (to === "/admin/rendez-vous") return link.startsWith("/rendez-vous") || link.startsWith("/admin/rendez-vous") || row.type.startsWith("rdv");
  if (to === "/dossiers") return link.startsWith("/dossiers") || row.type.startsWith("document") || row.type === "statut_change" || row.type.startsWith("tache");
  if (to === "/rendez-vous") return link.startsWith("/rendez-vous") || row.type.startsWith("rdv");
  if (to === "/admin/taches-agence") return row.type === "agency_task" || link.startsWith("/admin/taches-agence");
  if (to === "/notifications") return true;
  return false;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { isStaff, isAdmin, isDirection, isManager, isConsultant, isAuditeur, isCertificateur, isExternal, isDirectionOrAdmin } = useRole();
  const roleLabel = isAdmin
    ? roleLabelFr("admin")
    : isDirection
      ? roleLabelFr("direction")
      : isManager
        ? roleLabelFr("manager")
        : isConsultant
          ? roleLabelFr("consultant")
          : isAuditeur
            ? roleLabelFr("auditeur")
            : isCertificateur
              ? roleLabelFr("certificateur")
              : roleLabelFr("client");
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const qc = useQueryClient();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const { data: unreadRows = [] } = useQuery({
    queryKey: ["nav-unread", user?.id],
    enabled: !!user,
    staleTime: 30_000,
    placeholderData: (prev: NavUnreadRow[] | undefined) => prev,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, type, link")
        .eq("user_id", user!.id)
        .is("read_at", null);
      if (error) throw error;
      return (data ?? []) as NavUnreadRow[];
    },
  });

  const countFor = (to: string) => unreadRows.filter((r) => matchesSection(r, to)).length;

  // Auto mark-as-read when entering a section
  useEffect(() => {
    if (!user || unreadRows.length === 0) return;
    const path = location.pathname;
    const sections = ["/admin/dossiers", "/admin/messages", "/admin/internal-messages", "/admin/rendez-vous", "/admin/taches-agence", "/dossiers", "/messages/groupes", "/messages", "/rendez-vous", "/notifications"];
    const section = sections.find((s) => path === s || path.startsWith(s + "/"));
    if (!section) return;
    const ids = unreadRows.filter((r) => matchesSection(r, section)).map((r) => r.id);
    if (ids.length === 0) return;
    supabase.from("notifications")
      .update({ read_at: new Date().toISOString() })
      .in("id", ids)
      .then(() => {
        qc.invalidateQueries({ queryKey: ["nav-unread", user.id] });
        qc.invalidateQueries({ queryKey: ["notifications", user.id] });
        qc.invalidateQueries({ queryKey: ["notifications-all", user.id] });
      });
  }, [location.pathname, user, unreadRows, qc]);

  const nav = [
    { to: "/dashboard", label: "Accueil", icon: LayoutDashboard },
    { to: "/dossiers", label: "Mes dossiers", icon: FolderOpen },
    { to: "/rendez-vous", label: "Prendre rendez-vous", icon: CalendarDays },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/messages/groupes", label: "Groupes", icon: Users2 },
    { to: "/mes-donnees", label: "Mes données", icon: UserCog },
  ];



  // Staff (Manager/Consultant/Direction/Admin) — RLS filtre par pôle
  const staffNav = [
    { to: "/admin", label: "Vue agence", icon: LayoutDashboard },
    { to: "/admin/dossiers", label: "Dossiers de mes pôles", icon: FolderOpen },
    { to: "/admin/clients", label: "Clients de mes pôles", icon: Users },
    { to: "/admin/taches-agence", label: "Tâches agence", icon: ListChecks },
    { to: "/admin/acces-clients", label: "Accès clients", icon: KeyRound },
    { to: "/admin/slack-import", label: "Reprise Slack", icon: Archive },
    { to: "/admin/calendrier-qualiopi", label: "Calendrier Qualiopi", icon: CalendarDays },
    { to: "/pole-certification", label: "Certification & EDOF", icon: Award },
    { to: "/admin/suivi-nda-uai", label: "Suivi Extension NDA UAI", icon: FileBadge },
    { to: "/admin/messages", label: "Messagerie clients", icon: MessageSquare },
    { to: "/admin/internal-messages", label: "Messagerie interne", icon: Users2 },
    { to: "/messages/groupes", label: "Groupes", icon: Users2 },
  ];
  // Réservé Direction / Admin
  const directionPilotage = [
    { to: "/admin/rapport-et-ia", label: "Rapport et IA", icon: TrendingUp },
    { to: "/admin/rendez-vous", label: "Rendez-vous", icon: CalendarDays },
  ];
  const directionOrganisation = [
    { to: "/admin/equipe", label: "Équipe", icon: Users },
    { to: "/admin/poles", label: "Pôles & équipes", icon: Users2 },
    { to: "/admin/security", label: "Sécurité", icon: ShieldCheck },
    { to: "/admin/notifications", label: "Notifications & emails", icon: Mail },
    { to: "/admin/rgpd", label: "RGPD", icon: UserCog },
  ];

  const signOut = async () => {
    // Ferme toutes les sessions ouvertes de l'utilisateur avant de perdre le token
    if (user) {
      const now = new Date().toISOString();
      await supabase
        .from("user_sessions")
        .update({ ended_at: now, last_seen_at: now })
        .eq("user_id", user.id)
        .is("ended_at", null);
    }
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const NavList = () => {
    const clientNav = isStaff ? nav.filter((n) => n.to === "/mes-donnees") : nav;

    return (
    <>
      {!isStaff && !isExternal && (
        <div className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/50">Espace client</div>
      )}
      {!isStaff && !isExternal && clientNav.map((n) => {
        const c = countFor(n.to);
        return (
          <Link
            key={n.to} to={n.to}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
          >
            <n.icon className="h-4 w-4" />
            <span className="flex-1">{n.label}</span>
            {c > 0 && (
              <span className="h-5 min-w-5 px-1.5 rounded-full bg-gold text-[10px] font-semibold text-primary flex items-center justify-center">
                {c > 99 ? "99+" : c}
              </span>
            )}
          </Link>
        );
      })}
      {isExternal && !isStaff && (
        <>
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-gold">
            {isAuditeur && isCertificateur ? "Auditeur / Certificateur" : isAuditeur ? "Auditeur" : "Certificateur"}
          </div>
          <Link
            to="/audits"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="flex-1">Mes dossiers affectés</span>
          </Link>
          <Link
            to="/notifications"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
          >
            <Bell className="h-4 w-4" />
            <span className="flex-1">Notifications</span>
          </Link>
          <Link
            to="/mes-donnees"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
          >
            <UserCog className="h-4 w-4" />
            <span className="flex-1">Mes données</span>
          </Link>
        </>
      )}
      {isStaff && (
        <>
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-gold">Agence</div>
          {[...staffNav, { to: "/mes-donnees", label: "Mes données", icon: UserCog }].map((n) => {
            const c = countFor(n.to);
            return (
              <Link
                key={n.to} to={n.to}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
              >
                <n.icon className="h-4 w-4" />
                <span className="flex-1">{n.label}</span>
                {c > 0 && (
                  <span className="h-5 min-w-5 px-1.5 rounded-full bg-gold text-[10px] font-semibold text-primary flex items-center justify-center">
                    {c > 99 ? "99+" : c}
                  </span>
                )}
              </Link>
            );
          })}
        </>
      )}
      {/* Réservé Direction / Admin */}
      {isDirectionOrAdmin && (
        <>
          <div className="mt-6 px-3 py-2 text-xs font-medium uppercase tracking-wider text-gold">Administration</div>
          {[...directionPilotage, ...directionOrganisation].map((n) => (
            <Link
              key={n.to} to={n.to}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </>
      )}
    </>
    );
  };

  const displayName = profile?.prenom || profile?.nom
    ? `${profile?.prenom ?? ""} ${profile?.nom ?? ""}`.trim()
    : user?.email ?? "";

  /**
   * Pages de discussion : la fenêtre de chat occupe déjà toute la hauteur
   * disponible. On y supprime tout ce qui ferait défiler la page elle-même,
   * sinon la conversation se retrouve coupée en bas sur mobile.
   */
  const isChatPage = /^\/(messages|admin\/messages|admin\/internal-messages)(\/|$)/.test(location.pathname);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <NotificationsRealtime />
      <SessionTracker />
      <AdminFlaggedAlert />
      <ConsentBanner />


      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="p-6 flex items-center gap-3">
          <Logo size={36} className="rounded-lg" />
          <span className="font-display text-lg">IZISuivis</span>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto"><NavList /></nav>
        <div className="p-3 border-t border-sidebar-border">
          {/* Bloc identité cliquable : accès discret aux réglages personnels (notifications) */}
          <Link
            to="/preferences"
            title="Réglages personnels et notifications"
            className="group flex items-center gap-2 rounded-md px-3 py-2 hover:bg-sidebar-accent"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{displayName}</div>
              <div className="text-xs text-sidebar-foreground/50 truncate">{roleLabel}</div>
            </div>
            <Settings className="h-4 w-4 shrink-0 text-sidebar-foreground/40 group-hover:text-sidebar-foreground/80" />
          </Link>
          <button onClick={signOut} className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[86vw] max-w-80 flex-col bg-sidebar text-sidebar-foreground pt-safe pb-safe shadow-xl">
            <div className="flex items-center gap-3 border-b border-sidebar-border p-3">
              <Logo size={32} className="rounded-lg shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-base">IZISuivis</div>
                <div className="truncate text-xs text-sidebar-foreground/50">{displayName}</div>
              </div>
              <button
                aria-label="Fermer le menu"
                className="shrink-0 rounded-md p-2 hover:bg-sidebar-accent"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav
              className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-3"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setMobileOpen(false);
              }}
            >
              <NavList />
            </nav>
            <div className="border-t border-sidebar-border p-3">
              {/* Bloc identité cliquable : accès discret aux réglages personnels */}
              <Link
                to="/preferences"
                onClick={() => setMobileOpen(false)}
                className="mb-2 flex w-full items-center gap-2 rounded-md px-1 py-1.5 hover:bg-sidebar-accent"
              >
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate text-sm font-medium">{displayName}</div>
                  <div className="truncate text-xs text-sidebar-foreground/50">{roleLabel}</div>
                </div>
                <Settings className="h-4 w-4 shrink-0 text-sidebar-foreground/50" />
              </Link>
              <button
                onClick={signOut}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-sidebar-border px-3 py-2.5 text-sm font-medium hover:bg-sidebar-accent"
              >
                <LogOut className="h-4 w-4 shrink-0" /> Déconnexion
              </button>
            </div>
          </aside>
        </div>
      )}


      <div className="lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-background/95 backdrop-blur px-3 sm:px-6 min-h-14 sm:h-16 pt-safe px-safe">
          <button aria-label="Ouvrir le menu" className="lg:hidden shrink-0 p-2 -ml-1" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button>
          <div className="lg:hidden min-w-0 flex-1 truncate font-display text-base">IZISuivis</div>
          <div className="hidden lg:block flex-1" />
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <MyTasksButton />
            <NotificationsBell />
          </div>
        </header>
        <main
          className={
            isChatPage
              ? "chat-page min-w-0 max-w-7xl mx-auto p-3 pb-0 sm:p-5 sm:pb-0 lg:p-8"
              : "min-w-0 max-w-7xl mx-auto p-3 sm:p-5 lg:p-8 pb-[calc(90px+var(--safe-bottom))] lg:pb-8"
          }
        >
          {children}
        </main>
        {/* Sur une discussion en mobile, le pied de page décalerait l'écran vers le
            bas et rognerait la conversation : il reste affiché en desktop. */}
        <LegalFooter className={isChatPage ? "hidden lg:block" : ""} />
        {!isChatPage && <div className="lg:hidden h-[calc(80px+var(--safe-bottom))]" aria-hidden />}
      </div>
      <MobileBottomNav countFor={countFor} />
      <AiAssistantWidget hideOnMobile={isChatPage} />
    </div>
  );
}
