import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLOSSK Wrapped 2026",
  description: "Your year with FLOSSK, counted.",
  icons: { icon: "/crow.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
