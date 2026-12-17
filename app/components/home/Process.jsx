import {SectionHead} from '~/components/SectionHead';
import {STORE} from '~/lib/store';

const STEPS = [
  {
    title: 'Choose a gift',
    body: 'Mugs, tumblers, apparel, leather and keepsakes — for every person on your list.',
  },
  {
    title: 'Make it theirs',
    body: 'Add a name, a date or a short message on the product page. It’s printed exactly as typed.',
  },
  {
    title: 'We make it, you gift it',
    body: `We review your order, make it in ${STORE.productionDays} and send tracking as soon as it ships.`,
  },
];

/** A horizontal timeline with oversized outlined numerals. */
export function Process() {
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="container">
        <SectionHead
          index="06"
          eyebrow="How it works"
          title="From your words to their hands"
          titleId="process-title"
        />
        <ol className="process-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="process-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
