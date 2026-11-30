import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublishedPlaybooks } from '@/lib/playbooks-data';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { TwoIntoOneGlyph } from '@/components/ui/SignatureSvg';
import './playbooks.css';

export const revalidate = 300;

export async function generateMetadata() {
  const published = getPublishedPlaybooks();
  if (published.length === 0) {
    return { title: 'Playbooks Not Found · Swapnil Ughade' };
  }
  return {
    title: 'Playbooks · Swapnil Ughade',
    description: 'Operational playbooks from MagicWorks and Swapnil Ughade. Thirteen-week sequences pulled from live practice.',
    alternates: {
      canonical: 'https://swapnilughade.com/playbooks',
    },
  };
}

export default function PlaybooksPage() {
  const published = getPublishedPlaybooks();

  if (published.length === 0) {
    notFound();
  }

  return (
    <div>
      <div className="section writing">
        <div className="container">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Playbooks' }]} />
          <div className="section-head">
            <div className="hero-eyebrow">Operational Playbooks</div>
            <h1 className="section-title">
              Playbooks &amp; <em>Systems</em>
            </h1>
            <p className="section-sub">
              One playbook per quarter, pulling a specific operational discipline out of live practice and compressing it into something another operator can run.
            </p>
          </div>

          <div className="writing-grid">
            {published.map((pb) => (
              <article key={pb.slug} className="article-card">
                <div className="article-eyebrow">{pb.eyebrow}</div>
                <h2 className="article-title">
                  <Link href={`/playbooks/${pb.slug}`}>{pb.title}</Link>
                </h2>
                <p className="article-blurb">{pb.subtitle}. {pb.lead}</p>
                <div className="article-meta">
                  <span>{pb.publishedAt}</span>
                  <span>({pb.version})</span>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <Link href={`/playbooks/${pb.slug}`} className="article-link">
                    Get the playbook →
                  </Link>
                  <Link href={`/writing/${pb.companionArticleSlug}`} className="article-link">
                    Companion essay →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-transition-spacer" aria-hidden="true">
        <div className="footer-transition-spacer-inner">
          <span className="spacer-flank-line" />
          <TwoIntoOneGlyph className="w-7 h-7" />
          <span className="spacer-flank-line" />
        </div>
      </div>
    </div>
  );
}
