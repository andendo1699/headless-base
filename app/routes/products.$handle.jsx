import {Suspense} from 'react';
import {Await, Link, useLoaderData} from 'react-router';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductImage} from '~/components/ProductImage';
import {ProductForm} from '~/components/ProductForm';
import {ProductItem} from '~/components/ProductItem';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {PRODUCT_CARD_FRAGMENT} from '~/lib/fragments';
import {
  STORE,
  isFeaturable,
  isPersonalizable,
  isPhotoProduct,
} from '~/lib/store';
import {buildSeoMeta} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  const product = data?.product;
  if (!product) return [{title: `Product not found | ${STORE.name}`}];
  const variant = product.selectedOrFirstAvailableVariant;
  const image = variant?.image ?? product.images?.nodes?.[0];
  const url = `${data.origin}/products/${product.handle}`;
  const description = (
    product.seo?.description ||
    product.description ||
    `${product.title} — personalized and made to order.`
  ).slice(0, 160);

  return [
    ...buildSeoMeta({
      title: product.seo?.title || product.title,
      description,
      url,
      image: image?.url,
      type: 'product',
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description,
        image: product.images?.nodes?.map((i) => i.url) ?? [],
        url,
        brand: {'@type': 'Brand', name: product.vendor || STORE.name},
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: variant?.price?.currencyCode,
          price: variant?.price?.amount,
          availability: variant?.availableForSale
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    },
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

/**
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, params, request}) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {product, origin: new URL(request.url).origin};
}

/**
 * Recommendations are below the fold: deferred, never blocks the page.
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context, params}) {
  const recommended = context.storefront
    .query(RECOMMENDED_QUERY, {variables: {handle: params.handle}})
    .then((res) =>
      (res?.productRecommendations ?? []).filter(isFeaturable).slice(0, 4),
    )
    .catch((error) => {
      console.error(error);
      return [];
    });

  return {recommended};
}

export default function Product() {
  /** @type {LoaderReturnData} */
  const {product, recommended} = useLoaderData();

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;
  const personalizable = isPersonalizable(product);

  return (
    <div className="product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/collections/all">Shop all</Link>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>

      <div className="product">
        <ProductImage
          image={selectedVariant?.image}
          images={product.images?.nodes}
          title={title}
        />
        <div className="product-main">
          {product.productType && (
            <p className="eyebrow">{product.productType}</p>
          )}
          <h1>{title}</h1>
          <ProductPrice
            price={selectedVariant?.price}
            compareAtPrice={selectedVariant?.compareAtPrice}
          />
          {product.description && (
            <p className="product-lede">{product.description}</p>
          )}
          <ProductForm
            productOptions={productOptions}
            selectedVariant={selectedVariant}
            personalizable={personalizable}
            photoProduct={isPhotoProduct(product)}
          />

          <div className="product-details">
            {descriptionHtml && (
              <details open>
                <summary>Details</summary>
                <div
                  className="rte"
                  dangerouslySetInnerHTML={{__html: descriptionHtml}}
                />
              </details>
            )}
            <details>
              <summary>Production &amp; shipping</summary>
              <div className="rte">
                <p>
                  Every gift is made to order. After personalization is
                  confirmed, production usually takes {STORE.productionDays}.
                  Standard delivery takes {STORE.standardDelivery}.
                </p>
                <p>
                  Free standard shipping on orders of $
                  {STORE.freeShippingThreshold}+. Expedited options are shown at
                  checkout when available.
                </p>
                <Link to="/pages/shipping-policy" className="link-more">
                  Shipping policy
                </Link>
              </div>
            </details>
            <details>
              <summary>Returns &amp; replacements</summary>
              <div className="rte">
                <p>
                  Personalized items are made just for you, so change-of-mind
                  returns aren’t accepted. If your item arrives damaged, is the
                  wrong product, or has a print defect, contact us within{' '}
                  {STORE.claimWindowDays} days of delivery for a free
                  replacement or refund.
                </p>
                <Link to="/pages/returns" className="link-more">
                  Returns &amp; refunds
                </Link>
              </div>
            </details>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <Await resolve={recommended} errorElement={null}>
          {(products) =>
            products?.length ? (
              <section className="section" aria-labelledby="related-heading">
                <div className="section-head">
                  <div>
                    <p className="eyebrow">Pairs well with</p>
                    <h2 id="related-heading">You may also like</h2>
                  </div>
                </div>
                <div className="products-grid">
                  {products.map((p) => (
                    <ProductItem key={p.id} product={p} />
                  ))}
                </div>
              </section>
            ) : null
          }
        </Await>
      </Suspense>

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
`;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    productType
    tags
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    images(first: 10) {
      nodes {
        __typename
        id
        url
        altText
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
`;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
`;

const RECOMMENDED_QUERY = `#graphql
  query ProductRecommendations(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productHandle: $handle) {
      ...ProductCard
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

/** @typedef {import('./+types/products.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
