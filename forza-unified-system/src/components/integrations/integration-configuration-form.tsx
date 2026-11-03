// File name: src/components/integrations/integration-configuration-form.tsx

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, LoaderCircle, Save, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

type SyncDirection = "import" | "export" | "bidirectional";

type IntegrationConfigurationFormProps = {
  connectionId: string | null;
  provider: "odoo" | "ecash";
  initialEndpointUrl: string | null;
  initialCompanyId: string | null;
  initialDirection: string;
};

export function IntegrationConfigurationForm({
  connectionId,
  provider,
  initialEndpointUrl,
  initialCompanyId,
  initialDirection,
}: IntegrationConfigurationFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [endpointUrl, setEndpointUrl] = useState(initialEndpointUrl ?? "");
  const [companyId, setCompanyId] = useState(initialCompanyId ?? "");
  const [direction, setDirection] = useState<SyncDirection>(
    initialDirection === "export" || initialDirection === "bidirectional"
      ? initialDirection
      : "import",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEndpointUrl(initialEndpointUrl ?? "");
    setCompanyId(initialCompanyId ?? "");
    setDirection(
      initialDirection === "export" || initialDirection === "bidirectional"
        ? initialDirection
        : "import",
    );
    setSaved(false);
  }, [connectionId, initialEndpointUrl, initialCompanyId, initialDirection]);

  const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-950 outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 disabled:opacity-50";

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!connectionId || isSaving) return;

    const normalizedEndpoint = endpointUrl.trim();
    const normalizedCompany = companyId.trim();

    if (normalizedEndpoint) {
      try {
        const url = new URL(normalizedEndpoint);
        if (
          url.protocol !== "https:" ||
          url.username ||
          url.password ||
          url.search ||
          url.hash
        ) {
          toast.error("Use an HTTPS URL without credentials, query, or fragment.");
          return;
        }
      } catch {
        toast.error("Enter a valid HTTPS server URL.");
        return;
      }
    }

    if (normalizedCompany.length > 255 || normalizedEndpoint.length > 2048) {
      toast.error("Connection details exceed the allowed length.");
      return;
    }

    setSaved(false);
    setIsSaving(true);
    try {
      const { error } = await supabase.rpc("configure_integration_connection", {
        p_connection_id: connectionId,
        p_endpoint_url: normalizedEndpoint,
        p_external_company_id: normalizedCompany,
        p_sync_direction: direction,
      });
      if (error) throw error;

      setSaved(true);
      toast.success(`${provider === "odoo" ? "Odoo" : "eCash"} settings saved. Connection remains disconnected.`);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Configuration could not be saved.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/75 p-4 md:p-5">
      <div className="flex items-center gap-2">
        <KeyRound size={18} className="text-slate-600" />
        <h3 className="text-lg font-black text-slate-950">Connection Configuration</h3>
      </div>
      <p className="text-xs font-semibold leading-5 text-slate-500">
        Settings are saved to Supabase through a Super Admin-only database function.
        Passwords and API keys are not collected or stored here.
      </p>
      <label className="block space-y-2">
        <span className="text-xs font-black uppercase tracking-wide text-slate-500">
          {provider === "odoo" ? "Odoo Server URL" : "eCash API Endpoint URL"}
        </span>
        <input
          type="url"
          inputMode="url"
          maxLength={2048}
          placeholder={provider === "odoo" ? "https://your-instance.odoo.com" : "https://api.your-ecash-provider.com"}
          value={endpointUrl}
          onChange={(event) => setEndpointUrl(event.target.value)}
          disabled={!connectionId || isSaving}
          className={fieldClass}
        />
      </label>
      <label className="block space-y-2">
        <span className="text-xs font-black uppercase tracking-wide text-slate-500">
          {provider === "odoo" ? "Database / Company Identifier" : "Merchant / Company Identifier"}
        </span>
        <input
          type="text"
          maxLength={255}
          placeholder={provider === "odoo" ? "Odoo database or company reference" : "eCash merchant or outlet reference"}
          value={companyId}
          onChange={(event) => setCompanyId(event.target.value)}
          disabled={!connectionId || isSaving}
          className={fieldClass}
        />
      </label>
      <label className="block space-y-2">
        <span className="text-xs font-black uppercase tracking-wide text-slate-500">Synchronization Direction</span>
        <select
          value={direction}
          onChange={(event) => setDirection(event.target.value as SyncDirection)}
          disabled={!connectionId || isSaving}
          className={fieldClass}
        >
          <option value="import">Import to Forza</option>
          <option value="export">Export from Forza</option>
          <option value="bidirectional">Bidirectional</option>
        </select>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={!connectionId || isSaving}
          className="forza-button-hover inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          {isSaving ? "Saving..." : "Save Configuration"}
        </button>
        {saved ? (
          <span role="status" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700">
            <CheckCircle2 size={16} /> Saved
          </span>
        ) : null}
      </div>
      {!connectionId ? (
        <p role="alert" className="text-xs font-bold text-red-700">Provider registration is missing for this brand. Run the Phase 29D setup SQL.</p>
      ) : null}
      <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs font-semibold leading-5 text-amber-900">
        <ShieldAlert size={17} className="mt-0.5 shrink-0" />
        <span>Saving resets the connection to Disconnected and disables sync until credentials and the provider API are verified.</span>
      </div>
    </form>
  );
}
