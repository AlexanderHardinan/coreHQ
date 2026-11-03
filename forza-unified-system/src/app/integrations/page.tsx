// File name: src/app/integrations/page.tsx

import { redirect } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Building2,
  CircleAlert,
  CircleCheck,
  Clock3,
  FileCheck2,
  Link2Off,
  LockKeyhole,
  PlugZap,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardBrand,
} from "@/components/layout/dashboard-shell";
import {
  canAccessPath,
  getAllowedModules,
  type UserRole,
} from "@/lib/auth/permissions";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { IntegrationConfigurationForm } from "@/components/integrations/integration-configuration-form";

export const dynamic = "force-dynamic";

type IntegrationPageProps = {
  searchParams?: Promise<{ brand?: string }>;
};

type ProviderCode = "odoo" | "ecash";
type FlowDirection = "import" | "export" | "bidirectional";

type IntegrationConnection = {
  id: string;
  brand_id: string;
  provider_code: ProviderCode;
  display_name: string;
  connection_status: string;
  endpoint_url: string | null;
  external_company_id: string | null;
  sync_enabled: boolean;
  sync_direction: string;
  last_successful_sync_at: string | null;
  last_error_at: string | null;
  last_error_message: string | null;
  credentials_configured: boolean;
  created_at: string;
  updated_at: string;
};

type IntegrationSyncRun = {
  id: string;
  connection_id: string;
  sync_type: string;
  sync_direction: string;
  status: string;
  trigger_source: string;
  processed_count: number;
  success_count: number;
  failed_count: number;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
};

type IntegrationFlow = {
  label: string;
  description: string;
  direction: FlowDirection;
};

const odooFlows: IntegrationFlow[] = [
  {
    label: "Supplier Master Data",
    description: "Map approved vendors and supplier identifiers.",
    direction: "import",
  },
  {
    label: "Purchase Orders",
    description: "Connect procurement records to Odoo orders.",
    direction: "bidirectional",
  },
  {
    label: "Product & SKU Mapping",
    description: "Match Odoo products with Forza inventory SKUs.",
    direction: "bidirectional",
  },
  {
    label: "Inventory Reconciliation",
    description: "Compare external stock with the Forza movement ledger.",
    direction: "bidirectional",
  },
  {
    label: "Financial Reporting",
    description: "Prepare validated financial records for accounting.",
    direction: "export",
  },
];

const ecashFlows: IntegrationFlow[] = [
  {
    label: "POS Sales Transactions",
    description: "Import external transactions by outlet and date.",
    direction: "import",
  },
  {
    label: "Sold Dish Quantities",
    description: "Map POS menu items to Recipe Maker recipes.",
    direction: "import",
  },
  {
    label: "Recipe Ingredient Consumption",
    description: "Deduct validated sold quantities from inventory.",
    direction: "import",
  },
  {
    label: "Discounts & Payments",
    description: "Reconcile POS financial amounts with sales records.",
    direction: "import",
  },
  {
    label: "Transaction Reconciliation",
    description: "Detect duplicate, missing, and reversed transactions.",
    direction: "bidirectional",
  },
];

function getBrandCode(value?: string) {
  const code = String(value || "FORZA").trim().toUpperCase();
  return code === "FUSION" ? "FUSION" : "FORZA";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Never";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unavailable";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Skopje",
  }).format(date);
}

