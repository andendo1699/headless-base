import {useId} from 'react';
import {Form, useSearchParams, useSubmit} from 'react-router';

export const COLLECTION_SORTS = {
  featured: {label: 'Featured', sortKey: 'COLLECTION_DEFAULT', reverse: false},
  'best-selling': {label: 'Best selling', sortKey: 'BEST_SELLING', reverse: false},
  'price-asc': {label: 'Price: low to high', sortKey: 'PRICE', reverse: false},
  'price-desc': {label: 'Price: high to low', sortKey: 'PRICE', reverse: true},
  newest: {label: 'Newest', sortKey: 'CREATED', reverse: true},
  'title-asc': {label: 'Alphabetical, A–Z', sortKey: 'TITLE', reverse: false},
};

export const CATALOG_SORTS = {
  'best-selling': {label: 'Best selling', sortKey: 'BEST_SELLING', reverse: false},
  'price-asc': {label: 'Price: low to high', sortKey: 'PRICE', reverse: false},
  'price-desc': {label: 'Price: high to low', sortKey: 'PRICE', reverse: true},
  newest: {label: 'Newest', sortKey: 'CREATED_AT', reverse: true},
  'title-asc': {label: 'Alphabetical, A–Z', sortKey: 'TITLE', reverse: false},
};

/**
 * @param {URLSearchParams} searchParams
 * @param {Record<string, {sortKey: string; reverse: boolean}>} sorts
 * @param {string} fallback
 */
export function getSort(searchParams, sorts, fallback) {
  const key = searchParams.get('sort');
  const id = key && sorts[key] ? key : fallback;
  return {id, ...sorts[id]};
}

/**
 * Sort + availability filter. A plain GET form, so it works without JS; with
 * JS it submits on change.
 * @param {{
 *   sorts: Record<string, {label: string}>;
 *   defaultSort: string;
 *   count: number;
 *   hasMore: boolean;
 *   showAvailability?: boolean;
 * }}
 */
export function CollectionToolbar({
  sorts,
  defaultSort,
  count,
  hasMore,
  showAvailability = true,
}) {
  const [params] = useSearchParams();
  const submit = useSubmit();
  const sortId = useId();
  const availId = useId();
  const current = params.get('sort') && sorts[params.get('sort')] ? params.get('sort') : defaultSort;

  return (
    <Form
      method="get"
      className="toolbar"
      preventScrollReset
      onChange={(e) => submit(e.currentTarget, {preventScrollReset: true, replace: true})}
    >
      <p className="toolbar-count" aria-live="polite">
        {count} {count === 1 ? 'product' : 'products'}
        {hasMore ? '+' : ''}
      </p>
      <div className="toolbar-controls">
        {showAvailability && (
          <label htmlFor={availId} className="check">
            <input
              id={availId}
              type="checkbox"
              name="available"
              value="1"
              defaultChecked={params.get('available') === '1'}
            />
            In stock only
          </label>
        )}
        <label htmlFor={sortId} className="select-label">
          <span>Sort by</span>
          <select id={sortId} name="sort" defaultValue={current}>
            {Object.entries(sorts).map(([id, s]) => (
              <option key={id} value={id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <noscript>
          <button type="submit" className="btn btn-secondary">
            Apply
          </button>
        </noscript>
      </div>
    </Form>
  );
}
