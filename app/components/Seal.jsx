import {useId} from 'react';

/**
 * Circular "wax seal" stamp with text set on a path. Purely decorative —
 * the same facts are stated in readable copy elsewhere on the page.
 * @param {{text: string; className?: string}}
 */
export function Seal({text, className = ''}) {
  const id = useId().replace(/:/g, '');
  return (
    <span className={`seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="seal-ring">
        <defs>
          <path
            id={`seal-${id}`}
            d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"
          />
        </defs>
        <text textLength="284" lengthAdjust="spacing">
          <textPath href={`#seal-${id}`} startOffset="0">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="seal-mark">✻</span>
    </span>
  );
}
