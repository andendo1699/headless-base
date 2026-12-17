import {Suspense} from 'react';
import {Await, Link, NavLink} from 'react-router';
import {toRelative} from '~/components/Header';
import {STORE} from '~/lib/store';
import {IconChat, IconGift, IconPen, IconTruck} from '~/components/Icons';

const PROMISES = [
  {
    icon: IconTruck,
    title: `Free shipping over $${STORE.freeShippingThreshold}`,
    body: 'Standard shipping, tracked.',
    to: '/pages/shipping-policy',
  },
  {
    icon: IconPen,
    title: 'Made personal',
    body: 'Names, dates and short messages.',
    to: '/collections/best-sellers',
  },
  {
    icon: IconGift,
    title: 'Damaged or misprinted?',
    body: `Replaced or refunded within ${STORE.claimWindowDays} days.`,
    to: '/pages/returns',
  },
  {
    icon: IconChat,
    title: 'Human support',
    body: `${STORE.supportHours}.`,
    to: '/pages/contact',
  },
];

const SHOP_LINKS = [
  {title: 'Best sellers', to: '/collections/best-sellers'},
  {title: 'New arrivals', to: '/collections/new-arrivals'},
  {title: 'Gift sets', to: '/collections/gift-sets'},
  {title: 'Gifts for her', to: '/collections/gifts-for-her'},
  {title: 'Gifts for him', to: '/collections/gifts-for-him'},
  {title: 'Shop all', to: '/collections/all'},
];

const FALLBACK_HELP_LINKS = [
  {id: 'faq', title: 'FAQ', url: '/pages/faq'},
  {id: 'ship', title: 'Shipping', url: '/pages/shipping-policy'},
  {id: 'ret', title: 'Returns', url: '/pages/returns'},
  {id: 'contact', title: 'Contact', url: '/pages/contact'},
];

/**
 * @param {FooterProps}
 */
export function Footer({footer: footerPromise, header, publicStoreDomain}) {
  const shopName = header?.shop?.name ?? STORE.name;
  const primaryDomainUrl = header?.shop?.primaryDomain?.url;

  return (
    <footer className="footer">
      <ul className="footer-promise container" aria-label="Our promise">
        {PROMISES.map(({icon: Icon, title, body, to}) => (
          <li key={title}>
            <Link to={to} prefetch="intent">
              <Icon size={20} />
              <span>
                <span className="promise-title">{title}</span>
                <span className="promise-body">{body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="footer-inner container">
        <div className="footer-brand">
          <Link to="/" className="logo">
            {shopName}
            <span className="logo-mark" aria-hidden="true">
              ✻
            </span>
          </Link>
          <p>
            Personalized gifts for life’s moments — names, dates and photos
            turned into keepsakes. Every order is reviewed before printing.
          </p>
          <address className="footer-contact">
            <a href={`mailto:${STORE.supportEmail}`}>{STORE.supportEmail}</a>
            <span>
              {STORE.supportHours} · replies {STORE.supportReply}
            </span>
          </address>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Shop</h2>
          <nav aria-label="Shop">
            {SHOP_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} prefetch="intent" end>
                {l.title}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Help</h2>
          <Suspense fallback={<HelpLinks items={FALLBACK_HELP_LINKS} />}>
            <Await resolve={footerPromise} errorElement={<HelpLinks items={FALLBACK_HELP_LINKS} />}>
              {(footer) => (
                <HelpLinks
                  items={(footer?.menu?.items?.length
                    ? footer.menu.items
                    : FALLBACK_HELP_LINKS
                  ).map((i) => ({
                    ...i,
                    url: toRelative(i.url, primaryDomainUrl, publicStoreDomain),
                  }))}
                />
              )}
            </Await>
          </Suspense>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Company</h2>
          <nav aria-label="Company">
            <NavLink to="/pages/about-us" prefetch="intent" end>
              About us
            </NavLink>
            <NavLink to="/pages/contact" prefetch="intent" end>
              Contact
            </NavLink>
            <NavLink to="/pages/size-guide" prefetch="intent" end>
              Size guide
            </NavLink>
            <NavLink to="/policies/privacy-policy" prefetch="intent" end>
              Privacy policy
            </NavLink>
            <NavLink to="/account" prefetch="intent" end>
              Account
            </NavLink>
          </nav>
        </div>
      </div>

      <p className="footer-wordmark" aria-hidden="true">
        {shopName}
        <span>✻</span>
      </p>
      <div className="footer-bottom container">
        <span>
          © {new Date().getFullYear()} {shopName}. All rights reserved.
        </span>
        <span>Secure checkout powered by Shopify · Prices in {STORE.currencyCode}</span>
      </div>
    </footer>
  );
}

/** @param {{items: Array<{id: string; title: string; url: string}>}} */
function HelpLinks({items}) {
  return (
    <nav aria-label="Help">
      {items.map((item) =>
        item.url?.startsWith('/') ? (
          <NavLink key={item.id} to={item.url} prefetch="intent" end>
            {item.title}
          </NavLink>
        ) : (
          <a key={item.id} href={item.url} rel="noopener noreferrer">
            {item.title}
          </a>
        ),
      )}
    </nav>
  );
}

/**
 * @typedef {Object} FooterProps
 * @property {Promise<FooterQuery|null>} footer
 * @property {HeaderQuery} header
 * @property {string} publicStoreDomain
 */

/** @typedef {import('storefrontapi.generated').FooterQuery} FooterQuery */
/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
