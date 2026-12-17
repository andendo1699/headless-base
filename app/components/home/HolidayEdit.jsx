import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {ProductItem} from '~/components/ProductItem';
import {SectionHead} from '~/components/SectionHead';
import {useVariantUrl} from '~/lib/variants';
import {isPersonalizable} from '~/lib/store';

/**
 * Asymmetric product edit: one large featured gift with a gift-tag price,
 * then a tighter grid of the next best sellers.
 * @param {{products: Promise<any[]>}}
 */
export function HolidayEdit({products}) {
  return (
    <section className="section edit-section" aria-labelledby="edit-title">
      <div className="container">
        <SectionHead
          index="02"
          eyebrow="Most loved this season"
          title={
            <>
              The <em>Holiday</em> Edit
            </>
          }
          titleId="edit-title"
          link={{to: '/collections/best-sellers', label: 'Shop all best sellers'}}
        />
        <Suspense fallback={<EditSkeleton />}>
          <Await resolve={products} errorElement={<EditFallback />}>
            {(items) =>
              items?.length ? (
                <div className="edit-grid">
                  <FeaturedGift product={items[0]} />
                  <div className="edit-rest">
                    {items.slice(1, 5).map((product) => (
                      <ProductItem
                        key={product.id}
                        product={product}
                        sizes="(min-width: 64em) 22vw, 50vw"
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <EditFallback />
              )
            }
          </Await>
        </Suspense>
      </div>
    </section>
  );
}

function FeaturedGift({product}) {
  const url = useVariantUrl(product.handle);
  const price = product.priceRange?.minVariantPrice;
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const onSale =
    Boolean(compareAt && price) &&
    Number(compareAt.amount) > Number(price.amount);
  const personal = isPersonalizable(product);

  return (
    <article className="feature">
      <Link to={url} prefetch="intent" className="feature-media" tabIndex={-1} aria-hidden="true">
        {product.featuredImage && (
          <Image
            data={product.featuredImage}
            aspectRatio="4/5"
            crop="center"
            sizes="(min-width: 64em) 46vw, 100vw"
            alt=""
            loading="lazy"
          />
        )}
      </Link>
      <div className="feature-body">
        <p className="feature-kicker">Editor’s pick</p>
        <h3 className="feature-title">
          <Link to={url} prefetch="intent">
            {product.title}
          </Link>
        </h3>
        {product.description && (
          <p className="feature-desc">{product.description}</p>
        )}
        <div className="feature-foot">
          {price && (
            <p className="gift-tag">
              <span className="sr-only">Price </span>
              <Money as="span" data={price} />
              {onSale && (
                <s>
                  <span className="sr-only">Regular price </span>
                  <Money as="span" data={compareAt} />
                </s>
              )}
            </p>
          )}
          <Link to={url} prefetch="intent" className="btn btn-primary">
            <span>{personal ? 'Personalize it' : 'View gift'}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function EditSkeleton() {
  return (
    <div className="edit-grid" aria-hidden="true">
      <div className="feature card-skeleton">
        <div className="feature-media" />
      </div>
      <div className="edit-rest">
        {['a', 'b', 'c', 'd'].map((k) => (
          <div key={k} className="card card-skeleton">
            <div className="card-media" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EditFallback() {
  return (
    <p className="muted">
      Our best sellers are being updated.{' '}
      <Link to="/collections/all">Browse every gift</Link>.
    </p>
  );
}
