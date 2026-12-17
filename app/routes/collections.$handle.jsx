import {Suspense} from 'react';
import {Await, Link, redirect, useLoaderData} from 'react-router';
import {getPaginationVariables, Analytics, Image} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized, withCursorFallback} from '~/lib/redirect';
import {ProductItem} from '~/components/ProductItem';
import {HolidayImage} from '~/components/HolidayImage';
import {
  CollectionToolbar,
  COLLECTION_SORTS,
  getSort,
} from '~/components/CollectionToolbar';
import {PRODUCT_CARD_FRAGMENT} from '~/lib/fragments';
import {STORE, isMerchandisedProduct, isFeaturable} from '~/lib/store';
import {buildSeoMeta, toMetaDescription} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  const c = data?.collection;
  if (!c) return [{title: `Collection not found | ${STORE.name}`}];
  return buildSeoMeta({
    title: c.seo?.title || c.title,
    description: toMetaDescription(
      c.seo?.description || c.description,
      `Shop ${c.title} — personalized gifts made to order.`,
    ),
    url: `${data.origin}/collections/${c.handle}`,
    image: c.image?.url,
  });
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  const criticalData = await loadCriticalData(args);
  const deferredData = loadDeferredData(args, criticalData);
  return {...deferredData, ...criticalData};
}

/**
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, params, request}) {
  const {handle} = params;
  const {storefront} = context;
  const url = new URL(request.url);
  const paginationVariables = getPaginationVariables(request, {pageBy: 12});
  const sort = getSort(url.searchParams, COLLECTION_SORTS, 'featured');
  const availableOnly = url.searchParams.get('available') === '1';

  if (!handle) {
    throw redirect('/collections');
  }

  const {collection} = await withCursorFallback(request, () =>
    storefront.query(COLLECTION_QUERY, {
      variables: {
        handle,
        ...paginationVariables,
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        filters: availableOnly ? [{available: true}] : [],
      },
    }),
  );

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {collection, origin: url.origin, sort: sort.id, availableOnly};
}

/**
 * When a collection (or a filter) has no products, suggest best sellers
 * rather than leaving an empty page.
 */
function loadDeferredData({context}, {collection}) {
  const isEmpty = !collection.products.nodes.length;
  const suggestions = isEmpty
    ? context.storefront
        .query(SUGGESTIONS_QUERY)
        .then((r) =>
          (r?.products?.nodes ?? []).filter(isFeaturable).slice(0, 4),
        )
        .catch((error) => {
          console.error(error);
          return [];
        })
    : null;
  return {suggestions};
}

export default function Collection() {
  /** @type {LoaderReturnData} */
  const {collection, suggestions, availableOnly} = useLoaderData();
  const products = collection.products;
  const visible = products.nodes.filter(isMerchandisedProduct);
  const isEmpty = !products.nodes.length;
  // Lead with a larger first product once there is enough to fill the grid.
  const editorial = visible.length >= 5;
  // Lead with real photography, never a placeholder.
  const featuredId = editorial ? visible.find(isFeaturable)?.id : null;

  return (
    <div className="collection">
      <header className="collection-hero">
        <div className="collection-hero-copy">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/collections">Collections</Link>
              </li>
              <li aria-current="page">{collection.title}</li>
            </ol>
          </nav>
          <h1 className="page-title">
            {collection.title}
            <sup className="title-count">
              {visible.length}
              {products.pageInfo.hasNextPage ? '+' : ''}
              <span className="sr-only"> products</span>
            </sup>
          </h1>
          {collection.description && (
            <p className="collection-description">{collection.description}</p>
          )}
        </div>
        <div className="collection-hero-media">
          {collection.image ? (
            <Image
              data={collection.image}
              crop="center"
              sizes="(min-width: 64em) 40vw, 100vw"
              alt=""
              loading="eager"
            />
          ) : (
            <HolidayImage
              name="banner-baubles"
              sizes="(min-width: 64em) 40vw, 100vw"
              priority
              alt=""
            />
          )}
        </div>
      </header>

      <CollectionToolbar
        sorts={COLLECTION_SORTS}
        defaultSort="featured"
        count={visible.length}
        hasMore={products.pageInfo.hasNextPage}
      />

      {isEmpty ? (
        <EmptyCollection
          suggestions={suggestions}
          filtered={availableOnly}
          title={collection.title}
        />
      ) : (
        <>
          <h2 className="sr-only">Products</h2>
          <PaginatedResourceSection
            connection={products}
            resourcesClassName={`products-grid${editorial ? ' is-editorial' : ''}`}
          >
            {({node: product, index}) =>
              isMerchandisedProduct(product) ? (
                <ProductItem
                  key={product.id}
                  product={product}
                  featured={product.id === featuredId}
                  loading={index < 4 ? 'eager' : 'lazy'}
                />
              ) : null
            }
          </PaginatedResourceSection>
        </>
      )}

      <Analytics.CollectionView
        data={{collection: {id: collection.id, handle: collection.handle}}}
      />
    </div>
  );
}

function EmptyCollection({suggestions, filtered, title}) {
  return (
    <div className="empty-state">
      <h2>
        {filtered
          ? 'Nothing in stock with this filter'
          : `No gifts in ${title} yet`}
      </h2>
      <p className="muted">
        {filtered ? (
          <>
            Try <Link to="?">showing all products</Link>, or take a look at our
            best sellers below.
          </>
        ) : (
          <>Here are some of our most popular gifts instead.</>
        )}
      </p>
      {suggestions && (
        <Suspense fallback={null}>
          <Await resolve={suggestions} errorElement={null}>
            {(items) =>
              items?.length ? (
                <div className="products-grid">
                  {items.map((p) => (
                    <ProductItem key={p.id} product={p} />
                  ))}
                </div>
              ) : null
            }
          </Await>
        </Suspense>
      )}
      <Link to="/collections/all" className="btn btn-secondary">
        Shop all gifts
      </Link>
    </div>
  );
}

const COLLECTION_QUERY = `#graphql
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      seo {
        title
        description
      }
      image {
        id
        url
        altText
        width
        height
      }
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: $sortKey,
        reverse: $reverse,
        filters: $filters
      ) {
        nodes {
          ...ProductCard
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

const SUGGESTIONS_QUERY = `#graphql
  query CollectionSuggestions($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 8, sortKey: BEST_SELLING) {
      nodes {
        ...ProductCard
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

/** @typedef {import('./+types/collections.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
