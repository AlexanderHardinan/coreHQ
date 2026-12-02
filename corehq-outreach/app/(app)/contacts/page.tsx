"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../../../src/lib/supabaseClient";
import { Icon, Collapsible, Drawer, Toast, type ToastKind } from "../../../src/components/outreach-ui";

type Contact = {
  id: string;
  email: string;
  full_name: string | null;
  company: string | null;
  country: string | null;
  created_at: string;
};

type Brand = {
  id: string;
  name: string;
  slug: string;
};

type CsvRow = {
  email: string;
  full_name: string | null;
  company: string | null;
  country: string | null;
};

/**
 * Minimal CSV line parser with quote support.
 * - Supports commas inside quotes: "Acme, Inc"
 * - Supports escaped quotes: "" inside quoted strings
 */
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (inQuotes) {
      if (ch === '"') {
        const next = line[i + 1];
        if (next === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
  }

  out.push(cur);
  return out.map((s) => s.trim());
}

function chunk<T>(arr: T[], size: number): T[][][][number] | any {
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
  return res;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);

  const [panel, setPanel] = useState<"add" | "view" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [links, setLinks] = useState<{brand_id:string; opt_in_status:string; tags:string[]}[]>([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linksError, setLinksError] = useState("");
  const requestId = useRef(0);
  const linkRequestId = useRef(0);
  const [saving, setSaving] = useState(false);

  const [formEmail, setFormEmail] = useState("");
  const [formFullName, setFormFullName] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formCountry, setFormCountry] = useState("");
  const [formBrandId, setFormBrandId] = useState("");

  // Phase 4.3: CSV import modal + state
  const [importOpen, setImportOpen] = useState(false);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [csvParseError, setCsvParseError] = useState<string | null>(null);

  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importStats, setImportStats] = useState<{
    total: number;
    unique: number;
    invalid: number;
    suppressed: number;
    created: number;
    updated: number;
    linked: number;
    skippedDuplicates: number;
  }>({
    total: 0,
    unique: 0,
    invalid: 0,
    suppressed: 0,
    created: 0,
    updated: 0,
    linked: 0,
    skippedDuplicates: 0,
  });

  const [toastOpen, setToastOpen] = useState(false);
  const [toastKind, setToastKind] = useState<ToastKind>("info");
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<number | null>(null);

  const showToast = (kind: ToastKind, msg: string) => {
    setToastKind(kind);
    setToastMsg(msg);
    setToastOpen(true);

    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastOpen(false), kind === "error" ? 8000 : 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const loadContacts = async () => {
    setLoading(true);
    setError(null);

    const current = ++requestId.current;
    const rows: Contact[] = [];
    // PostgREST normally caps responses; retrieve the entire directory in bounded batches.
    const batchSize = 500;
    try {
      for (let offset = 0; ; offset += batchSize) {
        const result = await supabase.from("contacts").select("id,email,full_name,company,country,created_at")
          .order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + batchSize - 1);
        if (current !== requestId.current) return;
        if (result.error) throw result.error;
        const batch = (result.data ?? []) as Contact[];
        rows.push(...batch);
        if (batch.length < batchSize) break;
      }
      setContacts(rows);
    } catch (err: any) {
      if (current === requestId.current) setError(err?.message || "Could not load contacts.");
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  };

  const loadBrands = async () => {
    setBrandsLoading(true);
    const { data, error } = await supabase
      .from("brands")
      .select("id,name,slug")
      .order("name", { ascending: true });

    if (error) {
      setBrands([]);
      setBrandsLoading(false);
      return;
    }

    const rows = (data as Brand[]) ?? [];
    setBrands(rows);

    // default select first brand if none selected yet
    if (!formBrandId && rows.length > 0) setFormBrandId(rows[0].id);

    setBrandsLoading(false);
  };

  useEffect(() => {
    loadContacts();
    loadBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const countries = useMemo(() => Array.from(new Set(contacts.map(c => c.country?.trim()).filter((v): v is string => !!v))).sort(), [contacts]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return contacts.filter(c => (!countryFilter || c.country?.trim() === countryFilter) &&
      (!search || [c.email, c.full_name, c.company, c.country].some(v => v?.toLowerCase().includes(search))))
      .sort((a,b) => sort === "name" ? (a.full_name || a.email).localeCompare(b.full_name || b.email) :
        sort === "oldest" ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at));
  }, [contacts, query, countryFilter, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const visibleContacts = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const companyCount = useMemo(() => new Set(contacts.map(c => c.company?.trim().toLowerCase()).filter(Boolean)).size, [contacts]);
  useEffect(() => setPage(1), [query, countryFilter, sort, pageSize]);
  useEffect(() => { if (page > pages) setPage(pages); }, [page, pages]);

  const openModal = () => {
    resetForm();
    setSelected(null);
    setFormError("");
    setPanel("add");
  };

  const closeModal = () => {
    if (saving) return;
    linkRequestId.current++;
    setPanel(null);
    setFormError("");
  };

  const openContact = (contact: Contact, mode: "view" | "edit" | "delete") => {
    setSelected(contact);
    setFormError("");
    setFormEmail(contact.email);
    setFormFullName(contact.full_name || "");
    setFormCompany(contact.company || "");
    setFormCountry(contact.country || "");
    setPanel(mode);
    if (mode === "view") {
      const current = ++linkRequestId.current;
      setLinks([]); setLinksError(""); setLinksLoading(true);
      void (async () => {
        try {
          const { data, error } = await supabase.from("contact_brands").select("brand_id,opt_in_status,tags").eq("contact_id", contact.id);
          if (current !== linkRequestId.current) return;
          if (error) throw error;
          setLinks((data ?? []) as typeof links);
        } catch (err: any) {
          if (current === linkRequestId.current) setLinksError(err?.message || "Could not load brand associations.");
        } finally {
          if (current === linkRequestId.current) setLinksLoading(false);
        }
      })();
    }
  };

  const initials = (c: Contact) => (c.full_name?.trim() || c.email).split(/\s+/).slice(0,2).map(s => s[0]?.toUpperCase()).join("");

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || saving) return;
    const email = formEmail.trim();
    if (!email) { setFormError("Email is required."); return; }
    setSaving(true); setFormError("");
    try {
      const result = await supabase.from("contacts").update({
        email, full_name: formFullName.trim() || null, company: formCompany.trim() || null, country: formCountry.trim() || null,
      }).eq("id", selected.id).select("id").maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("The contact could not be updated. Check your access permissions.");
      showToast("success", "Contact updated.");
      setPanel(null);
      await loadContacts();
    } catch (err: any) {
      const message = err?.code === "23505" ? "This email already belongs to another contact." : err?.message || "Could not update contact.";
      setFormError(message); showToast("error", message);
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!selected || saving) return;
    setSaving(true); setFormError("");
    try {
      const result = await supabase.from("contacts").delete().eq("id", selected.id).select("id").maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("The contact was not deleted. Check your access permissions.");
      showToast("success", "Contact deleted.");
      setPanel(null);
      await loadContacts();
    } catch (err: any) {
      const message = err?.code === "23503" ? "This contact has dependent records and cannot be deleted under the current database rules." : err?.message || "Could not delete contact.";
      setFormError(message); showToast("error", message);
    } finally { setSaving(false); }
  };

  // Phase 4.3: CSV modal open/close (do not interfere with Add Contact modal)
  const openImportModal = () => {
    setImportOpen(true);
    setCsvParseError(null);
    setCsvFileName(null);
    setCsvRows([]);
    setImportProgress(0);
    setImportStats({
      total: 0,
      unique: 0,
      invalid: 0,
      suppressed: 0,
      created: 0,
      updated: 0,
      linked: 0,
      skippedDuplicates: 0,
    });
  };

  const closeImportModal = () => {
    if (importing) return;
    setImportOpen(false);
  };

  const resetForm = () => {
    setFormEmail("");
    setFormFullName("");
    setFormCompany("");
    setFormCountry("");
    // keep selected brand id
  };

  const ensureContactBrandLink = async (contactId: string, brandId: string) => {
    // Insert w/ safety: ignore duplicates via "upsert" if the unique exists on (contact_id, brand_id)
    const { error } = await supabase.from("contact_brands").upsert(
      {
        contact_id: contactId,
        brand_id: brandId,
      },
      {
        onConflict: "contact_id,brand_id",
        ignoreDuplicates: true,
      } as any
    );

    if (!error) return;

    // Fallback: if upsert option isn't honored in some environments, still ignore duplicate/unique errors
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("duplicate") || msg.includes("unique")) return;

    throw error;
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const email = formEmail.trim();
    const full_name = formFullName.trim();
    const company = formCompany.trim();
    const country = formCountry.trim();
    const brand_id = formBrandId;

    if (!email) {
      showToast("error", "Email is required.");
      return;
    }
    if (!brand_id) {
      showToast("error", "Please select a brand.");
      return;
    }

    setSaving(true);
    setFormError("");
    showToast("info", "Saving contact…");

    try {
      // 1) Dedup by email (citext should be case-insensitive already)
      const existing = await supabase
        .from("contacts")
        .select("id,email,full_name,company,country")
        .eq("email", email)
        .maybeSingle();

      if (existing.error) {
        throw existing.error;
      }

      let contactId: string;

      if (existing.data?.id) {
        contactId = existing.data.id;

        // Update missing fields only (do not overwrite existing non-empty)
        const patch: Record<string, any> = {};
        const cur = existing.data as any;

        if (full_name && (!cur.full_name || String(cur.full_name).trim() === ""))
          patch.full_name = full_name;
        if (company && (!cur.company || String(cur.company).trim() === ""))
          patch.company = company;
        if (country && (!cur.country || String(cur.country).trim() === ""))
          patch.country = country;

        if (Object.keys(patch).length > 0) {
          const up = await supabase.from("contacts").update(patch).eq("id", contactId);
          if (up.error) throw up.error;
        }

        await ensureContactBrandLink(contactId, brand_id);

        showToast("success", "Contact already existed. Brand access updated.");
      } else {
        // Create new contact
        const created = await supabase
          .from("contacts")
          .insert({
            email,
            full_name: full_name || null,
            company: company || null,
            country: country || null,
          })
          .select("id")
          .single();

        if (created.error) throw created.error;
        contactId = created.data.id;

        await ensureContactBrandLink(contactId, brand_id);

        showToast("success", "Contact created.");
      }

      await loadContacts();
      resetForm();
      setPanel(null);
    } catch (err: any) {
      setFormError(err?.message || "Failed to create contact.");
      showToast("error", err?.message || "Failed to create contact.");
    } finally {
      setSaving(false);
    }
  };

  // Phase 4.3: CSV parse (headers A)
  const parseCsvText = (text: string) => {
    setCsvParseError(null);

    const lines = text
      .replace(/\uFEFF/g, "") // BOM
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) {
      setCsvParseError("CSV has no data rows.");
      setCsvRows([]);
      return;
    }

    const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
    const idxEmail = header.indexOf("email");
    const idxName = header.indexOf("full_name");
    const idxCompany = header.indexOf("company");
    const idxCountry = header.indexOf("country");

    if (idxEmail === -1) {
      setCsvParseError("Missing required column: email");
      setCsvRows([]);
      return;
    }

    const seen = new Set<string>();
    const rows: CsvRow[] = [];

    let invalid = 0;
    let total = 0;
    let dup = 0;

    for (let i = 1; i < lines.length; i++) {
      total++;
      const cols = parseCsvLine(lines[i]);

      const rawEmail = (cols[idxEmail] || "").trim().toLowerCase();
      if (!rawEmail || !rawEmail.includes("@")) {
        invalid++;
        continue;
      }

      if (seen.has(rawEmail)) {
        dup++;
        continue;
      }

      seen.add(rawEmail);

      const full_name = idxName >= 0 ? (cols[idxName] || "").trim() : "";
      const company = idxCompany >= 0 ? (cols[idxCompany] || "").trim() : "";
      const country = idxCountry >= 0 ? (cols[idxCountry] || "").trim() : "";

      rows.push({
        email: rawEmail,
        full_name: full_name ? full_name : null,
        company: company ? company : null,
        country: country ? country : null,
      });
    }

    setCsvRows(rows);
    setImportStats((s) => ({
      ...s,
      total,
      unique: rows.length,
      invalid,
      skippedDuplicates: dup,
      suppressed: 0,
      created: 0,
      updated: 0,
      linked: 0,
    }));

    if (rows.length === 0) {
      setCsvParseError("No valid rows found after parsing.");
    }
  };

  const handleCsvFile = async (file: File) => {
    setCsvFileName(file.name);
    setCsvRows([]);
    setCsvParseError(null);
    setImportProgress(0);

    try {
      const text = await file.text();
      parseCsvText(text);
    } catch {
      setCsvParseError("Failed to read CSV file.");
    }
  };

  // Phase 4.3: Import engine (suppression + dedup + update-missing + link)
  const runCsvImport = async () => {
    if (importing) return;

    if (!formBrandId) {
      showToast("error", "Please select a brand before importing.");
      return;
    }

    if (csvRows.length === 0) {
      showToast("error", "No parsed CSV rows to import.");
      return;
    }

    setImporting(true);
    setImportProgress(0);
    showToast("info", "Import started…");

    const emails = csvRows.map((r) => r.email);
    const emailChunks: string[][] = chunk(emails, 200);

    // 1) load suppression list for these emails
    const suppressedSet = new Set<string>();
    try {
      for (let i = 0; i < emailChunks.length; i++) {
        const { data, error } = await supabase
          .from("suppression_list")
          .select("email")
          .in("email", emailChunks[i]);

        if (error) throw error;

        (data as any[] | null)?.forEach((r) => {
          if (r?.email) suppressedSet.add(String(r.email).toLowerCase());
        });
      }
    } catch (err: any) {
      setImporting(false);
      showToast("error", err?.message || "Failed to check suppression list.");
      return;
    }

    const importable = csvRows.filter((r) => !suppressedSet.has(r.email));

    setImportStats((s) => ({
      ...s,
      suppressed: csvRows.length - importable.length,
    }));

    if (importable.length === 0) {
      setImporting(false);
      showToast("error", "All rows are suppressed. Nothing to import.");
      return;
    }

    // 2) fetch existing contacts for importable emails
    const existingMap = new Map<
      string,
      { id: string; full_name: string | null; company: string | null; country: string | null }
    >();

    const importableEmails = importable.map((r) => r.email);
    const importableChunks: string[][] = chunk(importableEmails, 200);

    try {
      for (let i = 0; i < importableChunks.length; i++) {
        const { data, error } = await supabase
          .from("contacts")
          .select("id,email,full_name,company,country")
          .in("email", importableChunks[i]);

        if (error) throw error;

        (data as any[] | null)?.forEach((c) => {
          const em = String(c.email || "").toLowerCase();
          if (!em) return;
          existingMap.set(em, {
            id: c.id,
            full_name: c.full_name ?? null,
            company: c.company ?? null,
            country: c.country ?? null,
          });
        });
      }
    } catch (err: any) {
      setImporting(false);
      showToast("error", err?.message || "Failed to load existing contacts.");
      return;
    }

    // 3) process rows
    let created = 0;
    let updated = 0;
    let linked = 0;

    try {
      for (let i = 0; i < importable.length; i++) {
        const row = importable[i];
        const existing = existingMap.get(row.email);

        let contactId: string;

        if (existing?.id) {
          contactId = existing.id;

          // update missing fields only
          const patch: Record<string, any> = {};
          if (row.full_name && (!existing.full_name || existing.full_name.trim() === "")) {
            patch.full_name = row.full_name;
          }
          if (row.company && (!existing.company || existing.company.trim() === "")) {
            patch.company = row.company;
          }
          if (row.country && (!existing.country || existing.country.trim() === "")) {
            patch.country = row.country;
          }

          if (Object.keys(patch).length > 0) {
            const up = await supabase.from("contacts").update(patch).eq("id", contactId);
            if (up.error) throw up.error;
            updated++;
          }

          // brand link
          await ensureContactBrandLink(contactId, formBrandId);
          linked++;
        } else {
          // create contact
          const createdRow = await supabase
            .from("contacts")
            .insert({
              email: row.email,
              full_name: row.full_name || null,
              company: row.company || null,
              country: row.country || null,
            })
            .select("id")
            .single();

          if (createdRow.error) throw createdRow.error;

          contactId = createdRow.data.id;
          created++;

          // brand link
          await ensureContactBrandLink(contactId, formBrandId);
          linked++;
        }

        const pct = Math.round(((i + 1) / importable.length) * 100);
        setImportProgress(pct);

        // keep stats in sync
        if ((i + 1) % 10 === 0 || i === importable.length - 1) {
          setImportStats((s) => ({
            ...s,
            created,
            updated,
            linked,
          }));
        }
      }
    } catch (err: any) {
      setImporting(false);
      showToast("error", err?.message || "Import failed during processing.");
      return;
    }

    setImporting(false);
    showToast("success", "CSV import complete.");
    setImportStats((s) => ({ ...s, created, updated, linked }));

    // refresh + close
    await loadContacts();
    setImportOpen(false);
  };

  return (
    <div className="page">
      <style>{`
        :root { color-scheme: dark; }

        .page{
          min-height: calc(100vh - 64px);
        }

        .wrap{
          width:100%;
          max-width:1200px;
          margin:0 auto;
        }

        .card{
          border-radius:18px;
          padding:24px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.10);
          box-shadow:
            0 20px 80px rgba(0,0,0,0.55),
            inset 0 1px 0 rgba(255,255,255,0.08);
          backdrop-filter: blur(14px);
          position:relative;
          overflow:hidden;
          animation: cardIn 650ms cubic-bezier(.2,.9,.2,1);
        }

        .shine{
          position:absolute;
          inset:-40%;
          background: conic-gradient(from 180deg, transparent, rgba(255,255,255,0.10), transparent);
          filter: blur(18px);
          animation: spin 10s linear infinite;
          opacity: 0.4;
          pointer-events:none;
        }

        .header{
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:18px;
          gap: 12px;
        }

        .title{
          margin:0;
          font-size:18px;
          font-weight:900;
        }

        .meta{
          font-size:13px;
          color:rgba(255,255,255,0.65);
          display:flex;
          align-items:center;
          gap: 12px;
          white-space: nowrap;
        }

        .btn{
          border: 0;
          border-radius: 12px;
          padding: 10px 12px;
          font-weight: 800;
          letter-spacing: 0.2px;
          color: white;
          cursor:pointer;
          background: linear-gradient(135deg, rgba(59,130,246,1), rgba(168,85,247,1));
          box-shadow: 0 16px 40px rgba(59,130,246,0.20);
          transition: transform 160ms ease, filter 160ms ease, box-shadow 160ms ease;
        }
        .btn:hover{
          filter: brightness(1.06);
          transform: translateY(-1px);
          box-shadow: 0 22px 48px rgba(168,85,247,0.20);
        }
        .btn:active{
          transform: translateY(0px);
          filter: brightness(0.98);
        }
        .btn:disabled{
          opacity: 0.65;
          cursor:not-allowed;
          transform:none;
          filter:none;
          box-shadow:none;
        }

        .ghost{
          border: 1px solid rgba(255,255,255,0.14);
          background: rgba(255,255,255,0.06);
          color: rgba(255,255,255,0.86);
          border-radius: 12px;
          padding: 10px 12px;
          cursor:pointer;
          font-weight: 800;
          letter-spacing: 0.2px;
          transition: transform 160ms ease, background 160ms ease, border-color 160ms ease;
        }
        .ghost:hover{
          background: rgba(255,255,255,0.10);
          border-color: rgba(255,255,255,0.18);
          transform: translateY(-1px);
        }
        .ghost:active{ transform: translateY(0px); }
        .ghost:disabled{
          opacity: 0.65;
          cursor:not-allowed;
          transform:none;
        }

        table{
          width:100%;
          border-collapse:collapse;
        }

        thead{
          background: rgba(255,255,255,0.05);
        }

        th, td{
          text-align:left;
          padding:12px 14px;
          font-size:13px;
        }

        th{
          color:rgba(255,255,255,0.65);
          font-weight:700;
          border-bottom:1px solid rgba(255,255,255,0.08);
        }

        tbody tr{
          border-bottom:1px solid rgba(255,255,255,0.05);
          transition: background 160ms ease;
        }

        tbody tr:hover{
          background: rgba(255,255,255,0.04);
        }

        .email{
          font-weight:700;
        }

        .empty{
          padding:40px 0;
          text-align:center;
          color:rgba(255,255,255,0.55);
          font-size:14px;
        }

        .error{
          padding:20px;
          border-radius:12px;
          background: rgba(239,68,68,0.12);
          border: 1px solid rgba(239,68,68,0.3);
          color: rgba(239,68,68,1);
          font-size:13px;
        }

        .skeleton{
          height:14px;
          border-radius:999px;
          background: rgba(255,255,255,0.08);
          overflow:hidden;
          position:relative;
        }

        .skeleton::after{
          content:"";
          position:absolute;
          inset:0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          animation: shimmer 1.2s infinite;
        }

        /* Modal */
        .overlay{
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.58);
          backdrop-filter: blur(10px);
          display:flex;
          align-items:center;
          justify-content:center;
          padding: 18px;
          z-index: 60;
          animation: fadeIn 160ms ease;
        }

        .modal{
          width: 100%;
          max-width: 520px;
          border-radius: 18px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 30px 100px rgba(0,0,0,0.70);
          overflow:hidden;
          transform: translateY(12px) scale(0.98);
          opacity: 0;
          animation: popIn 220ms cubic-bezier(.2,.9,.2,1) forwards;
          position: relative;
        }

        .modalWide{
          max-width: 860px;
        }

        .modalShine{
          position:absolute;
          inset:-50%;
          background: conic-gradient(from 180deg, transparent, rgba(255,255,255,0.10), transparent);
          filter: blur(22px);
          animation: spin 10s linear infinite;
          opacity: 0.38;
          pointer-events:none;
        }

        .modalHead{
          padding: 18px 18px 10px 18px;
          display:flex;
          align-items:flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .modalTitle{
          margin: 0;
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 0.2px;
        }

        .modalSub{
          margin: 6px 0 0 0;
          font-size: 12px;
          color: rgba(255,255,255,0.65);
          line-height: 1.6;
        }

        .xBtn{
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06);
          color: rgba(255,255,255,0.86);
          height: 36px;
          width: 40px;
          border-radius: 12px;
          cursor:pointer;
          transition: transform 160ms ease, background 160ms ease, border-color 160ms ease;
        }
        .xBtn:hover{
          background: rgba(255,255,255,0.10);
          border-color: rgba(255,255,255,0.18);
          transform: translateY(-1px);
        }
        .xBtn:active{ transform: translateY(0px); }

        .modalBody{
          padding: 12px 18px 18px 18px;
        }

        .grid{
          display:grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .field{
          display:flex;
          flex-direction:column;
          gap: 8px;
        }

        .label{
          font-size: 12px;
          color: rgba(255,255,255,0.72);
          letter-spacing: 0.2px;
        }

        .input, .select{
          width: 100%;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(0,0,0,0.40);
          color: white;
          padding: 11px 12px;
          outline:none;
          transition: border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
        }

        .input:focus, .select:focus{
          border-color: rgba(59,130,246,0.55);
          box-shadow: 0 0 0 4px rgba(59,130,246,0.18);
          transform: translateY(-1px);
        }

        .footer{
          display:flex;
          justify-content:flex-end;
          gap: 10px;
          margin-top: 14px;
          flex-wrap: wrap;
        }

        /* Import modal specifics (no changes outside modal) */
        .hintBox{
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.28);
          padding: 12px 12px;
          color: rgba(255,255,255,0.72);
          font-size: 12px;
          line-height: 1.6;
        }

        .progressWrap{
          margin-top: 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.28);
          overflow:hidden;
          height: 10px;
        }

        .progressBar{
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, rgba(59,130,246,1), rgba(168,85,247,1));
          transition: width 260ms cubic-bezier(.2,.9,.2,1);
        }

        .miniTable{
          margin-top: 12px;
          border-radius: 14px;
          overflow:hidden;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.28);
        }
        .miniTable table{
          width: 100%;
          border-collapse: collapse;
        }
        .miniTable th, .miniTable td{
          padding: 10px 10px;
          font-size: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .miniTable th{
          color: rgba(255,255,255,0.65);
          background: rgba(255,255,255,0.04);
          font-weight: 800;
        }
        .miniTable tr:last-child td{ border-bottom: 0; }

        /* Toast */
        .toast{
          position: fixed;
          right: 16px;
          top: 16px;
          width: min(420px, calc(100vw - 32px));
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(10,10,10,0.72);
          backdrop-filter: blur(14px);
          box-shadow: 0 20px 70px rgba(0,0,0,0.55);
          overflow:hidden;
          transform: translateY(-10px);
          opacity: 0;
          pointer-events:none;
          z-index: 80;
        }
        .toastOpen{
          animation: toastIn 260ms cubic-bezier(.2,.9,.2,1) forwards;
          pointer-events:auto;
        }
        .toastClose{
          animation: toastOut 220ms ease forwards;
          pointer-events:none;
        }
        .toastBar{
          height: 3px;
          background: var(--toastAccent);
        }
        .toastBody{
          display:flex;
          gap: 10px;
          padding: 12px;
          align-items:flex-start;
        }
        .toastDot{
          margin-top: 3px;
          height: 10px;
          width: 10px;
          border-radius: 999px;
          background: var(--toastAccent);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--toastAccent) 25%, transparent);
          flex: 0 0 auto;
        }
        .toastText{
          font-size: 13px;
          color: rgba(255,255,255,0.88);
          line-height: 1.45;
        }

        @keyframes shimmer{
          from{ transform: translateX(-60%); }
          to{ transform: translateX(60%); }
        }

        @keyframes spin{
          from{ transform: rotate(0deg); }
          to{ transform: rotate(360deg); }
        }

        @keyframes cardIn{
          from{ transform: translateY(14px); opacity:0; }
          to{ transform: translateY(0); opacity:1; }
        }

        @keyframes fadeIn{
          from{ opacity: 0; }
          to{ opacity: 1; }
        }

        @keyframes popIn{
          from{ transform: translateY(12px) scale(0.98); opacity: 0; }
          to{ transform: translateY(0px) scale(1); opacity: 1; }
        }

        @keyframes toastIn{
          from{ transform: translateY(-10px); opacity: 0; }
          to{ transform: translateY(0px); opacity: 1; }
        }

        @keyframes toastOut{
          from{ transform: translateY(0px); opacity: 1; }
          to{ transform: translateY(-10px); opacity: 0; }
        }

        @media (max-width: 820px){
          .grid{ grid-template-columns: 1fr; }
        }

        @media (prefers-reduced-motion: reduce){
          .shine, .modalShine, .skeleton::after { animation: none !important; }
          .card{ animation: none !important; }
        }
      `}</style>

      <Toast open={toastOpen} kind={toastKind} message={toastMsg} />

      <div className="oq-contact-hero">
        <div><span className="oq-eyebrow">AUDIENCE / CONTACT DIRECTORY</span><h1>Contacts</h1><p>Manage relationships across every CoreHQ brand.</p></div>
        <div className="oq-contact-actions">
          <button className="oq-button" onClick={openImportModal} disabled={brandsLoading}><Icon name="upload" size={17}/> Import CSV</button>
          <button className="oq-button oq-button-primary" onClick={openModal}><Icon name="plus" size={18}/> Add contact</button>
        </div>
      </div>
      <Collapsible title="Audience overview" icon="analytics" subtitle="Directory coverage at a glance">
        <div className="oq-contact-metrics">
          <div className="oq-contact-metric"><span><Icon name="contacts"/> Total contacts</span><strong>{loading ? "—" : contacts.length.toLocaleString()}</strong></div>
          <div className="oq-contact-metric"><span><Icon name="building"/> Companies</span><strong>{loading ? "—" : companyCount.toLocaleString()}</strong></div>
          <div className="oq-contact-metric"><span><Icon name="globe"/> Countries</span><strong>{loading ? "—" : countries.length.toLocaleString()}</strong></div>
        </div>
      </Collapsible>
      <Collapsible title="Contact directory" icon="contacts" subtitle={loading ? "Loading contacts…" : `${filtered.length.toLocaleString()} matching contacts`}>
        <div className="oq-contact-toolbar">
          <label className="oq-contact-search"><Icon name="search" size={18}/><input aria-label="Search contacts" placeholder="Search name, email, company…" value={query} onChange={e => setQuery(e.target.value)}/></label>
          <select aria-label="Filter by country" value={countryFilter} onChange={e => setCountryFilter(e.target.value)}><option value="">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select>
          <select aria-label="Sort contacts" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option></select>
          <button className="oq-button" disabled={loading} onClick={loadContacts}><Icon name="refresh" size={16}/> Refresh</button>
        </div>
        {error ? <div className="oq-inline-error" role="alert">{error}</div> :
          loading ? <div>{[0,1,2,3,4].map(i => <div key={i} style={{marginBottom:12}}><div className="skeleton"/></div>)}</div> :
          visibleContacts.length ? <>
            <div className="oq-contact-table-wrap"><table className="oq-contact-table"><thead><tr><th>Contact</th><th>Company</th><th>Country</th><th>Added</th><th>Actions</th></tr></thead>
              <tbody>{visibleContacts.map(c => <tr key={c.id}>
                <td><button className="oq-contact-identity" onClick={() => openContact(c,"view")} title="View contact"><span className="oq-contact-initials">{initials(c)}</span><div><strong>{c.full_name || "Unnamed contact"}</strong><small>{c.email}</small></div></button></td>
                <td data-label="Company">{c.company || "—"}</td><td data-label="Country">{c.country || "—"}</td><td data-label="Added">{new Date(c.created_at).toLocaleDateString()}</td>
                <td className="oq-contact-actions-cell"><div className="oq-contact-row-actions">
                  <button className="oq-icon-button" title="View contact" aria-label={`View ${c.email}`} onClick={() => openContact(c,"view")}><Icon name="eye" size={17}/></button>
                  <button className="oq-icon-button" title="Edit contact" aria-label={`Edit ${c.email}`} onClick={() => openContact(c,"edit")}><Icon name="edit" size={17}/></button>
                  <button className="oq-icon-button oq-danger-icon" title="Delete contact" aria-label={`Delete ${c.email}`} onClick={() => openContact(c,"delete")}><Icon name="trash" size={17}/></button>
                </div></td>
              </tr>)}</tbody></table></div>
            <div className="oq-contact-pagination"><span>Showing {(safePage-1)*pageSize+1}–{Math.min(safePage*pageSize,filtered.length)} of {filtered.length.toLocaleString()}</span><div>
              <label>Rows <select aria-label="Rows per page" value={pageSize} onChange={e => setPageSize(Number(e.target.value))}><option>25</option><option>50</option><option>100</option></select></label>
              <button className="oq-icon-button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(safePage-1)}><span style={{transform:"rotate(180deg)",display:"flex"}}><Icon name="chevron"/></span></button>
              <span>{safePage} / {pages}</span>
              <button className="oq-icon-button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(safePage+1)}><Icon name="chevron"/></button>
            </div></div>
          </> : <div className="oq-contact-empty"><Icon name="contacts" size={34}/><h3>{contacts.length ? "No matching contacts" : "Your directory is empty"}</h3><p>{contacts.length ? "Adjust your search or country filter." : "Add a contact or import your audience from CSV."}</p>
          {contacts.length > 0 && <button className="oq-button" onClick={() => {setQuery("");setCountryFilter("");}}>Clear filters</button>}</div>}
      </Collapsible>

      {/* Phase 4.3: Import CSV modal (added) */}
      {importOpen && (
        <div className="overlay" onMouseDown={closeImportModal}>
          <div
            className="modal modalWide"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modalShine" />

            <div className="modalHead">
              <div>
                <h2 className="modalTitle">Import CSV</h2>
                <p className="modalSub">
                  CSV headers required: <strong>email</strong> (optional: full_name, company, country). Dedup + suppression enforced.
                </p>
              </div>

              <button className="xBtn" onClick={closeImportModal} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="modalBody">
              <div className="grid">
                <div className="field">
                  <div className="label">Brand</div>
                  <select
                    className="select"
                    value={formBrandId}
                    onChange={(e) => setFormBrandId(e.target.value)}
                    disabled={brandsLoading || importing}
                    required
                  >
                    {brandsLoading && <option value="">Loading brands…</option>}
                    {!brandsLoading &&
                      brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    {!brandsLoading && brands.length === 0 && (
                      <option value="">No brands found</option>
                    )}
                  </select>
                </div>

                <div className="field">
                  <div className="label">CSV File</div>
                  <input
                    className="input"
                    type="file"
                    accept=".csv,text/csv"
                    disabled={importing}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      handleCsvFile(file);
                    }}
                  />
                </div>

                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <div className="hintBox">
                    <div style={{ fontWeight: 900, color: "rgba(255,255,255,0.86)" }}>
                      Expected columns (Header A)
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <code style={{ color: "rgba(255,255,255,0.78)" }}>
                        email,full_name,company,country
                      </code>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      Rules: dedup inside CSV, suppression enforced, existing contacts only get{" "}
                      <strong>missing fields</strong> filled, then brand link is ensured.
                    </div>
                    {csvFileName && (
                      <div style={{ marginTop: 10, color: "rgba(255,255,255,0.72)" }}>
                        Selected: <strong>{csvFileName}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {csvParseError && (
                <div className="error" style={{ marginTop: 12 }}>
                  {csvParseError}
                </div>
              )}

              {csvRows.length > 0 && (
                <>
                  <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <div className="hintBox" style={{ flex: "1 1 220px" }}>
                      <div style={{ fontWeight: 900, color: "rgba(255,255,255,0.86)" }}>Parsed</div>
                      <div style={{ marginTop: 6 }}>
                        Total lines: <strong>{importStats.total}</strong>
                      </div>
                      <div>
                        Valid unique: <strong>{importStats.unique}</strong>
                      </div>
                      <div>
                        Invalid: <strong>{importStats.invalid}</strong>
                      </div>
                      <div>
                        Duplicates skipped: <strong>{importStats.skippedDuplicates}</strong>
                      </div>
                    </div>

                    <div className="hintBox" style={{ flex: "1 1 220px" }}>
                      <div style={{ fontWeight: 900, color: "rgba(255,255,255,0.86)" }}>Import Results</div>
                      <div style={{ marginTop: 6 }}>
                        Suppressed skipped: <strong>{importStats.suppressed}</strong>
                      </div>
                      <div>
                        Created: <strong>{importStats.created}</strong>
                      </div>
                      <div>
                        Updated (missing fields): <strong>{importStats.updated}</strong>
                      </div>
                      <div>
                        Brand links ensured: <strong>{importStats.linked}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="progressWrap" aria-label="Import progress">
                    <div className="progressBar" style={{ width: `${importProgress}%` }} />
                  </div>

                  <div style={{ marginTop: 8, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
                    {importing ? `Importing… ${importProgress}%` : "Preview below (first 20 rows)."}
                  </div>

                  <div className="miniTable">
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: "34%" }}>Email</th>
                          <th style={{ width: "22%" }}>Full Name</th>
                          <th style={{ width: "22%" }}>Company</th>
                          <th style={{ width: "22%" }}>Country</th>
                        </tr>
                      </thead>
                      <tbody>
                        {csvRows.slice(0, 20).map((r, idx) => (
                          <tr key={`${r.email}-${idx}`}>
                            <td className="email">{r.email}</td>
                            <td>{r.full_name || "—"}</td>
                            <td>{r.company || "—"}</td>
                            <td>{r.country || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <div className="footer">
                <button
                  type="button"
                  className="ghost"
                  onClick={closeImportModal}
                  disabled={importing}
                >
                  Close
                </button>

                <button
                  className="btn"
                  type="button"
                  disabled={importing || brandsLoading || !formBrandId || csvRows.length === 0}
                  onClick={runCsvImport}
                >
                  {importing ? "Importing…" : "Run Import"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {(panel === "add" || panel === "edit") && <Drawer title={panel === "edit" ? "Edit contact" : "Add contact"} subtitle={panel === "edit" ? "Update the shared contact profile. Existing brand associations are preserved." : "Create or link a contact to a brand."} onClose={closeModal} busy={saving}>
        <form className="oq-form" onSubmit={panel === "edit" ? handleUpdate : handleCreateContact}>
          {panel === "add" && <label>Brand<select value={formBrandId} onChange={e => setFormBrandId(e.target.value)} disabled={brandsLoading || saving} required><option value="">Select brand</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>}
          <label>Email address <input type="email" autoComplete="email" required placeholder="contact@company.com" value={formEmail} onChange={e => setFormEmail(e.target.value)} disabled={saving}/></label>
          <label>Full name <input type="text" autoComplete="name" placeholder="Full name" value={formFullName} onChange={e => setFormFullName(e.target.value)} disabled={saving}/></label>
          <label>Company <input autoComplete="organization" placeholder="Company" value={formCompany} onChange={e => setFormCompany(e.target.value)} disabled={saving}/></label>
          <label>Country <input autoComplete="country-name" placeholder="Country" value={formCountry} onChange={e => setFormCountry(e.target.value)} disabled={saving}/></label>
          {panel === "add" && <p className="oq-note">Existing emails retain populated fields; missing fields are filled and the brand link is ensured.</p>}
          {panel === "edit" && selected && formEmail.trim() !== selected.email && <p className="oq-note">Changing the email updates the shared contact record; it does not alter suppression records or historical campaign snapshots.</p>}
          {formError && <div className="oq-inline-error" role="alert">{formError}</div>}
          <div className="oq-form-actions"><button type="button" className="oq-button" onClick={closeModal} disabled={saving}>Cancel</button><button type="submit" className="oq-button oq-button-primary" disabled={saving || (panel === "add" && (brandsLoading || !formBrandId))}><Icon name="check" size={17}/>{saving ? "Saving…" : panel === "edit" ? "Save changes" : "Create contact"}</button></div>
        </form>
      </Drawer>}

      {panel === "view" && selected && <Drawer title="Contact profile" subtitle="Directory record and brand associations" onClose={closeModal}>
        <div className="oq-profile"><span className="oq-contact-initials">{initials(selected)}</span><div><h3>{selected.full_name || "Unnamed contact"}</h3><p>{selected.email}</p></div></div>
        <Collapsible title="Contact details" icon="contacts">
          {([
            ["mail","Email",selected.email],["contacts","Full name",selected.full_name],["building","Company",selected.company],
            ["globe","Country",selected.country],["calendar","Created",new Date(selected.created_at).toLocaleString()],
          ] as const).map(([icon,label,value]) => <div className="oq-profile-detail" key={label}><Icon name={icon}/><div><small>{label}</small><strong>{value || "—"}</strong></div></div>)}
        </Collapsible>
        <Collapsible title="Brand associations" icon="layers">
          {linksLoading ? <p className="oq-note">Loading associations…</p> : linksError ? <div className="oq-inline-error">{linksError}</div> : links.length ? links.map(l => <div className="oq-profile-detail" key={l.brand_id}><Icon name="layers"/><div><strong>{brands.find(b => b.id === l.brand_id)?.name || l.brand_id}</strong><small>Opt-in: {l.opt_in_status || "—"}</small>{l.tags?.length > 0 && <small>Tags: {l.tags.join(", ")}</small>}</div></div>) : <p className="oq-note">No brand associations.</p>}
        </Collapsible>
        <div className="oq-form-actions"><button className="oq-button oq-button-danger" onClick={() => openContact(selected,"delete")}><Icon name="trash" size={17}/> Delete</button><button className="oq-button oq-button-primary" onClick={() => openContact(selected,"edit")}><Icon name="edit" size={17}/> Edit contact</button></div>
      </Drawer>}

      {panel === "delete" && selected && <Drawer title="Delete contact?" subtitle="This action cannot be undone." onClose={closeModal} busy={saving}>
        <div className="oq-profile"><span className="oq-contact-initials">{initials(selected)}</span><div><h3>{selected.full_name || "Unnamed contact"}</h3><p>{selected.email}</p></div></div>
        <div className="oq-inline-error"><strong>Permanent deletion</strong><p>This removes the shared contact from the directory, not just a single brand. Existing database relationships may block deletion or cascade to linked records. Review before continuing.</p></div>
        {formError && <p className="oq-inline-error" role="alert">{formError}</p>}
        <div className="oq-form-actions" style={{marginTop:20}}><button className="oq-button" onClick={closeModal} disabled={saving}>Cancel</button><button className="oq-button oq-button-danger" disabled={saving} onClick={handleDelete}><Icon name="trash" size={17}/>{saving ? "Deleting…" : "Delete permanently"}</button></div>
      </Drawer>}

    </div>
  );
}