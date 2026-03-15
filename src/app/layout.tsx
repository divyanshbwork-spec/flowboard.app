import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "FlowBoard — Agency Project Management",
    template: "%s | FlowBoard",
  },
  description:
    "The project management platform built for agencies. Manage clients, track work, and collaborate in real time.",
  keywords: ["project management", "agency", "kanban", "collaboration", "client portal"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://flowboard.app",
    title: "FlowBoard — Agency Project Management",
    description: "The project management platform built for agencies.",
    siteName: "FlowBoard",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
