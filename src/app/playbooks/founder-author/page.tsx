import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPlaybookBySlug, isPlaybookPublished } from '@/lib/playbooks-data';
import { PlaybookDownloadForm } from '@/components/playbooks/PlaybookDownloadForm';
import { TwoIntoOneGlyph } from '@/components/ui/SignatureSvg';
import '../playbooks.css';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateMetadata() {
  const playbook = getPlaybookBySlug('founder-author');

  if (!playbook || !isPlaybookPublished(playbook)) {
    return { title: 'Playbook Not Found · Swapnil Ughade' };
  }

  return {
    title: playbook.metaTitle,
    description: playbook.metaDescription,
    alternates: {
      canonical: playbook.canonicalUrl,
    },
    openGraph: {
      title: playbook.title,
      description: playbook.subtitle + '. Free download for operators who have a book in them.',
      url: playbook.canonicalUrl,
      type: 'website',
      images: [
        {
          url: 'https://swapnilughade.com/og-image.png',
          width: 1200,
          height: 630,
          alt: playbook.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: playbook.title,
      description: playbook.subtitle + '. Free download.',
      images: ['https://swapnilughade.com/og-image.png'],
    },
  };
}

export default async function FounderAuthorPlaybookPage() {
  const playbook = getPlaybookBySlug('founder-author');

  if (!playbook || !isPlaybookPublished(playbook)) {
    notFound();
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(playbook.jsonLd) }}
      />

      {/* HERO */}
      <section className="pb-hero">
        <div className="pb-hero-eyebrow">{playbook.eyebrow}</div>
        <h1 className="pb-hero-title">
          The Founder-Author
          <br />
          <em>Playbook</em>
        </h1>
        <div className="pb-hero-sub">{playbook.subtitle}</div>
        <p className="pb-hero-lead">{playbook.lead}</p>
        <a href="#download" className="pb-hero-btn">
          Send me the playbook
        </a>
        <div className="pb-hero-fine">Free · PDF · Delivered to your inbox immediately</div>
      </section>

      {/* 01 · WHO THIS IS FOR */}
      <section className="pb-page">
        <div className="pb-section-num">01 · Who this is for</div>
        <h2 className="pb-section-title">
          And who it is <em>not for</em>.
        </h2>
        <p className="pb-section-lede">
          The playbook is written for a specific reader. Being honest about who that reader is, and is not, matters more than casting the net wide.
        </p>

        <div className="pb-audience-grid">
          <div className="pb-audience-card for">
            <h3>Who this is for</h3>
            <ul>
              <li>Operators who have a book in them that is already partly written or already drafted.</li>
              <li>Founders considering their first book who want to understand what the next twelve months will actually require.</li>
              <li>Second-time authors who got the publication right but under-weighted the ninety days after launch.</li>
            </ul>
          </div>
          <div className="pb-audience-card notfor">
            <h3>Who this is not for</h3>
            <ul>
              <li>Professional writers for whom the book is the career, not the artifact.</li>
              <li>Memoirists and literary writers whose publication logic is different in ways the playbook does not address.</li>
              <li>People who want the book but not the public positioning that follows it; the playbook is honest about requiring both.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 02 · WHAT IS IN THE PLAYBOOK */}
      <section className="pb-structure-wrap">
        <div className="pb-structure-inner">
          <div className="pb-section-num">02 · What is in the playbook</div>
          <h2 className="pb-section-title">
            Thirteen weeks. Three parts. Five templates. <em>One decision rule.</em>
          </h2>

          <div className="pb-timeline">
            <div className="pb-part-card">
              <div className="pb-part-eyebrow">Part One · Weeks 1–4</div>
              <h3>Manuscript to Publishable</h3>
              <p>The thesis test, chapter architecture, writing sprint discipline, pre-publishing decisions.</p>
            </div>
            <div className="pb-part-card">
              <div className="pb-part-eyebrow">Part Two · Weeks 5–8</div>
              <h3>Publishing and Launch</h3>
              <p>Publishing route decision, book metadata that actually matters, launch week sequence, the first ten days.</p>
            </div>
            <div className="pb-part-card">
              <div className="pb-part-eyebrow">Part Three · Weeks 9–13</div>
              <h3>Positioning and Compounding</h3>
              <p>Author entity resolution, speaking pipeline, LinkedIn seeding strategy, podcast pitch system, the Day 90 quarterly review.</p>
            </div>
          </div>

          <div className="pb-appendix-strip">
            <h4>Appendices</h4>
            <p>
              Chapter architecture template. Launch week sequence. LinkedIn seeding scripts. Podcast pitch template. Speaker one-sheet template. Five mistakes to avoid.
            </p>
          </div>
        </div>
      </section>

      {/* DOWNLOAD FORM */}
      <section className="pb-form-section" id="download">
        <div className="pb-form-wrap">
          <h2>Download the playbook</h2>
          <PlaybookDownloadForm />
          <p className="pb-form-fine">
            One form. · Immediate delivery.
            <br />
            No drip sequence. · No follow-up upsell.
            <br />
            If the playbook is useful, you will come back for the next one on your own.
          </p>
        </div>
      </section>

      {/* AUTHOR NOTE */}
      <section className="pb-author-note">
        <div className="pb-author-inner">
          <div className="pb-author-portrait">S</div>
          <div className="pb-author-text">
            <h3>From the author</h3>
            <p>
              I wrote this playbook because I wish I had been handed a version of it in April 2026, before <em>Two Algorithms, One Strategy</em> published. I ran the ninety-day sequence twice this year, by instinct the first time, deliberately the second. The second sequence was materially better. This document is that difference, written up for operators who do not have time to learn it twice.
            </p>
            <p>
              The playbook is the version I use now. It is not a theoretical guide. If it reads as prescriptive, that is because it carries the specific trade-offs of specific decisions I have made, with the decisions I got wrong named alongside the ones I got right.
            </p>
            <p style={{ marginTop: '20px' }}>
              <Link
                href={`/writing/${playbook.companionArticleSlug}`}
                style={{ color: 'var(--rosewood)', borderBottom: '1px solid var(--rosewood)', paddingBottom: '2px' }}
              >
                Read the companion essay: Why this playbook exists →
              </Link>
            </p>
            <div className="pb-author-signature">
              Swapnil Ughade · <span>Pune, India · December 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="pb-trust-strip">
        <div className="pb-trust-inner">
          <div className="pb-trust-col">
            <h4>Two Algorithms, One Strategy</h4>
            <p>
              April 2026 · Solo
              <br />
              Available on Amazon
            </p>
          </div>
          <div className="pb-trust-col">
            <h4>The AI-Powered Google Ads System</h4>
            <p>
              September 2026 · With Mohan Chute
              <br />
              Available on Amazon
            </p>
          </div>
          <div className="pb-trust-col">
            <h4>Founder &amp; MD</h4>
            <p>
              MagicWorks IT Solutions Pvt. Ltd.
              <br />
              Pune, India · Since 2009
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-faq">
        <div className="pb-faq-inner">
          <div className="pb-section-num">FAQ</div>
          <h2 className="pb-section-title">
            Questions, answered <em>briefly</em>.
          </h2>
          <details>
            <summary>Is the playbook really free?</summary>
            <p>Yes. One email, one immediate PDF delivery. No paywall at any step.</p>
          </details>
          <details>
            <summary>Do I need to subscribe to anything?</summary>
            <p>No. The playbook is not a lead magnet for a course or a coaching program. There is no course. There is no coaching program.</p>
          </details>
          <details>
            <summary>Will I get follow-up emails?</summary>
            <p>One follow-up email ten days after download, asking if the playbook was useful and offering to answer one question. That is the entire sequence.</p>
          </details>
          <details>
            <summary>Can I share the playbook with others?</summary>
            <p>Yes. Credit and a link back to this page is appreciated; forwarding is permitted.</p>
          </details>
          <details>
            <summary>What is the next playbook about?</summary>
            <p>The second playbook is in planning for Q1 2027. One playbook per quarter is the intended cadence.</p>
          </details>
        </div>
      </section>

      {/* FOOTER TRANSITION SPACER */}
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
