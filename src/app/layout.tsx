import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "BenchmarkIQ",
  description: "AI-powered benchmark and GTM strategy reports for startup ideas."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-ink/10 bg-paper/92 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-ink text-paper">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
              BenchmarkIQ
            </Link>
            <nav className="flex items-center gap-2 text-sm font-medium text-moss">
              <Link className="rounded-md px-3 py-2 hover:bg-mint hover:text-ink" href="/">
                Generate
              </Link>
              <Link className="rounded-md px-3 py-2 hover:bg-mint hover:text-ink" href="/history">
                History
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
