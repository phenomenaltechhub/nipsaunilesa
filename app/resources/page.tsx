import {resources} from "./data";
import EditorialBody from "../components/editorial-body";
import type { Metadata } from "next";
import Link from "next/link";
import Header from "../components/site-header";
import Footer from "../components/site-footer";
import { BreadcrumbStructuredData } from "../components/seo-json-ld";
import { createPageMetadata } from "../seo";

export const metadata: Metadata = createPageMetadata({
  title: "Resources",
  description: "Academic resources and student support materials for Pharmacology students in the Department of Pharmacology.",
  path: "/resources",
});

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function ResourcesPage() {
  return (
    <div className="nipsa-site page-shell">
      <BreadcrumbStructuredData items={[{ name: "Home", path: "/" }, { name: "Resources", path: "/resources" }]} />
      <Header currentPath="/resources" />

      <main className="page-main container">
<EditorialBody path="/resources">

        <section className="resource-intro page-hero" aria-labelledby="resources-page-title">
          <div className="page-hero-grid resource-intro-grid">
            <div>
              <p className="page-kicker">Academic resources</p>
              <h1 id="resources-page-title" className="page-title">
                Pharmacology student <em>resources</em>
              </h1>
              <p className="page-subtitle">
                Browse study guidance, departmental orientation materials, and academic resources for Pharmacology students at the University of Ilesa.
              </p>
              <div className="page-cta-row">
                <Link className="button primary" href="/portal">
                  Student portal <Arrow />
                </Link>
                <Link className="button secondary" href="/community">
                  Community support <Arrow />
                </Link>
              </div>
            </div>
            <aside className="page-hero-aside">
              <span className="mini-label">Resource scope</span>
              <strong className="big-stat">Public</strong>
              <p>
                Shared student-facing materials and department guidance for academic support and orientation.
              </p>
              <p>
                For campus wayfinding information, see the <Link href="/campus-navigator">Campus Navigator preview</Link>.
              </p>
            </aside>
          </div>
        </section>

        <section className="resource-collection" aria-labelledby="resource-library-title">
          <div className="resource-library-header">
            <p className="eyebrow">Resource library</p>
            <h2 id="resource-library-title">Academic support and student guides</h2>
          </div>

          <div className="resource-grid" role="list" aria-label="Academic resources">
            {resources.map(({ slug, category, title, description, href, actionLabel, audience, format, type }) => {
              const isDriveCollection = title === "NIPSA UNILESA Resource Drive";
              const actionClassName = isDriveCollection ? "resource-action resource-drive-action" : "resource-action";
              const cardClassName = isDriveCollection ? "resource-card resource-drive-card" : "resource-card";

              return (
                <article className={cardClassName} key={title} role="listitem" id={isDriveCollection ? "resource-drive" : undefined}>
                  <header className="resource-card-header">
                    <span className="resource-type">{type}</span>
                    <span className="resource-category">{category}</span>
                  </header>

                  <div className="resource-card-body">
                    <h3><Link href={`/resources/${slug}`}>{title}</Link></h3>
                    <p>{description}</p>
                  </div>

                  <div className="resource-card-meta" aria-label={`${title} metadata`}>
                    {audience ? <span>{audience}</span> : null}
                    {format ? <span>{format}</span> : null}
                  </div>

                  {href.startsWith("/resources/") ? (
                    <a className={actionClassName} href={href} download aria-label={actionLabel}>
                      {actionLabel}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : href.startsWith("http") ? (
                    <a className={actionClassName} href={href} target="_blank" rel="noopener noreferrer" aria-label={actionLabel}>
                      {actionLabel}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <Link className={actionClassName} href={href} aria-label={actionLabel}>
                      {actionLabel}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>

</EditorialBody>
</main>

      <Footer currentPath="/resources" />
    </div>
  );
}
