import {Link} from 'react-router';
import {HolidayImage} from '~/components/HolidayImage';
import {STORE} from '~/lib/store';

/** Full-bleed photographic campaign with the copy set on a dark panel. */
export function Campaign() {
  return (
    <section className="campaign" aria-labelledby="campaign-title">
      <div className="campaign-media">
        <HolidayImage name="campaign-kraft-gifts" sizes="100vw" />
      </div>
      <div className="container campaign-inner">
        <div className="campaign-panel">
          <p className="kicker tone-light">
            <span className="kicker-index" aria-hidden="true">
              N°03
            </span>
            <span>Christmas, made personal</span>
          </p>
          <h2 id="campaign-title">
            The present they’ll keep long after the wrapping’s gone.
          </h2>
          <p>
            A mug with grandad’s nickname. A tote with her initials. An ornament
            with the whole family’s names and this year’s date.
          </p>
          <ul className="campaign-facts">
            <li>Every order reviewed by a person before printing</li>
            <li>Production in {STORE.productionDays}</li>
            <li>Free standard shipping over ${STORE.freeShippingThreshold}</li>
          </ul>
          <Link className="btn btn-light" to="/collections/gift-sets" prefetch="intent">
            <span>Shop gift sets</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
