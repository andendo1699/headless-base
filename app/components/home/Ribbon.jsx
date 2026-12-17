/**
 * A slanted burgundy ribbon with a slow marquee of what we make.
 * Decorative only (the same categories are real links further down).
 * @param {{items: string[]}}
 */
export function Ribbon({items}) {
  const row = items.flatMap((item) => [item, '✻']);
  return (
    <div className="ribbon" aria-hidden="true">
      <div className="ribbon-band">
        <div className="ribbon-track">
          {[0, 1].map((copy) => (
            <span className="ribbon-row" key={copy}>
              {row.map((text, i) => (
                <span
                  // Static decorative list; order never changes.
                  // eslint-disable-next-line react/no-array-index-key
                  key={`${copy}-${i}`}
                  className={text === '✻' ? 'ribbon-star' : undefined}
                >
                  {text}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
