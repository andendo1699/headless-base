import {createContext, useContext, useEffect, useId, useRef, useState} from 'react';
import {IconClose} from '~/components/Icons';

/**
 * A side drawer with an overlay. Locks page scroll and moves focus into the
 * drawer while open; Escape or clicking the overlay closes it.
 * @param {{
 *   children?: React.ReactNode;
 *   type: AsideType;
 *   heading: React.ReactNode;
 * }}
 */
export function Aside({children, heading, type}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;
  const id = useId();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    const abortController = new AbortController();
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') close();
      },
      {signal: abortController.signal},
    );
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();

    return () => {
      abortController.abort();
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [close, expanded]);

  return (
    <div
      aria-modal={expanded ? true : undefined}
      aria-hidden={expanded ? undefined : true}
      className={`overlay ${expanded ? 'expanded' : ''}`}
      role="dialog"
      aria-labelledby={id}
    >
      <button
        type="button"
        className="close-outside"
        onClick={close}
        tabIndex={-1}
        aria-label="Close"
      />
      <aside className={`aside aside-${type}`}>
        <header>
          <h2 id={id}>{heading}</h2>
          <button
            ref={closeRef}
            type="button"
            className="close reset icon-btn"
            onClick={close}
            aria-label="Close"
          >
            <IconClose />
          </button>
        </header>
        <main>{children}</main>
      </aside>
    </div>
  );
}

const AsideContext = createContext(null);

Aside.Provider = function AsideProvider({children}) {
  const [type, setType] = useState('closed');
  const value = useRef({open: setType, close: () => setType('closed')});

  return (
    <AsideContext.Provider value={{type, ...value.current}}>
      {children}
    </AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}

/** @typedef {'search' | 'cart' | 'mobile' | 'closed'} AsideType */
/**
 * @typedef {{
 *   type: AsideType;
 *   open: (mode: AsideType) => void;
 *   close: () => void;
 * }} AsideContextValue
 */

/** @typedef {import('react').ReactNode} ReactNode */
