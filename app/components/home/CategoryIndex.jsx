import {useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {SectionHead} from '~/components/SectionHead';

/**
 * A typographic index of collections. Hovering or focusing a row swaps the
 * framed preview image on wide screens; on small screens every row shows its
 * own thumbnail. The rows are plain links, so nothing depends on JavaScript.
 * @param {{collections: Array<{id: string; handle: string; title: string; description?: string; count: number; image: any}>}}
 */
export function CategoryIndex({collections}) {
  const [active, setActive] = useState(0);
  if (!collections?.length) return null;
  const current = collections[active] ?? collections[0];

  return (
    <section className="section index-section" aria-labelledby="index-title">
      <div className="container index-layout">
        <div className="index-list">
          <SectionHead
            index="01"
            eyebrow="The index"
            title="Something for every shelf"
            titleId="index-title"
            link={{to: '/collections', label: 'All collections'}}
          />
          <ol className="index-rows">
            {collections.map((c, i) => (
              <li key={c.id}>
                <Link
                  to={`/collections/${c.handle}`}
                  prefetch="intent"
                  className={`index-row${i === active ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="index-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="index-thumb" aria-hidden="true">
                    <Image
                      data={c.image}
                      aspectRatio="1/1"
                      crop="center"
                      width={96}
                      height={96}
                      alt=""
                      loading="lazy"
                    />
                  </span>
                  <span className="index-name">{c.title}</span>
                  <span className="index-count">
                    {c.count} {c.count === 1 ? 'gift' : 'gifts'}
                  </span>
                  <span className="index-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <figure className="index-preview" aria-hidden="true">
          <Image
            key={current.id}
            data={current.image}
            aspectRatio="4/5"
            crop="center"
            sizes="(min-width: 64em) 34vw, 1px"
            alt=""
            loading="lazy"
          />
          <figcaption>
            <span>{current.title}</span>
            {current.description && <span>{current.description}</span>}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
