import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {HolidayImage} from '~/components/HolidayImage';
import {SectionHead} from '~/components/SectionHead';

/**
 * Staggered portrait cards on wide screens; a swipeable rail on phones.
 * @param {{tiles: Array<{handle: string; label: string; title: string; description?: string; image: any}>}}
 */
export function RecipientRail({tiles}) {
  if (!tiles?.length) return null;
  return (
    <section className="section rail-section" aria-labelledby="rail-title">
      <div className="container">
        <SectionHead
          index="04"
          eyebrow="Shop by recipient"
          title={
            <>
              Who’s on <em>your</em> list?
            </>
          }
          titleId="rail-title"
        />
      </div>
      <ul className="rail" style={{'--rail-count': tiles.length}}>
        {tiles.map((tile, i) => (
          <li key={tile.handle} className="rail-item">
            <Link
              to={`/collections/${tile.handle}`}
              prefetch="intent"
              className="rail-card"
            >
              <span className="rail-media">
                {typeof tile.image === 'string' ? (
                  <HolidayImage
                    name={tile.image}
                    sizes="(min-width: 64em) 24vw, 70vw"
                    alt=""
                  />
                ) : (
                  <Image
                    data={tile.image}
                    aspectRatio="3/4"
                    crop="center"
                    sizes="(min-width: 64em) 24vw, 70vw"
                    alt=""
                    loading="lazy"
                  />
                )}
              </span>
              <span className="rail-meta">
                <span className="rail-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="rail-label">{tile.label}</span>
                <span className="rail-title">{tile.title}</span>
                {tile.description && (
                  <span className="rail-desc">{tile.description}</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