function formatStatus(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function statusStyle(status: string) {
  switch (status) {
    case "connected":
    case "completed":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "error":
    case "failed":
      return "border-red-200 bg-red-50 text-red-800";
    case "configured":
    case "running":
    case "partial":
      return "border-amber-200 bg-amber-50 text-amber-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-black ${statusStyle(status)}`}
    >
      {status === "connected" || status === "completed" ? (
        <CircleCheck size={14} />
      ) : status === "error" || status === "failed" ? (
        <CircleAlert size={14} />
      ) : (
        <Link2Off size={14} />
      )}
      {formatStatus(status)}
    </span>
  );
}

function DirectionIcon({
  direction,
}: {
  direction: FlowDirection;
}) {
  if (direction === "import") {
    return <ArrowDownToLine size={15} />;
  }
  if (direction === "export") {
    return <ArrowUpFromLine size={15} />;
  }
  return <ArrowLeftRight size={15} />;
}

function FlowList({ flows }: { flows: IntegrationFlow[] }) {
  return (
    <div className="space-y-2">
      {flows.map((flow) => (
        <div
          key={flow.label}
          className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <DirectionIcon direction={flow.direction} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-slate-950">
              {flow.label}
            </p>
            <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
              {flow.description}
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase text-slate-500">
            {flow.direction}
          </span>
        </div>
      ))}
    </div>
  );
}

function ConnectionRow({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm font-bold text-slate-500">
        {title}
      </span>
      <span className="text-right text-sm font-black text-slate-800">
        {value}
      </span>
    </div>
  );
}

function ProviderPanel({
  provider,
  connection,
  runs,
}: {
  provider: ProviderCode;
  connection: IntegrationConnection | null;
  runs: IntegrationSyncRun[];
}) {
  const isOdoo = provider === "odoo";
  const name = isOdoo ? "Odoo" : "eCash";
  const flows = isOdoo ? odooFlows : ecashFlows;
  const status = connection?.connection_status || "disconnected";
  const latestRun = runs[0] || null;

  return (
    <section className="glass-panel overflow-hidden rounded-[2rem]">
      <div
        className={`border-b border-slate-200 p-6 md:p-7 ${
          isOdoo
            ? "bg-gradient-to-br from-purple-50 via-white to-white"
            : "bg-gradient-to-br from-blue-50 via-white to-white"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`flex h-20 w-40 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm ${isOdoo ? "shadow-purple-100/70" : "shadow-blue-100/70"}`}>
              {/* Use only original provider-supplied logos at the paths below. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={isOdoo ? "/images/integrations/odoo-logo.svg" : "/images/integrations/ecash-logo.svg"}
                alt={isOdoo ? "Odoo logo" : "eCash POS logo"}
                className="max-h-14 w-full object-contain"
                loading="lazy"
              />
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                {isOdoo
                  ? "Enterprise Resource Planning"
                  : "Point of Sale"}
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-950">
                {name}
              </h2>
              <p className="mt-2 max-w-lg text-sm font-semibold leading-6 text-slate-600">
                {isOdoo
                  ? "Purchasing, supplier records, products, inventory and financial integration."
                  : "POS transactions, sold recipes, inventory deduction and sales reconciliation."}
              </p>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>
      </div>

      <div className="space-y-6 p-6 md:p-7">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Settings2 size={18} className="text-slate-500" />
            <h3 className="text-lg font-black text-slate-950">
              Connection Overview
            </h3>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-4">
            <ConnectionRow
              title="Database Registration"
              value={connection ? "Registered" : "Not Registered"}
            />
            <ConnectionRow
              title="Connection Status"
              value={formatStatus(status)}
            />
            <ConnectionRow
              title="Credentials"
              value={
                connection?.credentials_configured
                  ? "Marked Configured"
                  : "Not Configured"
              }
            />
            <ConnectionRow
              title="Synchronization"
              value={
                connection?.sync_enabled
                  ? "Enabled in Database"
                  : "Disabled"
              }
            />
            <ConnectionRow
              title="Direction"
              value={formatStatus(connection?.sync_direction || "import")}
            />
            <ConnectionRow
              title="Last Successful Sync"
              value={formatDate(connection?.last_successful_sync_at)}
            />
            <ConnectionRow
              title="Last Sync Attempt"
              value={formatDate(latestRun?.created_at)}
            />
          </div>
        </div>

        {connection?.last_error_message ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex gap-3">
              <CircleAlert
                size={19}
                className="mt-0.5 shrink-0 text-red-700"
              />
              <div className="min-w-0">
                <p className="text-sm font-black text-red-950">
                  Last Connection Error
                </p>
                <p className="mt-1 break-words text-xs font-semibold leading-5 text-red-900">
                  {connection.last_error_message}
                </p>
                <p className="mt-2 text-xs text-red-700">
                  {formatDate(connection.last_error_at)}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <IntegrationConfigurationForm
          connectionId={connection?.id || null}
          provider={provider}
          initialEndpointUrl={connection?.endpoint_url || null}
          initialCompanyId={connection?.external_company_id || null}
          initialDirection={connection?.sync_direction || (isOdoo ? "bidirectional" : "import")}
        />

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Workflow size={18} className="text-slate-500" />
            <h3 className="text-lg font-black text-slate-950">
              Planned Data Flows
            </h3>
          </div>
          <FlowList flows={flows} />
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Activity size={18} className="text-slate-500" />
            <h3 className="text-lg font-black text-slate-950">
              Recent Sync Activity
            </h3>
          </div>

          <div className="space-y-2">
            {runs.slice(0, 5).map((run) => (
              <div
                key={run.id}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-black text-slate-950">
                    {formatStatus(run.sync_type)}
                  </p>
                  <StatusBadge status={run.status} />
                </div>

                <p className="mt-2 text-xs font-bold text-slate-500">
                  {formatDate(run.created_at)}
                  {" · "}
                  {formatStatus(run.trigger_source)}
                </p>

                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Processed: {run.processed_count}
                  {" · "}
                  Successful: {run.success_count}
                  {" · "}
                  Failed: {run.failed_count}
                </p>

                {run.error_message ? (
                  <p className="mt-2 break-words text-xs font-bold text-red-700">
                    {run.error_message}
                  </p>
                ) : null}
              </div>
            ))}

            {runs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 text-sm font-semibold text-slate-500">
                No synchronization history recorded.
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <CircleAlert
              size={19}
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <div>
              <p className="text-sm font-black text-amber-950">
                API implementation required
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-amber-900">
                Database records show configuration state only.
                An authenticated backend connector and verified
                provider API are required before live data transfer.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-black text-slate-400">
          <RefreshCw size={17} />
          Live Synchronization · Not Available Until API Verification
        </div>
      </div>
    </section>
  );
}

function ReadinessItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4">
      <FileCheck2
        size={20}
        className="mt-0.5 shrink-0 text-slate-500"
      />
      <div>
        <h3 className="text-sm font-black text-slate-950">
          {title}
        </h3>
        <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

export default async function IntegrationsPage({
  searchParams,
}: IntegrationPageProps) {
  const params = await searchParams;
  const requestedBrandCode = getBrandCode(params?.brand);

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/sign-in");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.is_active === false) {
    redirect("/sign-in");
  }

  const role = profile.role as UserRole;

  if (!canAccessPath(role, "/integrations")) {
    redirect("/dashboard");
  }

  const modules = getAllowedModules(role);

  const { data: brandsData } = await supabase
    .from("brands")
    .select("id, name, code, description, icon")
    .eq("is_active", true)
    .order("name", { ascending: true });

  const brands = ((brandsData || []) as DashboardBrand[]).sort(
    (a, b) => {
      const order = ["FORZA", "FUSION"];
      const ai = order.indexOf(a.code);
      const bi = order.indexOf(b.code);

      if (ai === -1 && bi === -1) {
        return a.name.localeCompare(b.name);
      }
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    },
  );

  const selectedBrand =
    brands.find((brand) => brand.code === requestedBrandCode) ||
    brands.find((brand) => brand.code === "FORZA") ||
    brands[0] ||
    null;

  const selectedBrandId = selectedBrand?.id || "";

  const {
    data: connectionsData,
    error: connectionsError,
  } = selectedBrandId
    ? await supabase
        .from("integration_connections")
        .select(
          "id, brand_id, provider_code, display_name, connection_status, endpoint_url, external_company_id, sync_enabled, sync_direction, last_successful_sync_at, last_error_at, last_error_message, credentials_configured, created_at, updated_at",
        )
        .eq("brand_id", selectedBrandId)
        .in("provider_code", ["odoo", "ecash"])
    : { data: [], error: null };

  const connections =
    (connectionsData || []) as IntegrationConnection[];

  const connectionIds = connections.map((item) => item.id);

  const {
    data: syncRunsData,
    error: syncRunsError,
  } = connectionIds.length
    ? await supabase
        .from("integration_sync_runs")
        .select(
          "id, connection_id, sync_type, sync_direction, status, trigger_source, processed_count, success_count, failed_count, error_message, started_at, completed_at, created_at",
        )
        .in("connection_id", connectionIds)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [], error: null };

  const syncRuns = (syncRunsData || []) as IntegrationSyncRun[];

  const odooConnection =
    connections.find((entry) => entry.provider_code === "odoo") ||
    null;

  const ecashConnection =
    connections.find((entry) => entry.provider_code === "ecash") ||
    null;

  const odooRuns = odooConnection
    ? syncRuns.filter(
        (run) => run.connection_id === odooConnection.id,
      )
    : [];

  const ecashRuns = ecashConnection
    ? syncRuns.filter(
        (run) => run.connection_id === ecashConnection.id,
      )
    : [];

  const connectedCount = connections.filter(
    (entry) => entry.connection_status === "connected",
  ).length;

  const enabledCount = connections.filter(
    (entry) => entry.sync_enabled,
  ).length;

  const loadError =
    connectionsError?.message || syncRunsError?.message || null;

  return (
    <DashboardShell
      fullName={profile.full_name || user.email || "Forza User"}
      avatarUrl={profile.avatar_url || null}
      role={role}
      modules={modules}
      brands={brands}
      selectedBrand={selectedBrand}
    >
      <div className="space-y-6">
        <section className="glass-panel relative overflow-hidden rounded-[2.35rem] p-6 md:p-8">
          <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full bg-purple-100/70 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 px-4 py-2 text-sm font-black text-slate-700 shadow-sm">
              <PlugZap size={17} />
              Integration Management
            </div>

            <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-400">
              Forza Unified System · External Services
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
              Integrations
            </h1>

            <p className="mt-4 max-w-3xl text-sm font-semibold leading-7 text-slate-600">
              Monitor Odoo ERP and eCash POS configuration,
              connection status, synchronization history, and
              readiness for controlled data exchange.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-black text-white">
                <ShieldCheck size={15} />
                Super Admin Only
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600">
                <Building2 size={15} />
                {selectedBrand?.name || "No Active Brand"}
              </span>
            </div>
          </div>
        </section>

        {loadError ? (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-start gap-3">
              <CircleAlert
                size={20}
                className="mt-0.5 shrink-0 text-red-700"
              />
              <div>
                <p className="text-sm font-black text-red-950">
                  Unable to load integration records
                </p>
                <p className="mt-1 text-sm font-semibold text-red-800">
                  {loadError}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <PlugZap size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Registered Providers
            </p>
            <p className="mt-2 text-3xl font-black text-slate-950">
              {connections.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Selected brand
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Activity size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Recorded Connected Status
            </p>
            <p className="mt-2 text-3xl font-black text-slate-950">
              {connectedCount}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Database status, not a live API health check
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Clock3 size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Sync Configurations Enabled
            </p>
            <p className="mt-2 text-3xl font-black text-slate-950">
              {enabledCount}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Does not indicate a running sync worker
            </p>
          </div>
        </section>

        <section className="grid items-start gap-6 xl:grid-cols-2">
          <ProviderPanel
            provider="odoo"
            connection={odooConnection}
            runs={odooRuns}
          />

          <ProviderPanel
            provider="ecash"
            connection={ecashConnection}
            runs={ecashRuns}
          />
        </section>

        <section className="glass-panel rounded-[2.35rem] p-6 md:p-8">
          <div className="mb-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-black uppercase tracking-wide text-slate-600">
              <LockKeyhole size={15} />
              Integration Safeguards
            </div>

            <h2 className="text-2xl font-black text-slate-950">
              Controlled Integration Architecture
            </h2>

            <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-600">
              These safeguards must be implemented and verified
              before external transactions can change operational
              or financial balances.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <ReadinessItem
              title="Secure Authentication"
              description="Keep API secrets server-side and restrict credential management to authorized administrators."
            />

            <ReadinessItem
              title="Product and Recipe Mapping"
              description="Validate provider identifiers against the correct Forza brand, outlet, product, and recipe."
            />

            <ReadinessItem
              title="Duplicate Prevention"
              description="Use unique external event identifiers to prevent repeated sales and stock consumption."
            />

            <ReadinessItem
              title="Outlet-Level Control"
              description="Reconcile each transaction against its actual originating brand and outlet."
            />

            <ReadinessItem
              title="Atomic Inventory Posting"
              description="Post recipe sales, ingredient movements, and revenue together using a database transaction."
            />

            <ReadinessItem
              title="Reconciliation and Audit Trail"
              description="Maintain traceable synchronization records, failures, corrections, and reversals."
            />
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white/80 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={21}
              className="mt-0.5 shrink-0 text-slate-700"
            />

            <div>
              <h3 className="text-sm font-black text-slate-950">
                Integration Database Monitoring
              </h3>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">
                Provider information and synchronization history
                are now loaded from Supabase. The page remains
                read-only. API connection testing, credential
                management, scheduled imports, and external data
                posting are not active yet.
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
