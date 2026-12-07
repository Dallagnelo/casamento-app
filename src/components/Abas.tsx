"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ABAS = [
  { href: "/", l: "Início", d: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  { href: "/tarefas", l: "Tarefas", d: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" },
  { href: "/orcamento", l: "Orçamento", d: "M3 7h18v12H3zM3 11h18M16 15h2" },
  { href: "/convidados", l: "Convidados", d: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8" },
  { href: "/mais", l: "Mais", d: "M4 7h16M4 12h16M4 17h10" },
];

export function Abas() {
  const rota = usePathname();
  return (
    <nav className="abas" aria-label="Navegação principal">
      {ABAS.map((a) => {
        const ativa = a.href === "/" ? rota === "/" : rota.startsWith(a.href);
        return (
          <Link key={a.href} href={a.href} aria-current={ativa ? "page" : undefined}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={a.d} />
            </svg>
            {a.l}
          </Link>
        );
      })}
    </nav>
  );
}
