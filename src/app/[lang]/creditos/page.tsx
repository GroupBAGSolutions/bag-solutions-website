import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTitle } from "@/components/PageTitle";
import { BACKGROUNDS, UNSPLASH_UTM } from "@/content/backgrounds";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(lang as Locale);
  return pageMetadata({ lang: lang as Locale, key: "credits", title: t.credits.metaTitle, noindex: true });
}

/** Atribución de las fotos de fondo (Unsplash), como exigen sus pautas de API. */
export default async function CreditsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) return null;
  const t = getDict(lang);
  const c = t.credits;
  const photos = Object.values(BACKGROUNDS).sort((a, b) => a.author.localeCompare(b.author, lang));
  return (
    <>
      <Breadcrumbs
        label={t.a11y.breadcrumb}
        items={[
          { name: t.nav.home, path: href(lang, "home") },
          { name: c.title, path: href(lang, "credits") },
        ]}
      />
      <section className="page-hero">
        <div className="wrap article">
          <PageTitle>{c.title}</PageTitle>
          <ul className="credits">
            {photos.map((p) => (
              <li key={p.id}>
                {c.by}{" "}
                <a href={`${p.profile}?${UNSPLASH_UTM}`} target="_blank" rel="noopener noreferrer">{p.author}</a>{" "}
                {c.on}{" "}
                <a href={`https://unsplash.com/?${UNSPLASH_UTM}`} target="_blank" rel="noopener noreferrer">Unsplash</a>
                <a className="credits-view" href={`${p.page}?${UNSPLASH_UTM}`} target="_blank" rel="noopener noreferrer">{c.view}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
