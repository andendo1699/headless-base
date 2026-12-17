import {Link, useLoaderData} from 'react-router';
import {getPaginationVariables} from '@shopify/hydrogen';
import {withCursorFallback} from '~/lib/redirect';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductItem} from '~/components/ProductItem';
import {HolidayImage} from '~/components/HolidayImage';
import {
  CollectionToolbar,
  CATALOG_SORTS,
  getSort,
} from '~/components/CollectionToolbar';
import {PRODUCT_CARD_FRAGMENT} from '~/lib/fragments';
import {isMerchandisedProduct} from '~/lib/store';
import {buildSeoMeta} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) =>
  buildSeoMeta({
    title: 'Shop all gifts',
    description:
      'Every personalized gift in one place — mugs, tumblers, apparel, leather goods and keepsakes, made to order.',
    url: `${data?.origin ?? ''}/collections/all`,
  });

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context, request}) {
  const url = new URL(request.url);
  const paginationVariables = getPaginationVariables(request, {pageBy: 12});
  const sort = getSort(url.searchParams, CATALOG_SORTS, 'best-selling');

  const {products} = await withCursorFallback(request, () =>
    context.storefront.query(CATALOG_QUERY, {
      variables: {
        ...paginationVariables,
        sortKey: sort.sortKey,
        reverse: sort.reverse,
      },
    }),
  );

  return {products, origin: url.origin};
}

export default function ShopAll() {
  /** @type {LoaderReturnData} */
  const {products} = useLoaderData();
  const visible = products.nodes.filter(isMerchandisedProduct);

  return (
    <div className="collection">
      <header className="collection-hero">
        <div className="collection-hero-copy">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li aria-current="page">Shop all</li>
            </ol>
          </nav>
          <h1>Shop all gifts</h1>
          <p className="collection-description">
            Everything we make, in one place. Most gifts can be personalized
            with a name, a date or a short message.
          </p>
        </div>
        <div className="collection-hero-media">
          <HolidayImage
            name="banner-baubles"
            sizes="(min-width: 64em) 40vw, 100vw"
            priority
            alt=""
          />
        </div>
      </header>

      {/* products() has no availability filter in the Storefront API, so
          only sorting is offered here. */}
      <CollectionToolbar
        sorts={CATALOG_SORTS}
        defaultSort="best-selling"
        count={visible.length}
        hasMore={products.pageInfo.hasNextPage}
        showAvailability={false}
      />

      <h2 className="sr-only">Products</h2>
      <PaginatedResourceSection
        connection={products}
        resourcesClassName="products-grid"
      >
        {({node: product, index}) =>
          isMerchandisedProduct(product) ? (
            <ProductItem
              key={product.id}
              product={product}
              loading={index < 4 ? 'eager' : 'lazy'}
            />
          ) : null
        }
      </PaginatedResourceSection>
    </div>
  );
}

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      sortKey: $sortKey,
      reverse: $reverse
    ) {
      nodes {
        ...ProductCard
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

/** @typedef {import('./+types/collections.all').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
