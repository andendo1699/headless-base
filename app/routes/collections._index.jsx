import {useLoaderData, Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {
  collectionImage,
  hasProducts,
  isMerchandisedCollection,
} from '~/lib/store';
import {buildSeoMeta} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) =>
  buildSeoMeta({
    title: 'All collections',
    description:
      'Browse personalized gift collections by category, recipient and occasion.',
    url: `${data?.origin ?? ''}/collections`,
  });

/**
 * A storefront has a few dozen collections at most, so load them in one
 * request and show only those that have products (no empty pages, no
 * imageless tiles).
 * @param {Route.LoaderArgs}
 */
export async function loader({context, request}) {
  const {collections} = await context.storefront.query(COLLECTIONS_QUERY);
  const items = (collections?.nodes ?? [])
    .filter((c) => isMerchandisedCollection(c) && hasProducts(c))
    .map((c) => ({...c, image: collectionImage(c)}))
    .filter((c) => c.image);
  return {collections: items, origin: new URL(request.url).origin};
}

export default function Collections() {
  /** @type {LoaderReturnData} */
  const {collections} = useLoaderData();

  return (
    <div className="collections">
      <header className="page-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">Collections</li>
          </ol>
        </nav>
        <h1>All collections</h1>
        <p className="muted">
          Find the right gift by category, recipient or occasion.
        </p>
      </header>
      <div className="collections-grid">
        {collections.map((collection, index) => (
          <Link
            className="collection-item"
            key={collection.id}
            to={`/collections/${collection.handle}`}
            prefetch="intent"
          >
            <div className="collection-item-media">
              <Image
                alt=""
                aspectRatio="4/5"
                crop="center"
                data={collection.image}
                loading={index < 6 ? 'eager' : 'lazy'}
                sizes="(min-width: 64em) 33vw, 50vw"
              />
            </div>
            <h2>{collection.title}</h2>
            {collection.description && <p>{collection.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}

const COLLECTIONS_QUERY = `#graphql
  fragment Collection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
    products(first: 4) {
      nodes {
        handle
        featuredImage {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
  query StoreCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 100) {
      nodes {
        ...Collection
      }
    }
  }
`;

/** @typedef {import('./+types/collections._index').Route} Route */
/** @typedef {import('storefrontapi.generated').CollectionFragment} CollectionFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
