import {notFound} from "next/navigation";
import Link from "next/link";
import Header from "../../components/site-header";
import Footer from "../../components/site-footer";
import {createPageMetadata} from "../../seo";
import {resources} from "../data";

type Props = {params: Promise<{slug: string}>};
export function generateStaticParams() {
  return resources.map(({slug}) => ({slug}));
}
async function lookup({params}: Props) {
  const {slug} = await params;
  return resources.find(resource => resource.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await lookup(props);
  return createPageMetadata({title:item.seoTitle || item.title, description:item.seoDescription || item.description, path:`/resources/${item.slug}`});
}
export default async function ResourceDetail(props: Props) {
  const item = await lookup(props);
  return <div className="nipsa-site page-shell"><Header currentPath="/resources"/>
    <main className="page-main container"><Link href="/resources">Resources</Link>
      <article className="editorial-section"><p className="page-kicker">{item.category}</p>
        <h1>{item.title}</h1><p style={{whiteSpace:"pre-line"}}>{item.description}</p>
        <a className="button primary" href={item.href}>{item.actionLabel}</a>
      </article>
    </main><Footer currentPath="/resources"/></div>;
}
