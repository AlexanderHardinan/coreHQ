// File name: src/components/ai-chef/chef-alex-knowledge.ts

import type { UserRole } from "@/lib/auth/permissions";

// Managerial prompts only. No canned answers or fake data are kept client-side.
export type ChefAlexAnswerContext = {
  pathname: string;
  role?: UserRole;
};

export const chefAlexKnowledge: never[] = [];

const managerQuestions = [
  "Give me the current executive operational report.",
  "Identify critical issues and corrective actions.",
  "Compare Forza and Fusion operational risks.",
  "Investigate stock discrepancies and unusual consumption.",
  "Analyze net revenue and recipe sales.",
  "What requires management attention right now?",
];

export function getChefAlexQuickQuestions(pathname: string): string[] {
  if (pathname.startsWith("/inventory") || pathname.startsWith("/kitchen-ops") || pathname.startsWith("/bar-ops")) {
    return [
      "What stock items are critical today?",
      "Show negative balances and discrepancies.",
      "Which products are expired or near expiry?",
      "Investigate waste and shrinkage records.",
    ];
  }
  if (pathname.startsWith("/sales-performance") || pathname.startsWith("/recipe-maker")) {
    return [
      "Analyze revenue and sold recipe performance.",
      "Which recipes have the highest recorded sales?",
      "Compare sold quantities with ingredient movements.",
      "Show sales and inventory reconciliation concerns.",
    ];
  }
  return managerQuestions;
}

export function getChefAlexPageContext(pathname: string): string {
  if (pathname.startsWith("/main-panel")) return "Executive operational monitoring · Forza and Fusion";
  if (pathname.startsWith("/dashboard")) return "Executive dashboard · performance and risk";
  if (pathname.startsWith("/inventory")) return "Inventory · stock and discrepancies";
  if (pathname.startsWith("/kitchen-ops")) return "Kitchen operations · consumption and stock";
  if (pathname.startsWith("/bar-ops")) return "Bar operations · consumption and stock";
  if (pathname.startsWith("/recipe-maker")) return "Recipe costing · ingredients and yield";
  if (pathname.startsWith("/sales-performance")) return "Sales performance · revenue and sold dishes";
  if (pathname.startsWith("/reports")) return "Executive reports and audit";
  return "Cross-module operational intelligence";
}

export function getChefAlexRoleContext(role?: UserRole): string {
  return role ? `Signed-in application role: ${role}` : "Application role is verified by the server";
}

// Backward compatibility only; deliberately no scripted answer generation.
export function buildChefAlexAnswer(_question: string, _context: ChefAlexAnswerContext): string {
  return "Live Chef Alex Manager data is available only through the authenticated /api/chef-alex endpoint. No scripted answer was generated.";
}
