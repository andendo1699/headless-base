/**
 * Store facts shown in the UI.
 *
 * Every value here is taken from the merchant's own Shopify pages
 * (Shipping Policy, Returns & Refunds, Contact, About Us) as published on
 * andendo.myshopify.com. Do not add promises here that those pages don't make.
 */
export const STORE = {
  name: 'andendo',
  // Single source of truth for the customer-facing support address.
  supportEmail: 'andendo1699@gmail.com',
  supportHours: 'Mon–Fri, 9am–6pm',
  supportReply: 'within 24 hours',
  freeShippingThreshold: 59, // USD, standard shipping — /pages/shipping-policy
  productionDays: '3–5 business days', // /pages/shipping-policy
  standardDelivery: '7–15 business days after production',
  claimWindowDays: 30, // /pages/returns
  currencyCode: 'USD',
};

/** Earlier support addresses that may still be in Shopify page/policy HTML. */
const RETIRED_SUPPORT_EMAILS = ['hello@andendo.myshopify.com'];

/**
 * Swap retired support addresses in merchant-authored HTML (pages, policies)
 * for the current one, including mailto: links. Becomes a no-op once the
 * Shopify content itself is updated.
 * @param {string} html
 * @return {string}
 */
export function withCurrentSupportEmail(html) {
  if (!html) return html;
  return RETIRED_SUPPORT_EMAILS.reduce(
    (out, old) => out.split(old).join(STORE.supportEmail),
    html,
  );
}

/** Collections that exist only to feed theme sections, or are system lists. */
const HIDDEN_PREFIXES = ['anden-'];
const HIDDEN_HANDLES = ['frontpage', 'all'];

export function isMerchandisedCollection(collection) {
  const handle = collection?.handle;
  if (!handle) return false;
  if (HIDDEN_HANDLES.includes(handle)) return false;
  return !HIDDEN_PREFIXES.some((prefix) => handle.startsWith(prefix));
}

/**
 * A collection's own image, falling back to the featured image of its first
 * product. Returns null when the collection has neither (i.e. it is empty and
 * shouldn't be promoted).
 */
export function collectionImage(collection) {
  if (collection?.image) return collection.image;
  // Prefer real photography over placeholder media (see PLACEHOLDER_MEDIA).
  const nodes = collection?.products?.nodes ?? [];
  const pick = nodes.find(isFeaturable) ?? nodes.find(isMerchandisedProduct);
  return pick?.featuredImage ?? null;
}

export function hasProducts(collection) {
  return Boolean(collection?.products?.nodes?.length);
}

/** Products without a photo (e.g. app-generated personalization fees) are not merchandised. */
export function isMerchandisedProduct(product) {
  return Boolean(product?.featuredImage);
}

/**
 * Products whose media in Shopify admin is currently a grey placeholder
 * graphic (verified by eye on 2026-12-16). They stay purchasable in
 * collections and search, but are kept out of curated homepage and
 * "you may also like" spots. Remove a handle once real photos are uploaded.
 */
const PLACEHOLDER_MEDIA = new Set(['zip-tote-basket']);

export function isFeaturable(product) {
  return (
    isMerchandisedProduct(product) && !PLACEHOLDER_MEDIA.has(product.handle)
  );
}

const PERSONALIZATION_HINT =
  /personali|custom|engrav|monogram|embroider|name|photo|keepsake/i;

/** Whether a product is sold as a personalized item, based on its own copy and tags. */
export function isPersonalizable(product) {
  if (!product) return false;
  if (product.tags?.some((t) => /personali/i.test(t))) return true;
  return PERSONALIZATION_HINT.test(
    `${product.title} ${product.description ?? ''}`,
  );
}

export function isPhotoProduct(product) {
  return /photo/i.test(`${product?.title} ${product?.description ?? ''}`);
}
