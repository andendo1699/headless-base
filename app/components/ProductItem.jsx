import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {isPersonalizable} from '~/lib/store';

/**
 * Product card used by every product grid.
 * Links wrap only the image and title so the action button is never nested
 * inside an anchor (invalid HTML).
 *
 * @param {{
 *   product: ProductCardFragment;
 *   loading?: 'eager' | 'lazy';
 *   sizes?: string;
 * }}
 */
export function ProductItem({
  product,
  loading = 'lazy',
  sizes = '(min-width: 64em) 25vw, (min-width: 48em) 33vw, 50vw',
  featured = false,
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const price = product.priceRange?.minVariantPrice;
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const onSale =
    Boolean(compareAt && price) &&
    Number(compareAt.amount) > Number(price.amount);
  const discount = onSale
    ? Math.round((1 - Number(price.amount) / Number(compareAt.amount)) * 100)
    : 0;
  const soldOut = product.availableForSale === false;

  return (
    <article className={`card${featured ? ' card-featured' : ''}`}>
      <Link
        className="card-media"
        to={variantUrl}
        prefetch="intent"
        tabIndex={-1}
        aria-hidden="true"
      >
        {image && (
          <Image
            alt=""
            aspectRatio="4/5"
            crop="center"
            data={image}
            loading={loading}
            sizes={featured ? '(min-width: 64em) 50vw, 100vw' : sizes}
          />
        )}
        <span className="card-badges">
          {onSale && <span className="badge badge-sale">−{discount}%</span>}
          {soldOut && <span className="badge badge-muted">Sold out</span>}
        </span>
      </Link>
      <div className="card-body">
        <h3 className="card-title">
          <Link to={variantUrl} prefetch="intent">
            {product.title}
          </Link>
        </h3>
        {price && (
          <p className="card-price">
            <Money as="span" data={price} />
            {onSale && (
              <s className="card-compare">
                <span className="sr-only">Regular price </span>
                <Money as="span" data={compareAt} />
              </s>
            )}
          </p>
        )}
      </div>
      <CardAction product={product} url={variantUrl} soldOut={soldOut} />
    </article>
  );
}

/**
 * @param {{product: ProductCardFragment; url: string; soldOut: boolean}}
 */
function CardAction({product, url, soldOut}) {
  const {open} = useAside();
  const variants = product.variants?.nodes ?? [];
  const single = variants.length === 1 ? variants[0] : null;

  if (soldOut) return null;

  if (isPersonalizable(product)) {
    return (
      <Link className="card-action" to={url} prefetch="intent">
        Personalize
      </Link>
    );
  }

  if (!single) {
    return (
      <Link className="card-action" to={url} prefetch="intent">
        Choose options
      </Link>
    );
  }

  return (
    <AddToCartButton
      className="card-action"
      disabled={!single.availableForSale}
      onClick={() => open('cart')}
      lines={[{merchandiseId: single.id, quantity: 1, selectedVariant: single}]}
    >
      <span>Add to cart</span>
      <span className="sr-only"> — {product.title}</span>
    </AddToCartButton>
  );
}

/** @typedef {import('storefrontapi.generated').ProductCardFragment} ProductCardFragment */
