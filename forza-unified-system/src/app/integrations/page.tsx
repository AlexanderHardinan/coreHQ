
 // File name: src/app/integrations/page.tsx

import { redirect } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BadgeCheck,
  Building2,
  CircleAlert,
  Clock3,
  Database,
  ExternalLink,
  FileCheck2,
  KeyRound,
  Link2Off,
  LockKeyhole,
  PlugZap,
  ReceiptText,
  RefreshCw,
  Settings2,
  ShieldCheck,
  ShoppingCart,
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

export const dynamic = "force-dynamic";

type IntegrationPageProps = {
  searchParams?: Promise<{ brand?: string }>;
};

type FlowDirection = "import" | "export" | "bidirectional";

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
    description: "Link procurement records to external purchase orders.",
    direction: "bidirectional",
  },
  {
    label: "Product & SKU Mapping",
    description: "Match Odoo products with Forza inventory products.",
    direction: "bidirectional",
  },
  {
    label: "Inventory Reconciliation",
    description: "Compare external stock with the Forza movement ledger.",
    direction: "bidirectional",
  },
  {
    label: "Financial Reporting",
    description: "Prepare validated operational figures for accounting.",
    direction: "export",
  },
];

const ecashFlows: IntegrationFlow[] = [
  {
    label: "POS Sales Transactions",
    description: "Import sales by transaction, date, and outlet.",
    direction: "import",
  },
  {
    label: "Sold Dish Quantities",
    description: "Map POS menu items to active Recipe Maker recipes.",
    direction: "import",
  },
  {
    label: "Recipe Ingredient Consumption",
    description: "Apply validated recipe consumption to inventory.",
    direction: "import",
  },
  {
    label: "Discounts & Payments",
    description: "Reconcile financial fields with reported sales.",
    direction: "import",
  },
  {
    label: "Transaction Reconciliation",
    description: "Detect missing, duplicated, or reversed transactions.",
    direction: "bidirectional",
  },
];

function getBrandCode(value?: string) {
  const code = String(value || "FORZA").trim().toUpperCase();
  return code === "FUSION" ? "FUSION" : "FORZA";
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

          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-slate-500">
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
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-b-0">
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
  name,
  type,
  description,
  flows,
  accent,
}: {
  name: string;
  type: string;
  description: string;
  flows: IntegrationFlow[];
  accent: "purple" | "blue";
}) {
  const isOdoo = accent === "purple";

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
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
                isOdoo
                  ? "bg-purple-100 text-purple-800"
                  : "bg-blue-100 text-blue-800"
              }`}
            >
              {isOdoo ? (
                <Database size={27} />
              ) : (
                <ReceiptText size={27} />
              )}
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                {type}
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-950">
                {name}
              </h2>
              <p className="mt-2 max-w-lg text-sm font-semibold leading-6 text-slate-600">
                {description}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-600 shadow-sm">
            <Link2Off size={15} />
            Not Connected
          </div>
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
              title="Connection Status"
              value="Not Configured"
            />
            <ConnectionRow
              title="Authentication"
              value="Pending API Setup"
            />
            <ConnectionRow
              title="Last Successful Sync"
              value="Never"
            />
            <ConnectionRow
              title="Automatic Sync"
              value="Not Enabled"
            />
            <ConnectionRow
              title="Data Mapping"
              value="Not Configured"
            />
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Workflow size={18} className="text-slate-500" />
            <h3 className="text-lg font-black text-slate-950">
              Planned Data Flows
            </h3>
          </div>

          <FlowList flows={flows} />
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <CircleAlert
              size={19}
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <div>
              <p className="text-sm font-black text-amber-950">
                Connection setup required
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-amber-900">
                API authentication, external system access,
                identifier mapping, and sync validation must be
                completed before live transfers are enabled.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-black text-slate-400">
            <KeyRound size={17} />
            Configure Connection
            <span className="text-[10px] uppercase">
              · Pending
            </span>
          </div>

          <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-black text-slate-400">
            <RefreshCw size={17} />
            Synchronize
            <span className="text-[10px] uppercase">
              · Disabled
            </span>
          </div>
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
    brands.find(
      (brand) => brand.code === requestedBrandCode,
    ) ||
    brands.find((brand) => brand.code === "FORZA") ||
    brands[0] ||
    null;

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
              A central workspace for connecting external ERP
              and POS systems with Forza operational records,
              inventory, recipes, revenue, and procurement.
              Connections remain inactive until their
              authentication and synchronization logic is verified.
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

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <PlugZap size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Integration Providers
            </p>
            <p className="mt-2 text-3xl font-black text-slate-950">
              2
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              Odoo ERP · eCash POS
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Activity size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Active Connections
            </p>
            <p className="mt-2 text-3xl font-black text-slate-950">
              0
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              No live connections configured
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Clock3 size={22} />
            </div>
            <p className="text-sm font-bold text-slate-500">
              Sync Status
            </p>
            <p className="mt-2 text-xl font-black text-slate-950">
              Awaiting Setup
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              No synchronization jobs enabled
            </p>
          </div>
        </section>

        <section className="grid items-start gap-6 xl:grid-cols-2">
          <ProviderPanel
            name="Odoo"
            type="Enterprise Resource Planning"
            description="A planned connection between Forza operational data and Odoo purchasing, suppliers, product records, inventory, and financial processes."
            flows={odooFlows}
            accent="purple"
          />

          <ProviderPanel
            name="eCash"
            type="Point of Sale"
            description="A planned POS connection to import actual sold quantities, synchronize recipes, deduct ingredient consumption, and reconcile reported revenue."
            flows={ecashFlows}
            accent="blue"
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
              Live connectors must meet these requirements
              before external records can modify operational
              or financial balances.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <ReadinessItem
              title="Secure Authentication"
              description="API secrets must stay server-side, never inside browser source code or public environment variables."
            />

            <ReadinessItem
              title="Product and Recipe Mapping"
              description="External SKUs and menu identifiers must be mapped to verified Forza products and recipes."
            />

            <ReadinessItem
              title="Duplicate Prevention"
              description="External transaction IDs must be checked before posting revenue or inventory consumption."
            />

            <ReadinessItem
              title="Outlet-Level Control"
              description="Every external transaction must resolve to its correct brand and outlet."
            />

            <ReadinessItem
              title="Atomic Inventory Posting"
              description="A confirmed sale and its ingredient movements must succeed or fail together."
            />

            <ReadinessItem
              title="Reconciliation and Audit Trail"
              description="Imports, exports, reversals, failures, and corrections must remain traceable."
            />
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white/80 p-5">
          <div className="flex items-start gap-3">
            <BadgeCheck
              size={21}
              className="mt-0.5 shrink-0 text-slate-700"
            />

            <div>
              <h3 className="text-sm font-black text-slate-950">
                Integration Panel Foundation
              </h3>

              <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">
                This page prepares Odoo and eCash integration
                management. Connection testing, credential
                storage, mappings, sync execution, and logs
                will require separate backend implementation.
                No external transactions are being imported
                or exported at this stage.
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
