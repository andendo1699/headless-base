/**
 * Self-hosted seasonal photography (Unsplash License — free for commercial use).
 * Served from /public/images/holiday as WebP (640 / 960 / 1200 / 1800px) with
 * JPEG fallbacks (640 / 1200 / 1800px) for browsers without WebP support.
 *
 * Credits:
 *  hero-living-room      — Jasmin Friesen
 *  campaign-kraft-gifts  — Cemrecan Yurtman
 *  story-candle          — Jessica Mangano
 *  newsletter-holly      — Annie Spratt
 *  tile-gift-sets        — Fiona Murray-deGraaff
 *  tile-sale             — Danielle Suijkerbuijk
 *  banner-baubles        — Chad Madden
 *  empty-pinecones       — Danielle Suijkerbuijk
 */
export const HOLIDAY_IMAGES = {
  'hero-living-room': {
    width: 1200,
    height: 1800,
    alt: 'A bright living room decorated for Christmas with a lit tree, red cushions and candles',
  },
  'campaign-kraft-gifts': {
    width: 1200,
    height: 1800,
    alt: 'Gifts wrapped in kraft paper and red ribbon on a wooden table',
  },
  'story-candle': {
    width: 1200,
    height: 800,
    alt: 'A lit candle beside a wooden box, pine cones and winter berries',
  },
  'newsletter-holly': {
    width: 1200,
    height: 1538,
    alt: 'Holly leaves and red berries scattered on a white surface',
  },
  'tile-gift-sets': {
    width: 1200,
    height: 1800,
    alt: 'Two gifts wrapped in botanical paper tied with a black velvet bow',
  },
  'tile-sale': {
    width: 1200,
    height: 1800,
    alt: 'Red Christmas baubles with gold caps on a pale stone surface',
  },
  'banner-baubles': {
    width: 1200,
    height: 800,
    alt: 'A gold bauble hanging on a Christmas tree with warm lights behind',
  },
  'empty-pinecones': {
    width: 1200,
    height: 1792,
    alt: 'Two white pine cones on a sparkling white surface',
  },
};

const JPEG_WIDTHS = [640, 1200, 1800];
const WEBP_WIDTHS = [640, 960, 1200, 1800];

/**
 * @param {{
 *   name: keyof typeof HOLIDAY_IMAGES;
 *   sizes?: string;
 *   priority?: boolean;
 *   className?: string;
 *   alt?: string;
 * }}
 */
export function HolidayImage({
  name,
  sizes = '100vw',
  priority = false,
  className,
  alt,
}) {
  const meta = HOLIDAY_IMAGES[name];
  if (!meta) return null;
  const src = (w, ext) => `/images/holiday/${name}-${w}.${ext}`;
  const srcSet = (widths, ext) =>
    widths.map((w) => `${src(w, ext)} ${w}w`).join(', ');
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={srcSet(WEBP_WIDTHS, 'webp')}
        sizes={sizes}
      />
      <img
        className={className}
        src={src(1200, 'jpg')}
        srcSet={srcSet(JPEG_WIDTHS, 'jpg')}
        sizes={sizes}
        width={meta.width}
        height={meta.height}
        alt={alt ?? meta.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        // React 18 passes lowercase unknown attributes through to the DOM.
        // eslint-disable-next-line react/no-unknown-property
        fetchpriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}
