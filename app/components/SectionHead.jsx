import {Link} from 'react-router';

/**
 * Editorial section heading: a numbered kicker ("N°02 — Most loved"),
 * a display title and an optional link aligned to the baseline.
 * @param {{
 *   index?: string;
 *   eyebrow: string;
 *   title: React.ReactNode;
 *   titleId: string;
 *   link?: {to: string; label: string} | null;
 *   align?: 'start' | 'center';
 *   tone?: 'default' | 'light';
 * }}
 */
export function SectionHead({
  index = '',
  eyebrow,
  title,
  titleId,
  link = null,
  align = 'start',
  tone = 'default',
}) {
  return (
    <div className={`section-head section-head-${align} tone-${tone}`}>
      <div className="section-head-text">
        <p className="kicker">
          {index && (
            <span className="kicker-index" aria-hidden="true">
              N°{index}
            </span>
          )}
          <span>{eyebrow}</span>
        </p>
        <h2 id={titleId}>{title}</h2>
      </div>
      {link && (
        <Link className="link-more" to={link.to} prefetch="intent">
          {link.label}
          <span aria-hidden="true" className="link-more-arrow">
            →
          </span>
        </Link>
      )}
    </div>
  );
}
