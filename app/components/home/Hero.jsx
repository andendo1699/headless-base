import {Link} from 'react-router';
import {HolidayImage} from '~/components/HolidayImage';
import {Seal} from '~/components/Seal';
import {STORE} from '~/lib/store';

/**
 * Magazine-cover hero: issue line, oversized headline, a full-height photo
 * with an inset second photo and a rotating seal where the two overlap.
 */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="hero-issue">
          <span>The Holiday Edit</span>
          <span aria-hidden="true" className="hero-issue-rule" />
          <span>Winter 2026</span>
        </p>
        <h1 id="hero-title" className="display">
          Gifts worth{' '}
          <em>
            unwrapping<span className="display-dot">.</span>
          </em>
        </h1>
        <p className="hero-lede">
          Personalized mugs, tumblers, apparel and keepsakes — finished with a
          name, a date or a few words that only they will understand.
        </p>
        <div className="hero-ctas">
          <Link
            className="btn btn-primary"
            to="/collections/best-sellers"
            prefetch="intent"
          >
            <span>Shop best sellers</span>
          </Link>
          <Link
            className="btn btn-ghost"
            to="/collections/gift-sets"
            prefetch="intent"
          >
            <span>Explore gift sets</span>
          </Link>
        </div>
        <dl className="hero-facts">
          <div>
            <dt>Made to order</dt>
            <dd>Production {STORE.productionDays}</dd>
          </div>
          <div>
            <dt>Free shipping</dt>
            <dd>On orders over ${STORE.freeShippingThreshold}</dd>
          </div>
          <div>
            <dt>Checked by hand</dt>
            <dd>Before anything prints</dd>
          </div>
        </dl>
      </div>

      <div className="hero-art">
        <figure className="hero-main">
          <HolidayImage
            name="hero-living-room"
            priority
            sizes="(min-width: 64em) 55vw, 100vw"
          />
        </figure>
        <figure className="hero-inset">
          <HolidayImage
            name="tile-gift-sets"
            sizes="(min-width: 64em) 18vw, 40vw"
          />
        </figure>
        <Seal className="hero-seal" text="MADE TO ORDER ✻ CHECKED BY HAND ✻ " />
      </div>
    </section>
  );
}
