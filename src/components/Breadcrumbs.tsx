import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbLd } from "@/lib/seo";

/**
 * Migas de pan + BreadcrumbList en JSON-LD. El último elemento es la página actual.
 * Barra fina pegada bajo el nav (sticky): debe ir como hijo directo de <main> para quedar fija
 * durante todo el scroll. Toma el fondo del nav solo cuando este pasa a estado "scrolled".
 */
export function Breadcrumbs({ items, label }: { items: { name: string; path: string }[]; label: string }) {
  return (
    <nav className="crumbs-bar" aria-label={label}>
      <ol className="wrap crumbs">
        {items.map((it, i) =>
          i < items.length - 1 ? (
            <li key={it.path}><Link href={it.path}>{it.name}</Link></li>
          ) : (
            <li key={it.path} aria-current="page">{it.name}</li>
          ),
        )}
      </ol>
      <JsonLd data={breadcrumbLd(items)} />
    </nav>
  );
}
