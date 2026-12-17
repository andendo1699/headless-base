import {Link} from 'react-router';
import {HolidayImage} from '~/components/HolidayImage';
import {STORE} from '~/lib/store';

/** Editorial brand story: pull quote, two offset photos and margin notes. */
export function BrandStory() {
  return (
    <section className="story" aria-labelledby="story-title">
      <div className="container">
        <p className="kicker story-kicker">
          <span className="kicker-index" aria-hidden="true">
            N°05
          </span>
          <span>Our story</span>
        </p>
        <h2 id="story-title" className="story-quote">
          “The best presents feel <em>personal</em> — so we make every one to
          order.”
        </h2>
        <div className="story-grid">
          <figure className="story-photo story-photo-a">
            <HolidayImage
              name="story-candle"
              sizes="(min-width: 64em) 38vw, 100vw"
            />
          </figure>
          <div className="story-copy">
            <p className="dropcap">
              {STORE.name} started with a simple idea: a gift means more when it
              carries something only the two of you share. We help you turn
              names, dates, photos and inside jokes into keepsakes people
              actually keep.
            </p>
            <ul className="story-notes">
              <li>
                <strong>Checked by hand.</strong> Every order is reviewed before
                it goes to print.
              </li>
              <li>
                <strong>Made to order.</strong> Nothing sits on a shelf — your
                gift is made for you.
              </li>
              <li>
                <strong>Real people.</strong> Questions answered{' '}
                {STORE.supportReply}, by a human.
              </li>
            </ul>
            <Link to="/pages/about-us" className="link-more" prefetch="intent">
              Read our story
              <span aria-hidden="true" className="link-more-arrow">
                →
              </span>
            </Link>
          </div>
          <figure className="story-photo story-photo-b">
            <HolidayImage
              name="empty-pinecones"
              sizes="(min-width: 64em) 20vw, 50vw"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
