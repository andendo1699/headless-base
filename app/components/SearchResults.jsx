import {Link} from 'react-router';
import {HolidayImage} from '~/components/HolidayImage';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams} from '~/lib/search';

/**
 * @param {Omit<SearchResultsProps, 'error' | 'type'>}
 */
export function SearchResults({term, result, children}) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

/**
 * @param {PartialSearchResult<'articles'>}
 */
function SearchResultsArticles({term, articles}) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Articles</h2>
      <div>
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.blog?.handle}/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item" key={article.id}>
              <Link prefetch="intent" to={articleUrl}>
                {article.title}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * @param {PartialSearchResult<'pages'>}
 */
function SearchResultsPages({term, pages}) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Pages</h2>
      <div>
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item" key={page.id}>
              <Link prefetch="intent" to={pageUrl}>
                {page.title}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * @param {PartialSearchResult<'products'>}
 */
function SearchResultsProducts({term, products}) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result">
      <h2>Products</h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const variant = product?.selectedOrFirstAvailableVariant;
            const price = variant?.price;
            const compareAt = variant?.compareAtPrice;
            const image = variant?.image ?? product.featuredImage;
            if (!image) return null;
            const onSale =
              compareAt && price && Number(compareAt.amount) > Number(price.amount);

            return (
              <article className="card" key={product.id}>
                <Link
                  prefetch="intent"
                  to={productUrl}
                  className="card-media"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <Image
                    data={image}
                    alt=""
                    aspectRatio="4/5"
                    crop="center"
                    sizes="(min-width: 64em) 25vw, 50vw"
                  />
                </Link>
                <div className="card-body">
                  <h3 className="card-title">
                    <Link prefetch="intent" to={productUrl}>
                      {product.title}
                    </Link>
                  </h3>
                  {price && (
                    <p className="card-price">
                      <Money as="span" data={price} />
                      {onSale && (
                        <s className="card-compare">
                          <Money as="span" data={compareAt} />
                        </s>
                      )}
                    </p>
                  )}
                </div>
              </article>
            );
          });

          return (
            <div className="paginated">
              <div className="pagination">
                <PreviousLink className="btn btn-secondary">
                  {isLoading ? 'Loading…' : '↑ Load previous'}
                </PreviousLink>
              </div>
              <div className="products-grid">{ItemsMarkup}</div>
              <div className="pagination">
                <NextLink className="btn btn-secondary">
                  {isLoading ? 'Loading…' : 'Load more'}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

const SEARCH_SUGGESTIONS = [
  {title: 'Best sellers', to: '/collections/best-sellers'},
  {title: 'Gift sets', to: '/collections/gift-sets'},
  {title: 'Mugs', to: '/collections/mugs'},
  {title: 'Gifts for her', to: '/collections/gifts-for-her'},
  {title: 'Gifts for him', to: '/collections/gifts-for-him'},
];

/** @param {{term?: string}} */
function SearchResultsEmpty({term}) {
  return (
    <div className="empty-state empty-state-split">
      <div className="empty-state-media">
        <HolidayImage name="empty-pinecones" sizes="240px" alt="" />
      </div>
      <div>
        <h2>{term ? `No results for “${term}”` : 'What are you looking for?'}</h2>
        <p className="muted">
          {term
            ? 'Check the spelling, or try a broader word like “mug” or “tote”.'
            : 'Search by product, recipient or occasion — or start with one of these.'}
        </p>
        <ul className="chip-list">
          {SEARCH_SUGGESTIONS.map((s) => (
            <li key={s.to}>
              <Link to={s.to} className="chip" prefetch="intent">
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** @typedef {RegularSearchReturn['result']['items']} SearchItems */
/**
 * @typedef {Pick<
 *   SearchItems,
 *   ItemType
 * > &
 *   Pick<RegularSearchReturn, 'term'>} PartialSearchResult
 * @template {keyof SearchItems} ItemType
 */
/**
 * @typedef {RegularSearchReturn & {
 *   children: (args: SearchItems & {term: string}) => React.ReactNode;
 * }} SearchResultsProps
 */

/** @typedef {import('~/lib/search').RegularSearchReturn} RegularSearchReturn */
