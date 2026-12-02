"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../src/lib/supabaseClient";
import { Icon, Toast, useToast, type IconName } from "../../src/components/outreach-ui";


const BRAND_STORAGE_KEY = "corehq.activeBrand";
const DEFAULT_BRAND = "Tipsy — CoreHQ";
const ADMIN_EMAIL = "blackchef.alex@gmail.com";
const BRANDS = ["Tipsy — CoreHQ", "GSupport — CoreHQ", "Track Me Solutions — CoreHQ", "The Culinary World Gazette — CoreHQ", "Gastronomist International — CoreHQ"];
const groups: { id: string; label: string; icon: IconName; items: { href: string; label: string; icon: IconName; description: string }[] }[] = [
  { id: "workspace", label: "Workspace", icon: "dashboard", items: [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard", description: "Live operational overview" },
    { href: "/contacts", label: "Contacts", icon: "contacts", description: "Manage your audience" },
    { href: "/segments", label: "Segments", icon: "segments", description: "Target specific audiences" },
  ] },
  { id: "outreach", label: "Outreach", icon: "campaigns", items: [
    { href: "/campaigns", label: "Campaigns", icon: "campaigns", description: "Create and send campaigns" },
    { href: "/templates", label: "Templates", icon: "templates", description: "Reusable email content" },
    { href: "/automations", label: "Automations", icon: "automation", description: "Workflow automation" },
    { href: "/campaign-logs", label: "Campaign Logs", icon: "logs", description: "Review delivery activity" },
  ] },
  { id: "insights", label: "Insights", icon: "analytics", items: [
    { href: "/analytics", label: "Analytics", icon: "analytics", description: "Monitor performance" },
    { href: "/deliverability", label: "Deliverability", icon: "shield", description: "Sender health" },
  ] },
  { id: "settings", label: "Administration", icon: "settings", items: [
    { href: "/brand-settings", label: "Brand Settings", icon: "settings", description: "Configure brand identities" },
  ] },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [brand, setBrand] = useState(DEFAULT_BRAND);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [compact, setCompact] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  const [flyout, setFlyout] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const { notice, notify } = useToast();

  useEffect(() => {
    try {
      setBrand(window.localStorage.getItem(BRAND_STORAGE_KEY) || DEFAULT_BRAND);
      setCompact(window.localStorage.getItem("corehq.navCompact") === "true");
      const saved = JSON.parse(window.localStorage.getItem("corehq.closedGroups") || "[]");
      if (Array.isArray(saved)) setClosedGroups(saved.filter(x => typeof x === "string"));
    } catch { /* preference storage is optional */ }
    setPreferencesReady(true);
    const media = window.matchMedia("(max-width: 800px)");
    const sync = () => { setMobile(media.matches); setMobileOpen(false); setFlyout(null); };
    sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!preferencesReady) return;
    try {
      window.localStorage.setItem(BRAND_STORAGE_KEY, brand);
      window.localStorage.setItem("corehq.navCompact", String(compact));
      window.localStorage.setItem("corehq.closedGroups", JSON.stringify(closedGroups));
    } catch { /* preference storage is optional */ }
  }, [brand, compact, closedGroups, preferencesReady]);
  useEffect(() => {
    if (preferencesReady) window.dispatchEvent(new CustomEvent("corehq:brand", { detail: { brand } }));
  }, [brand, preferencesReady]);
  useEffect(() => {
    let mounted = true;
    const run = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;
      if (error || !data.session) { router.replace("/log-in"); return; }
      const userEmail = data.session.user.email ?? null;
      if (userEmail !== ADMIN_EMAIL) { await supabase.auth.signOut(); router.replace("/log-in"); return; }
      setEmail(userEmail); setChecking(false);
    };
    run();
    return () => { mounted = false; };
  }, [router]);
  useEffect(() => { setFlyout(null); setMobileOpen(false); setAccountOpen(false); }, [pathname]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setFlyout(null); setMobileOpen(false); setAccountOpen(false); } };
    const outside = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setFlyout(null);
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    notify("info", "Signing out…");
    const { error } = await supabase.auth.signOut();
    if (error) { notify("error", error.message || "Sign out failed."); setLoggingOut(false); return; }
    notify("success", "Signed out.");
    router.replace("/log-in");
  }
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const currentGroup = groups.find(g => g.items.some(i => active(i.href)));
  const currentPage = currentGroup?.items.find(i => active(i.href));
  const rail = compact && !mobile;
  const toggleSidebar = () => {
    setFlyout(null);
    if (mobile) setMobileOpen(v => !v);
    else setCompact(v => !v);
  };

  return <div className="oq-app">
    <Toast {...notice}/>
    {checking ? <div className="oq-checking"><div className="oq-checking-card"><span className="oq-logo"><Icon name="layers" size={25}/></span><h1>Opening workspace</h1><p>Verifying administrator access…</p><div className="oq-loading-track"/></div></div> :
    <div className={`oq-shell ${rail ? "oq-compact" : ""}`}>
      {mobile && mobileOpen && <button className="oq-mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Dismiss navigation overlay" tabIndex={-1}/>}
      <aside ref={navRef} className={`oq-sidebar ${mobileOpen ? "oq-mobile-open" : ""}`} aria-label="Workspace navigation" aria-hidden={mobile && !mobileOpen ? true : undefined}>
        <div className="oq-brand-lockup">
          <Link href="/dashboard" className="oq-logo" aria-label="CoreHQ dashboard"><Icon name="layers" size={24}/></Link>
          {!rail && <div className="oq-brand-name"><strong>CoreHQ<span>.</span></strong><small>OUTREACH WORKSPACE</small></div>}
          {!rail && <button className="oq-icon-button oq-sidebar-toggle" onClick={toggleSidebar} aria-label={mobile ? "Close navigation" : "Collapse sidebar"} title={mobile ? "Close navigation" : "Collapse sidebar"}><Icon name={mobile ? "close" : "sidebar"}/></button>}
        </div>
        {rail && <button className="oq-rail-expand oq-icon-button" onClick={toggleSidebar} title="Expand sidebar" aria-label="Expand sidebar"><Icon name="sidebar"/></button>}
        {!rail && <div className="oq-sidebar-caption">NAVIGATION <span>01 — 04</span></div>}
        <nav className="oq-nav">
          {groups.map(group => {
            const isClosed = closedGroups.includes(group.id);
            const groupActive = group.items.some(i => active(i.href));
            const opened = rail ? flyout === group.id : !isClosed;
            return <div key={group.id} className={`oq-nav-group ${groupActive ? "oq-active-group" : ""}`} onMouseLeave={() => { if (rail) setFlyout(v => v === group.id ? null : v); }}>
              <button type="button" className="oq-group-trigger" aria-label={group.label} aria-expanded={opened} aria-controls={`oq-nav-${group.id}`} title={rail ? group.label : undefined}
                onMouseEnter={() => { if (rail) setFlyout(group.id); }} onClick={() => rail ? setFlyout(group.id) : setClosedGroups(v => v.includes(group.id) ? v.filter(x => x !== group.id) : [...v, group.id])}>
                <Icon name={group.icon} size={rail ? 22 : 16}/>
                {!rail && <><span>{group.label}</span><span className={`oq-group-chevron ${opened ? "oq-turned" : ""}`}><Icon name="chevron" size={15}/></span></>}
              </button>
              <div id={`oq-nav-${group.id}`} className={rail ? "oq-flyout" : "oq-nav-list"} hidden={!opened}>
                {rail && <div className="oq-flyout-title">{group.label}<span>EXPLORE</span></div>}
                {group.items.map(item => <Link onClick={() => {setFlyout(null);setMobileOpen(false);}} key={item.href} href={item.href} className={`oq-nav-link ${active(item.href) ? "oq-nav-active" : ""}`} aria-current={active(item.href) ? "page" : undefined}>
                  <Icon name={item.icon}/><div><span>{item.label}</span>{rail && <small>{item.description}</small>}</div>{active(item.href) && <i/>}
                </Link>)}
              </div>
            </div>;
          })}
        </nav>
        <div className="oq-sidebar-bottom">{rail ? <span className="oq-status-light" title="Authenticated"/> : <><span className="oq-status-light"/><div><strong>Workspace online</strong><small>Administrator access</small></div><Icon name="shield" size={17}/></>}</div>
      </aside>
      <main className="oq-main">
        <header className="oq-topbar">
          <div className="oq-breadcrumb">
            <button className="oq-icon-button oq-mobile-menu" onClick={toggleSidebar} aria-label="Open navigation" aria-expanded={mobileOpen}><Icon name="menu"/></button>
            <div className="oq-breadcrumb-text"><span>{currentGroup?.label || "Workspace"} <Icon name="chevron" size={12}/></span><strong>{currentPage?.label || "CoreHQ Outreach"}</strong></div>
          </div>
          <div className="oq-top-actions">
            <label className="oq-brand-select"><Icon name="layers" size={17}/><span className="oq-brand-label">Brand</span><select aria-label="Active brand" value={brand} onChange={e => { setBrand(e.target.value); notify("info", `Brand switched to: ${e.target.value}`); }}>{BRANDS.map(b => <option key={b}>{b}</option>)}{!BRANDS.includes(brand) && <option>{brand}</option>}</select><Icon name="down" size={14}/></label>
            <div className="oq-account" ref={accountRef}>
              <button className="oq-account-trigger" aria-label="Account menu" aria-expanded={accountOpen} onClick={() => setAccountOpen(v => !v)}><span className="oq-avatar">{email?.charAt(0).toUpperCase() || "A"}</span><span className="oq-account-label"><b>Administrator</b><small>Active session</small></span><Icon name="down" size={14}/></button>
              {accountOpen && <div className="oq-account-menu"><span className="oq-eyebrow">SIGNED IN AS</span><strong>{email}</strong><button type="button" disabled={loggingOut} onClick={handleLogout}><Icon name="logout"/>{loggingOut ? "Signing out…" : "Sign out"}</button></div>}
            </div>
          </div>
        </header>
        <section className="oq-page-content">{children}</section>
      </main>
    </div>}
  </div>;
}
