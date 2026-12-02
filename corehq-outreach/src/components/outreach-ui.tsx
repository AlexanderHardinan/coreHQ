"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const paths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  contacts: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/></>,
  segments: <><rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/><rect x="15" y="14" width="6" height="7" rx="2"/></>,
  campaigns: <><path d="m3 10 14-6v16L3 14zm14-6 4-1v18l-4-1M5 15l2 6h4l-2-5"/></>,
  templates: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></>,
  automation: <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>,
  analytics: <><path d="M3 3v18h18M7 17v-5m5 5V8m5 9V4"/><path d="m6 8 5-4 5 1 5-3"/></>,
  shield: <><path d="M12 22s8-4 8-12V5l-8-3-8 3v5c0 8 8 12 8 12Z"/><path d="m9 12 2 2 4-4"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m9 3 1-1h4l1 3 3 1 3 1v4l-2 2v3l1 3-3 2-3-1-2 2-3-1-2-2-3 1-2-3 1-3-1-3 2-3 3 1z"/></>,
  logs: <><path d="M5 3h14v18H5zM9 7h6M9 11h6M9 15h6"/></>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  sidebar: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-11-3 3 3 3"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  logout: <><path d="M10 4H5v16h5m4-13 5 5-5 5m-5-5h10"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  edit: <><path d="m14 5 5 5M4 20l5-1L21 7a2 2 0 0 0-4-4L5 15z"/></>,
  trash: <><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/></>,
  warning: <><path d="M12 3 2 20h20zM12 10v4m0 3v.1"/></>,
  refresh: <><path d="M20 7a9 9 0 1 0 1 8M20 3v5h-5"/></>,
  filter: <><path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,
  building: <><path d="M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  layers: <><path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/></>,
  spark: <><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/></>,
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export type ToastKind = "success" | "error" | "info";
export function Toast({ open, kind, message }: { open: boolean; kind: ToastKind; message: string }) {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => setDismissed(false), [open, kind, message]);
  if (!open || dismissed || typeof document === "undefined") return null;
  return createPortal(
    <div className={`oq-toast oq-toast-${kind}`} role={kind === "error" ? "alert" : "status"}>
      <span className="oq-toast-icon"><Icon name={kind === "success" ? "check" : kind === "error" ? "warning" : "info"} size={21}/></span>
      <div className="oq-toast-copy"><strong>{kind === "success" ? "Success" : kind === "error" ? "Something went wrong" : "Workspace update"}</strong><span>{message}</span></div>
      <button type="button" className="oq-icon-button" aria-label="Dismiss notification" onClick={() => setDismissed(true)}><Icon name="close" size={16}/></button>
    </div>, document.body
  );
}

export function useToast() {
  const [notice, setNotice] = useState<{ kind: ToastKind; message: string; open: boolean }>({ kind: "info", message: "", open: false });
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  function notify(kind: ToastKind, message: string) {
    clearTimeout(timer.current);
    setNotice({ kind, message, open: true });
    timer.current = setTimeout(() => setNotice(n => ({ ...n, open: false })), kind === "error" ? 8000 : 4500);
  }
  return { notice, notify };
}

export function Collapsible({ title, children, icon = "layers", defaultOpen = true, subtitle }: { title: string; children: ReactNode; icon?: IconName; defaultOpen?: boolean; subtitle?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return <section className="oq-collapse">
    <button className="oq-collapse-trigger" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
      <span className="oq-collapse-label"><Icon name={icon}/><span>{title}{subtitle && <small>{subtitle}</small>}</span></span>
      <span className={`oq-collapse-arrow ${open ? "is-open" : ""}`}><Icon name="chevron" size={17}/></span>
    </button>
    <div id={id} className="oq-collapse-content" hidden={!open}>{children}</div>
  </section>;
}

export function Drawer({ title, subtitle, children, onClose, busy = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; busy?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const current = useRef({ onClose, busy });
  current.current = { onClose, busy };
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); if (!current.current.busy) current.current.onClose(); }
      if (e.key === "Tab" && panel.current) {
        const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(el => el.getClientRects().length > 0);
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!first) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", key); previous?.focus(); };
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(<div className="oq-drawer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
    <div className="oq-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={panel}>
      <header className="oq-drawer-head"><div><span className="oq-eyebrow">CONTACT MANAGEMENT</span><h2 id={titleId}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button type="button" disabled={busy} className="oq-icon-button" aria-label="Close panel" onClick={onClose}><Icon name="close"/></button></header>
      <div className="oq-drawer-body">{children}</div>
    </div>
  </div>, document.body);
}
