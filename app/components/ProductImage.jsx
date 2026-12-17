import {useEffect, useMemo, useState} from 'react';
import {Image} from '@shopify/hydrogen';

/**
 * Product gallery: large image + thumbnails. Jumps to the selected variant's
 * image when the variant changes.
 * @param {{
 *   image: ProductVariantFragment['image'];
 *   images?: Array<NonNullable<ProductVariantFragment['image']>>;
 *   title: string;
 * }}
 */
export function ProductImage({image, images = [], title}) {
  const gallery = useMemo(() => {
    const list = [...images];
    if (image && !list.some((i) => i.id === image.id)) list.unshift(image);
    return list;
  }, [image, images]);

  const variantIndex = Math.max(
    0,
    gallery.findIndex((i) => i.id === image?.id),
  );
  const [active, setActive] = useState(variantIndex);

  useEffect(() => {
    setActive(variantIndex);
  }, [variantIndex]);

  const current = gallery[active] ?? gallery[0];

  if (!current) return null;

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        <Image
          alt={current.altText || title}
          aspectRatio="4/5"
          crop="center"
          data={current}
          key={current.id}
          loading="eager"
          sizes="(min-width: 64em) 50vw, 100vw"
        />
      </div>
      {gallery.length > 1 && (
        <ul className="product-gallery-thumbs" aria-label="Product images">
          {gallery.map((img, index) => (
            <li key={img.id}>
              <button
                type="button"
                className={`reset thumb${index === active ? ' is-active' : ''}`}
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1} of ${gallery.length}`}
                aria-current={index === active ? 'true' : undefined}
              >
                <Image
                  alt=""
                  aspectRatio="1/1"
                  crop="center"
                  data={img}
                  width={96}
                  height={96}
                  loading="lazy"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** @typedef {import('storefrontapi.generated').ProductVariantFragment} ProductVariantFragment */
