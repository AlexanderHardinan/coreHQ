import type { ReactNode } from "react";
import { workspaceStyle } from "../src/components/workspace-style";

export const metadata = {
  title: "CoreHQ – Outreach",
  description: "Internal Multi-Brand Outreach CRM",

  manifest: "/manifest.webmanifest",

  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },

};

export const viewport = {
  themeColor: "#101824",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><style>{workspaceStyle}</style></head>
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, Arial, sans-serif",
          background: "#0b101a",
        }}
      >
        {children}
      </body>
    </html>
  );
}