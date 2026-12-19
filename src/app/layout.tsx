import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Code2, Layers, LayoutDashboard, RotateCcw } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aprenda Fácil — Engenharia de Software",
  description: "Plataforma local-first para estudo prático de TDD, SOLID, Clean Architecture e DDD.",
};

const navItems = [
  { href: "/", label: "Início", icon: LayoutDashboard },
  { href: "/tracks", label: "Trilhas", icon: BookOpen },
  { href: "/katas", label: "Katas (TDD/SOLID)", icon: Code2 },
  { href: "/review", label: "Revisão Espaçada", icon: RotateCcw },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <div className="flex min-h-screen">
          <aside className="w-64 shrink-0 border-r border-slate-800/80 bg-[#0f131b] p-5 flex flex-col">
            <Link href="/" className="flex items-center gap-2.5 mb-8">
              <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <div className="font-semibold text-sm text-slate-100 leading-tight">
                  Aprenda Fácil
                </div>
                <div className="text-[11px] text-slate-400">
                  TDD & SOLID Lab
                </div>
              </div>
            </Link>

            <nav className="space-y-1 flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">
              <div className="font-medium text-slate-200 mb-1">Modo local-first</div>
              Conteúdo versionado em <code className="text-emerald-400">content/</code> e progresso salvo em SQLite.
            </div>
          </aside>

          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className="max-w-6xl mx-auto p-8">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
