import {Suspense, useEffect, useState} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {useAnalytics, useOptimisticCart} from '@shopify/hydrogen';
import {useAside} from '~/components/Aside';
import {
  IconBag,
  IconChevron,
  IconMenu,
  IconSearch,
  IconUser,
} from '~/components/Icons';
import {STORE} from '~/lib/store';

/**
 * @param {HeaderProps}
 */
export function Header({header, isLoggedIn, cart, publicStoreDomain}) {
  const {shop, menu} = header;
  const scrolled = useScrolled(24);
  return (
    <>
      <AnnouncementBar />
      <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="header-inner">
          <HeaderMenuMobileToggle />
          <HeaderMenu
            menu={menu}
            viewport="desktop"
            primaryDomainUrl={header.shop.primaryDomain.url}
            publicStoreDomain={publicStoreDomain}
          />
          <NavLink prefetch="intent" to="/" className="logo" end>
            {shop.name}
            <span className="logo-mark" aria-hidden="true">
              ✻
            </span>
          </NavLink>
          <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
        </div>
      </header>
    </>
  );
}

/**
 * True once the page has scrolled past `offset` px. Passive listener,
 * state only changes when the threshold is crossed.
 * @param {number} offset
 */
function useScrolled(offset) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);
  return scrolled;
}

function AnnouncementBar() {
  return (
    <div className="announcement">
      <p>
        <span>
          Free standard shipping on orders over ${STORE.freeShippingThreshold}
        </span>
        <span className="announcement-sep" aria-hidden="true">
          ✻
        </span>
        <span className="announcement-secondary">
          Every gift made to order · production {STORE.productionDays}
        </span>
      </p>
    </div>
  );
}

/**
 * Turn absolute shop URLs into relative paths.
 * @param {string} url
 * @param {string} primaryDomainUrl
 * @param {string} publicStoreDomain
 */
export function toRelative(url, primaryDomainUrl, publicStoreDomain) {
  if (!url) return url;
  const internal =
    url.includes('myshopify.com') ||
    (publicStoreDomain && url.includes(publicStoreDomain)) ||
    (primaryDomainUrl && url.includes(primaryDomainUrl));
  return internal ? new URL(url).pathname : url;
}

/**
 * @param {{
 *   menu: HeaderProps['header']['menu'];
 *   primaryDomainUrl: string;
 *   viewport: Viewport;
 *   publicStoreDomain: HeaderProps['publicStoreDomain'];
 * }}
 */
export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}) {
  const {close} = useAside();
  const items = (menu || FALLBACK_HEADER_MENU).items;
  const rel = (url) => toRelative(url, primaryDomainUrl, publicStoreDomain);

  if (viewport === 'mobile') {
    return (
      <nav className="mobile-nav" aria-label="Mobile">
        <NavLink end onClick={close} prefetch="intent" to="/">
          Home
        </NavLink>
        {items.map((item) => {
          if (!item.url) return null;
          return (
            <div key={item.id} className="mobile-nav-group">
              <NavLink
                end
                onClick={close}
                prefetch="intent"
                to={rel(item.url)}
              >
                {item.title}
              </NavLink>
              {item.items?.length > 0 && (
                <div className="mobile-nav-children">
                  {item.items.map((child) => (
                    <NavLink
                      key={child.id}
                      end
                      onClick={close}
                      prefetch="intent"
                      to={rel(child.url)}
                    >
                      {child.title}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="header-menu-desktop" aria-label="Main">
      {items.map((item) => {
        if (!item.url) return null;
        const hasChildren = item.items?.length > 0;
        return (
          <div
            key={item.id}
            className={`nav-item${hasChildren ? ' has-dropdown' : ''}`}
          >
            <NavLink
              className="header-menu-item"
              end
              prefetch="intent"
              to={rel(item.url)}
              aria-haspopup={hasChildren ? 'true' : undefined}
            >
              {item.title}
              {hasChildren && <IconChevron className="nav-chevron" />}
            </NavLink>
            {hasChildren && (
              <div className="dropdown">
                <ul>
                  {item.items.map((child) => (
                    <li key={child.id}>
                      <NavLink to={rel(child.url)} prefetch="intent" end>
                        {child.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/**
 * @param {Pick<HeaderProps, 'isLoggedIn' | 'cart'>}
 */
function HeaderCtas({isLoggedIn, cart}) {
  return (
    <div className="header-ctas">
      <SearchToggle />
      <NavLink
        prefetch="intent"
        to="/account"
        className="icon-btn header-account"
      >
        <IconUser />
        <span className="sr-only">
          <Suspense fallback="Sign in">
            <Await resolve={isLoggedIn} errorElement="Sign in">
              {(loggedIn) => (loggedIn ? 'Account' : 'Sign in')}
            </Await>
          </Suspense>
        </span>
      </NavLink>
      <CartToggle cart={cart} />
    </div>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      className="reset icon-btn header-menu-mobile-toggle"
      onClick={() => open('mobile')}
      aria-label="Open menu"
    >
      <IconMenu />
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      className="reset icon-btn"
      onClick={() => open('search')}
      aria-label="Search"
    >
      <IconSearch />
    </button>
  );
}

/**
 * @param {{count: number | null}}
 */
function CartBadge({count}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      className="icon-btn cart-toggle"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        });
      }}
    >
      <IconBag />
      <span className="cta-label" aria-hidden="true">
        Bag
      </span>
      <span className="sr-only">Cart, {count ?? 0} items</span>
      {count ? (
        <span className="cart-count" aria-hidden="true">
          {count}
        </span>
      ) : null}
    </a>
  );
}

/**
 * @param {Pick<HeaderProps, 'cart'>}
 */
function CartToggle({cart}) {
  return (
    <Suspense fallback={<CartBadge count={null} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue();
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'fallback-menu',
  items: [
    {id: 'f1', title: 'Best Sellers', url: '/collections/best-sellers', items: []},
    {id: 'f2', title: 'Shop all', url: '/collections/all', items: []},
    {id: 'f3', title: 'About', url: '/pages/about-us', items: []},
    {id: 'f4', title: 'Contact', url: '/pages/contact', items: []},
  ],
};

/** @typedef {'desktop' | 'mobile'} Viewport */
/**
 * @typedef {Object} HeaderProps
 * @property {HeaderQuery} header
 * @property {Promise<CartApiQueryFragment|null>} cart
 * @property {Promise<boolean>} isLoggedIn
 * @property {string} publicStoreDomain
 */

/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
