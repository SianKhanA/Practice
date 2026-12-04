import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Practice Lab · ML & Data Science",
  description: "A six-month Python practice plan with weekly exercises, a progress journal, and a parallel research guide.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
