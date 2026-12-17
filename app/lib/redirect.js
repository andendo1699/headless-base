import {redirect} from 'react-router';

/**
 * @param {Request} request
 * @param {...Array<{
 *     handle: string;
 *     data: {handle: string} & unknown;
 *   }>} [localizedResources]
 */
export function redirectIfHandleIsLocalized(request, ...localizedResources) {
  const url = new URL(request.url);
  let shouldRedirect = false;

  localizedResources.forEach(({handle, data}) => {
    if (handle !== data.handle) {
      url.pathname = url.pathname.replace(handle, data.handle);
      shouldRedirect = true;
    }
  });

  if (shouldRedirect) {
    throw redirect(url.toString());
  }
}

/**
 * A stale or hand-edited pagination cursor makes the Storefront API reject
 * the query. Send the shopper back to the first page instead of a 404.
 * @template T
 * @param {Request} request
 * @param {() => Promise<T>} run
 * @return {Promise<T>}
 */
export async function withCursorFallback(request, run) {
  const url = new URL(request.url);
  const toFirstPage = () => {
    url.searchParams.delete('cursor');
    url.searchParams.delete('direction');
    return redirect(`${url.pathname}${url.search}`);
  };
  const hasCursor = url.searchParams.has('cursor');

  let result;
  try {
    result = await run();
  } catch (error) {
    if (hasCursor) throw toFirstPage();
    throw error;
  }
  // storefront.query reports GraphQL errors on the result instead of throwing.
  if (hasCursor && result?.errors?.length) throw toFirstPage();
  return result;
}
