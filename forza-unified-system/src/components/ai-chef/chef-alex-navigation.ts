// File name: src/components/ai-chef/chef-alex-navigation.ts
// A deliberately constrained natural-language navigation resolver.
// Only application routes listed here can be opened; user text is never used as a URL.

export type ChefAlexNavigation = {
  path: string;
  label: string;
  brand: "FORZA" | "FUSION";
};

type Destination = { path: string; label: string; phrases: string[] };

const destinations: Destination[] = [
  { path: "/sales-performance", label: "Sales Performance", phrases: ["sales performance", "sales figures", "sales page", "sales dashboard", "sales records", "sales"] },
  { path: "/main-panel", label: "Main Panel", phrases: ["main panel", "command radar", "command center", "executive radar"] },
  { path: "/dashboard", label: "Dashboard", phrases: ["dashboard", "home page", "overview page"] },
  { path: "/inventory", label: "Inventory", phrases: ["inventory", "stock management", "stock page", "stock ledger"] },
  { path: "/kitchen-ops", label: "Kitchen Ops", phrases: ["kitchen operations", "kitchen ops", "kitchen page", "kitchen"] },
  { path: "/bar-ops", label: "Bar Ops", phrases: ["bar operations", "bar ops", "bar page", "bar"] },
  { path: "/recipe-maker", label: "Recipe Maker", phrases: ["recipe maker", "recipes page", "recipe management", "recipe page", "recipes"] },
  { path: "/payroll-budget", label: "Payroll Budget", phrases: ["payroll budget", "labor budget", "labour budget", "payroll"] },
  { path: "/operational-budget", label: "Operational Budget", phrases: ["operational budget", "operating budget", "expense budget"] },
  { path: "/reports", label: "Reports", phrases: ["reports page", "reporting page", "reports", "report center", "report"] },
  { path: "/integrations", label: "Integrations", phrases: ["integrations", "odoo integration", "ecash integration", "integration page", "odoo", "ecash"] },
  { path: "/brand-management", label: "Brand Management", phrases: ["brand management", "brands page", "outlet management", "branch management"] },
  { path: "/users", label: "Users", phrases: ["user management", "users page", "user accounts", "users"] },
  { path: "/settings", label: "Settings", phrases: ["settings", "system settings", "preferences page"] },
  { path: "/profile", label: "Profile", phrases: ["my profile", "profile page", "account profile", "profile"] },
];

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
}

function containsPhrase(input: string, phrase: string): boolean {
  return (` ${input} `).includes(` ${phrase} `);
}

const navigationRequests = [
  "bring me to", "take me to", "go to", "goto", "navigate to", "open", "switch to",
  "bring up", "load", "visit", "move to", "redirect me to", "show me the page",
  "show the page", "show me the", "display the page", "jump to", "head to",
];

/**
 * Resolves explicit page-navigation requests only. Analysis questions such as
 * 'analyze sales performance' intentionally return null and reach the AI backend.
 */
export function resolveChefAlexNavigation(
  message: string,
  currentBrand: string,
): ChefAlexNavigation | null {
  const input = normalize(message);
  if (!navigationRequests.some((command) => containsPhrase(input, command))) return null;

  const matches = destinations
    .flatMap((destination) => destination.phrases.map((phrase) => ({ destination, phrase })))
    .filter(({ phrase }) => containsPhrase(input, phrase))
    .sort((a, b) => b.phrase.length - a.phrase.length);

  if (!matches.length) return null;
  const destination = matches[0].destination;
  const brand: "FORZA" | "FUSION" = containsPhrase(input, "fusion")
    ? "FUSION"
    : containsPhrase(input, "forza")
      ? "FORZA"
      : currentBrand.toUpperCase() === "FUSION"
        ? "FUSION"
        : "FORZA";

  return { path: destination.path, label: destination.label, brand };
}

export function chefAlexNavigationUrl(destination: ChefAlexNavigation): string {
  return `${destination.path}?brand=${destination.brand}`;
}
