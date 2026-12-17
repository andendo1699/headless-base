import {data} from 'react-router';

/**
 * POST /newsletter — subscribe an email to marketing.
 *
 * Uses the Storefront API `customerCreate` mutation with `acceptsMarketing:
 * true`, which records email-marketing consent on a customer record in the
 * Shopify admin (Customers → "Subscribed"). A random password is generated
 * because the mutation requires one; the shopper never needs it.
 *
 * NOTE: `customerCreate` belongs to legacy customer accounts. If the store
 * disables legacy accounts this returns an error, which is surfaced to the
 * shopper as a friendly message. For larger lists, swap this for the store's
 * email platform (Shopify Email / Klaviyo) API.
 */
export async function action({request, context}) {
  if (request.method !== 'POST') {
    return data({ok: false, error: 'Method not allowed'}, {status: 405});
  }

  const form = await request.formData();
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase();

  // Honeypot: real people never see or fill this field.
  if (String(form.get('company') ?? '').length > 0) {
    return data({ok: true});
  }

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return data(
      {ok: false, error: 'Please enter a valid email address.'},
      {status: 400},
    );
  }

  try {
    const {customerCreate, errors} = await context.storefront.mutate(
      NEWSLETTER_MUTATION,
      {
        variables: {
          input: {email, password: randomPassword(), acceptsMarketing: true},
        },
      },
    );

    if (errors?.length) throw new Error(errors[0].message);

    const userErrors = customerCreate?.customerUserErrors ?? [];
    if (userErrors.some((e) => e.code === 'TAKEN')) {
      return data({
        ok: true,
        message: 'You’re already on our list — thank you!',
      });
    }
    if (userErrors.length) {
      return data(
        {ok: false, error: userErrors[0].message},
        {status: 400},
      );
    }

    return data({ok: true, message: 'You’re in! Look out for our gift guide.'});
  } catch (error) {
    console.error('Newsletter signup failed', error);
    return data(
      {
        ok: false,
        error: 'We couldn’t sign you up right now. Please try again later.',
      },
      {status: 500},
    );
  }
}

export async function loader() {
  throw new Response('Not found', {status: 404});
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function randomPassword() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

const NEWSLETTER_MUTATION = `#graphql
  mutation NewsletterSubscribe($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer {
        id
      }
      customerUserErrors {
        code
        field
        message
      }
    }
  }
`;

/** @typedef {import('./+types/newsletter').Route} Route */
