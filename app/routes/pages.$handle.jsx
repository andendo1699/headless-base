import {Link, useLoaderData} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {
  STORE,
  collectionImage,
  hasProducts,
  isMerchandisedCollection,
  withCurrentSupportEmail,
} from '~/lib/store';
import {buildSeoMeta, toMetaDescription} from '~/lib/seo';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  const page = data?.page;
  if (!page) return [{title: `Page not found | ${STORE.name}`}];
  return buildSeoMeta({
    title: page.seo?.title || page.title,
    description: toMetaDescription(
      page.seo?.description || page.body,
      `${page.title} — ${STORE.name}`,
    ),
    url: `${data.origin}/pages/${page.handle}`,
  });
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context, request, params}) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }

  const [{page}, collections] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {variables: {handle: params.handle}}),
    params.handle === 'collections'
      ? context.storefront
          .query(PAGE_COLLECTIONS_QUERY)
          .then((r) =>
            (r?.collections?.nodes ?? [])
              .filter((c) => isMerchandisedCollection(c) && hasProducts(c))
              .map((c) => ({...c, image: collectionImage(c)}))
              .filter((c) => c.image),
          )
          .catch(() => [])
      : Promise.resolve(null),
  ]);

  if (!page) {
    throw new Response('Not Found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.handle, data: page});

  return {
    page: {...page, body: withCurrentSupportEmail(page.body)},
    collections,
    origin: new URL(request.url).origin,
  };
}

export default function Page() {
  /** @type {LoaderReturnData} */
  const {page, collections} = useLoaderData();

  return (
    <div className="page">
      <header className="page-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li aria-current="page">{page.title}</li>
          </ol>
        </nav>
        <h1>{page.title}</h1>
      </header>

      <div
        className={
          'rte page-body' + (page.handle === 'about-us' ? ' has-dropcap' : '')
        }
        dangerouslySetInnerHTML={{__html: page.body}}
      />

      {page.handle === 'faq' && <Faq />}
      {page.handle === 'contact' && <ContactCard />}
      {collections?.length ? (
        <CollectionLinks collections={collections} />
      ) : null}
    </div>
  );
}

/**
 * The store's FAQ page has no Q&A content yet, so answers are assembled from
 * the facts published on its Shipping, Returns and Contact pages.
 */
function Faq() {
  const faqs = [
    {
      q: 'How long does production take?',
      a: `Every gift is made to order. After your personalization is confirmed, production usually takes ${STORE.productionDays}.`,
    },
    {
      q: 'How long does delivery take?',
      a: `Standard delivery takes ${STORE.standardDelivery}. Expedited options are shown at checkout when available.`,
    },
    {
      q: 'Do you offer free shipping?',
      a: `Yes — standard shipping is free on orders of $${STORE.freeShippingThreshold} or more.`,
    },
    {
      q: 'How do I track my order?',
      a: 'You’ll receive a tracking email as soon as your order ships. If tracking hasn’t updated for 5+ business days, contact us with your order number.',
    },
    {
      q: 'Can I return a personalized item?',
      a: 'Personalized items are made just for you, so we can’t accept returns for change of mind or for personalization that was confirmed at checkout.',
    },
    {
      q: 'What if my gift arrives damaged or misprinted?',
      a: `Contact us within ${STORE.claimWindowDays} days of delivery with your order number and photos. We’ll send a free replacement or issue a refund.`,
    },
    {
      q: 'Do you ship internationally?',
      a: 'Yes. Duties and taxes may apply depending on your country, and delivery can take longer for international destinations.',
    },
    {
      q: 'How can I contact you?',
      a: `Email ${STORE.supportEmail} — we reply ${STORE.supportReply}, ${STORE.supportHours}.`,
    },
  ];

  return (
    <section className="faq" aria-label="Frequently asked questions">
      {faqs.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <p className="muted small">
        See also our <Link to="/pages/shipping-policy">Shipping Policy</Link>{' '}
        and <Link to="/pages/returns">Returns &amp; Refunds</Link>.
      </p>
    </section>
  );
}

function ContactCard() {
  return (
    <aside className="contact-card" aria-label="Contact details">
      <div>
        <p className="eyebrow">Email</p>
        <a href={`mailto:${STORE.supportEmail}`} className="contact-link">
          {STORE.supportEmail}
        </a>
      </div>
      <div>
        <p className="eyebrow">Hours</p>
        <p>{STORE.supportHours}</p>
      </div>
      <div>
        <p className="eyebrow">Response time</p>
        <p>We reply {STORE.supportReply}</p>
      </div>
      <a href={`mailto:${STORE.supportEmail}`} className="btn btn-primary">
        Email us
      </a>
    </aside>
  );
}

function CollectionLinks({collections}) {
  return (
    <div className="collections-grid">
      {collections.map((c) => (
        <Link
          key={c.id}
          className="collection-item"
          to={`/collections/${c.handle}`}
          prefetch="intent"
        >
          <div className="collection-item-media">
            <Image
              data={c.image}
              aspectRatio="4/5"
              crop="center"
              sizes="(min-width: 64em) 33vw, 50vw"
              alt=""
              loading="lazy"
            />
          </div>
          <h2>{c.title}</h2>
          {c.description && <p>{c.description}</p>}
        </Link>
      ))}
    </div>
  );
}

const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
`;

const PAGE_COLLECTIONS_QUERY = `#graphql
  query PageCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 100) {
      nodes {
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
    }
  }
`;

/** @typedef {import('./+types/pages.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
