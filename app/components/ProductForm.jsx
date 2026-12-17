import {useId, useState} from 'react';
import {Link, useNavigate} from 'react-router';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import {STORE} from '~/lib/store';

const PERSONALIZATION_MAX = 40;

/**
 * @param {{
 *   productOptions: MappedProductOptions[];
 *   selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
 *   personalizable?: boolean;
 *   photoProduct?: boolean;
 * }}
 */
export function ProductForm({
  productOptions,
  selectedVariant,
  personalizable = false,
  photoProduct = false,
}) {
  const navigate = useNavigate();
  const {open} = useAside();
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState('');
  const personalizationId = useId();
  const quantityId = useId();
  const available = Boolean(selectedVariant?.availableForSale);
  const text = personalization.trim();

  return (
    <div className="product-form">
      {productOptions.map((option) => {
        if (option.optionValues.length === 1) return null;
        const selectedValue = option.optionValues.find((v) => v.selected);

        return (
          <fieldset className="product-options" key={option.name}>
            <legend className="product-options-title">
              {option.name}
              {selectedValue && (
                <span className="product-options-value">
                  {selectedValue.name}
                </span>
              )}
            </legend>
            <div className="product-options-grid">
              {option.optionValues.map((value) => {
                const {
                  name,
                  handle,
                  variantUriQuery,
                  selected,
                  available: valueAvailable,
                  exists,
                  isDifferentProduct,
                  swatch,
                } = value;
                const className = `product-options-item${
                  selected ? ' is-selected' : ''
                }${valueAvailable ? '' : ' is-unavailable'}`;

                if (isDifferentProduct) {
                  return (
                    <Link
                      className={className}
                      key={option.name + name}
                      prefetch="intent"
                      preventScrollReset
                      replace
                      to={`/products/${handle}?${variantUriQuery}`}
                      aria-current={selected ? 'true' : undefined}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} />
                    </Link>
                  );
                }

                return (
                  <button
                    type="button"
                    className={className}
                    key={option.name + name}
                    aria-pressed={selected}
                    aria-label={
                      valueAvailable ? name : `${name} (sold out)`
                    }
                    disabled={!exists}
                    onClick={() => {
                      if (!selected) {
                        void navigate(`?${variantUriQuery}`, {
                          replace: true,
                          preventScrollReset: true,
                        });
                      }
                    }}
                  >
                    <ProductOptionSwatch swatch={swatch} name={name} />
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {personalizable && (
        <div className="field">
          <label htmlFor={personalizationId} className="field-label">
            Personalization <span className="muted">(optional)</span>
          </label>
          <input
            id={personalizationId}
            type="text"
            name="personalization"
            maxLength={PERSONALIZATION_MAX}
            value={personalization}
            onChange={(e) => setPersonalization(e.target.value)}
            placeholder="Name, date or a short message"
            aria-describedby={`${personalizationId}-help`}
            autoComplete="off"
          />
          <p id={`${personalizationId}-help`} className="field-help">
            Printed exactly as typed ·{' '}
            {PERSONALIZATION_MAX - personalization.length} characters left.
            {photoProduct && (
              <>
                {' '}
                Personalizing with a photo? Email it to{' '}
                <a href={`mailto:${STORE.supportEmail}`}>
                  {STORE.supportEmail}
                </a>{' '}
                with your order number.
              </>
            )}
          </p>
        </div>
      )}

      <div className="buy-row">
        <div className="qty" role="group" aria-labelledby={quantityId}>
          <span id={quantityId} className="sr-only">
            Quantity
          </span>
          <button
            type="button"
            className="reset qty-btn"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
          >
            &#8722;
          </button>
          <span className="qty-value" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className="reset qty-btn"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(99, q + 1))}
          >
            &#43;
          </button>
        </div>

        <AddToCartButton
          className="btn btn-primary btn-block"
          disabled={!selectedVariant || !available}
          onClick={() => open('cart')}
          lines={
            selectedVariant
              ? [
                  {
                    merchandiseId: selectedVariant.id,
                    quantity,
                    selectedVariant,
                    ...(text
                      ? {attributes: [{key: 'Personalization', value: text}]}
                      : {}),
                  },
                ]
              : []
          }
        >
          {available ? 'Add to cart' : 'Sold out'}
        </AddToCartButton>
      </div>

      <p className={`stock ${available ? 'stock-in' : 'stock-out'}`}>
        <span className="stock-dot" aria-hidden="true" />
        {available
          ? `Made to order · production ${STORE.productionDays}`
          : 'Currently unavailable'}
      </p>
    </div>
  );
}

/**
 * @param {{
 *   swatch?: Maybe<ProductOptionValueSwatch> | undefined;
 *   name: string;
 * }}
 */
function ProductOptionSwatch({swatch, name}) {
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;

  if (!image && !color) return name;

  return (
    <span
      className="product-option-label-swatch"
      style={{backgroundColor: color || 'transparent'}}
    >
      {!!image && <img src={image} alt="" />}
      <span className="sr-only">{name}</span>
    </span>
  );
}

/** @typedef {import('@shopify/hydrogen').MappedProductOptions} MappedProductOptions */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').Maybe} Maybe */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').ProductOptionValueSwatch} ProductOptionValueSwatch */
/** @typedef {import('storefrontapi.generated').ProductFragment} ProductFragment */
