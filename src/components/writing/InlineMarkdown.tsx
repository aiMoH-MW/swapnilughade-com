import React from 'react';
import Link from 'next/link';
import { ARTICLES, isArticlePublished } from '@/lib/content-data';

interface InlineMarkdownProps {
  text: string;
}

function renderFormattedText(text: string): React.ReactNode {
  const formatRegex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(formatRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

function getUnpublishedArticle(href: string) {
  let pathname = href;
  if (href.startsWith('https://swapnilughade.com') || href.startsWith('http://swapnilughade.com')) {
    try {
      pathname = new URL(href).pathname;
    } catch {
      return undefined;
    }
  }

  const match = pathname.match(/^\/(?:writing|blog)\/([^/?#]+)\/?$/);
  if (!match) return undefined;

  const article = ARTICLES.find((a) => a.slug === match[1]);
  if (article && !isArticlePublished(article)) {
    return article;
  }

  return undefined;
}

export function InlineMarkdown({ text }: InlineMarkdownProps) {
  if (!text) return null;

  // Split text by markdown tokens: [link text](url), **bold**, *italic*
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;

        // Check for Markdown link: [text](href)
        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const rawLabel = linkMatch[1];
          const href = linkMatch[2];
          const labelContent = renderFormattedText(rawLabel);

          // Avoid rendering broken 404 links for scheduled articles before their publish time
          const unpublishedTarget = getUnpublishedArticle(href);
          if (unpublishedTarget) {
            return (
              <span key={index} title={`Scheduled to publish on ${unpublishedTarget.publishedAt}`}>
                {labelContent}
              </span>
            );
          }

          const isInternal = href.startsWith('/') || href.startsWith('#');
          if (isInternal) {
            return (
              <Link key={index} href={href}>
                {labelContent}
              </Link>
            );
          }
          return (
            <a key={index} href={href} target="_blank" rel="noopener noreferrer">
              {labelContent}
            </a>
          );
        }

        // Check for **bold**
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          const inner = part.slice(2, -2);
          return <strong key={index}>{inner}</strong>;
        }

        // Check for *italic*
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
          const inner = part.slice(1, -1);
          return <em key={index}>{inner}</em>;
        }

        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
}
