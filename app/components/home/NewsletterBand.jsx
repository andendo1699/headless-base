import {HolidayImage} from '~/components/HolidayImage';
import {NewsletterForm} from '~/components/NewsletterForm';

/** Burgundy band with the holly photograph bleeding off the edge. */
export function NewsletterBand() {
  return (
    <section className="newsletter" aria-labelledby="newsletter-title">
      <div className="newsletter-media" aria-hidden="true">
        <HolidayImage
          name="newsletter-holly"
          sizes="(min-width: 64em) 45vw, 100vw"
          alt=""
        />
      </div>
      <div className="newsletter-panel">
        <p className="kicker tone-light">
          <span className="kicker-index" aria-hidden="true">
            N°07
          </span>
          <span>Gift ideas, delivered</span>
        </p>
        <h2 id="newsletter-title">
          Get the <em>holiday</em> gift guide
        </h2>
        <p className="newsletter-lede">
          New designs, seasonal ideas and early access to offers. Unsubscribe
          any time.
        </p>
        <NewsletterForm />
      </div>
    </section>
  );
}
