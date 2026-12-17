import {STORE} from '~/lib/store';

const DEFAULT_IMAGE = '/images/holiday/hero-living-room-1200.jpg';

/**
 * Title, description, canonical, Open Graph and Twitter tags for a route.
 * `url` must be absolute; relative `image` paths are resolved against it.
 *
 * @param {{
 *   title: string;
 *   description: string;
 *   url: string;
 *   image?: string | null;
 *   type?: 'website' | 'product' | 'article';
 *   noindex?: boolean;
 * }}
 * @return {Array<Record<string, unknown>>}
 */
export function buildSeoMeta({
  title,
  description,
  url,
  image,
  type = 'website',
  noindex = false,
}) {
  const fullTitle = title.includes(STORE.name)
    ? title
    : `${title} | ${STORE.name}`;
  const imageUrl = image
    ? new URL(image, url).toString()
    : new URL(DEFAULT_IMAGE, url).toString();

  const tags = [
    {title: fullTitle},
    {name: 'description', content: description},
    {tagName: 'link', rel: 'canonical', href: url},
    {property: 'og:site_name', content: STORE.name},
    {property: 'og:type', content: type === 'product' ? 'product' : type},
    {property: 'og:title', content: fullTitle},
    {property: 'og:description', content: description},
    {property: 'og:url', content: url},
    {property: 'og:image', content: imageUrl},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: fullTitle},
    {name: 'twitter:description', content: description},
    {name: 'twitter:image', content: imageUrl},
  ];
  if (noindex) tags.push({name: 'robots', content: 'noindex'});
  return tags;
}

/** Strip HTML and collapse whitespace for meta descriptions. */
export function toMetaDescription(text, fallback = '') {
  const clean = (text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (clean || fallback).slice(0, 160);
}
