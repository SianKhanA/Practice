import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Practice Lab · ML & Data Science",
  description: "A six-month daily planner for hands-on Python practice, machine learning, and academic research.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
