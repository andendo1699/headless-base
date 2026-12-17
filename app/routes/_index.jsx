import {useLoaderData} from 'react-router';
import {MockShopNotice} from '~/components/MockShopNotice';
import {Hero} from '~/components/home/Hero';
import {Ribbon} from '~/components/home/Ribbon';
import {CategoryIndex} from '~/components/home/CategoryIndex';
import {HolidayEdit} from '~/components/home/HolidayEdit';
import {Campaign} from '~/components/home/Campaign';
import {RecipientRail} from '~/components/home/RecipientRail';
import {BrandStory} from '~/components/home/BrandStory';
import {Process} from '~/components/home/Process';
import {NewsletterBand} from '~/components/home/NewsletterBand';
import {PRODUCT_CARD_FRAGMENT} from '~/lib/fragments';
import {
  STORE,
  collectionImage,
  hasProducts,
  isMerchandisedCollection,
  isFeaturable,
} from '~/lib/store';
import {buildSeoMeta} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) =>
  buildSeoMeta({
    title: `${STORE.name} — Personalized Christmas Gifts`,
    description:
      'Personalized gifts for everyone on your list — mugs, tumblers, apparel, leather and keepsakes with names, dates and photos. Made to order.',
    url: `${data?.origin ?? ''}/`,
  });

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

/** Preferred order for the category index; others with products follow. */
const INDEX_HANDLES = [
  'mugs',
  'leather-bags',
  't-shirts',
  'gift-sets',
  'birthday-gifts',
  'new-arrivals',
];
const INDEX_SIZE = 6;

/** Recipient rail. `image` names curated holiday photography. */
const RECIPIENT_TILES = [
  {handle: 'gifts-for-her', label: 'For her'},
  {handle: 'gifts-for-him', label: 'For him'},
  {handle: 'gift-sets', label: 'Ready to gift', image: 'banner-baubles'},
  {handle: 'sale', label: 'Limited time', image: 'tile-sale'},
];

const RIBBON_ITEMS = [
  'Personalized mugs',
  'Engraved tumblers',
  'Leather goods',
  'Keepsake ornaments',
  'Embroidered apparel',
  'Gift sets',
];

/**
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, request}) {
  const {collections} = await context.storefront.query(HOME_COLLECTIONS_QUERY);
  const all = (collections?.nodes ?? []).filter(
    (c) => isMerchandisedCollection(c) && hasProducts(c),
  );
  /** @type {Map<string, any>} */
  const byHandle = new Map(all.map((c) => [c.handle, c]));

  const index = [...INDEX_HANDLES.map((h) => byHandle.get(h)), ...all]
    .filter(Boolean)
    .filter((c, i, arr) => arr.findIndex((x) => x.handle === c.handle) === i)
    .map((c) => ({
      id: c.id,
      handle: c.handle,
      title: c.title,
      description: c.description,
      // Same rule the collection page uses: only products with photography.
      count: c.products.nodes.filter((p) => p.featuredImage).length,
      image: collectionImage(c),
    }))
    // Never point the index at an empty shelf.
    .filter((c) => c.image && c.count > 0)
    .slice(0, INDEX_SIZE);

  const recipients = RECIPIENT_TILES.map((tile) => {
    const c = byHandle.get(tile.handle);
    if (!c) return null;
    const image = tile.image || collectionImage(c);
    if (!image) return null;
    return {...tile, title: c.title, description: c.description, image};
  }).filter(Boolean);

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    origin: new URL(request.url).origin,
    index,
    recipients,
  };
}

/**
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context}) {
  const edit = context.storefront
    .query(HOLIDAY_EDIT_QUERY)
    .then((res) =>
      (res?.products?.nodes ?? []).filter(isFeaturable).slice(0, 5),
    )
    .catch((error) => {
      console.error(error);
      return [];
    });

  return {edit};
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const data = useLoaderData();
  return (
    <div className="home">
      {data.isShopLinked ? null : <MockShopNotice />}
      <Hero />
      <Ribbon items={RIBBON_ITEMS} />
      <CategoryIndex collections={data.index} />
      <HolidayEdit products={data.edit} />
      <Campaign />
      <RecipientRail tiles={data.recipients} />
      <BrandStory />
      <Process />
      <NewsletterBand />
    </div>
  );
}

const HOME_COLLECTIONS_QUERY = `#graphql
  fragment HomeCollection on Collection {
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
    products(first: 24) {
      nodes {
        id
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
  query HomeCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 50) {
      nodes {
        ...HomeCollection
      }
    }
  }
`;

const HOLIDAY_EDIT_QUERY = `#graphql
  query HomeHolidayEdit($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 12, sortKey: BEST_SELLING) {
      nodes {
        ...ProductCard
        description(truncateAt: 180)
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

/** @typedef {import('./+types/_index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
