import {Money} from '@shopify/hydrogen';

/**
 * @param {{
 *   price?: MoneyV2;
 *   compareAtPrice?: MoneyV2 | null;
 * }}
 */
export function ProductPrice({price, compareAtPrice}) {
  // Only treat it as a sale when the compare-at price is actually higher.
  const onSale =
    Boolean(price && compareAtPrice) &&
    Number(compareAtPrice.amount) > Number(price.amount);

  return (
    <div aria-label="Price" className="product-price" role="group">
      {onSale ? (
        <div className="product-price-on-sale">
          <Money as="span" data={price} />
          <s>
            <span className="sr-only">Regular price </span>
            <Money as="span" data={compareAtPrice} />
          </s>
        </div>
      ) : price ? (
        <Money as="span" data={price} />
      ) : (
        <span>&nbsp;</span>
      )}
    </div>
  );
}

/** @typedef {import('@shopify/hydrogen/storefront-api-types').MoneyV2} MoneyV2 */
