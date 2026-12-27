import { SHOT_WIDTHS, shotSrc } from './helpers'

/** Screen `n` (from 1) of a project's live site: AVIF with a WebP fallback. A phone screen stands inside a phone outline. */
export function Shot({ slug, n, alt, phone, sizes, eager }: { slug: string; n: number; alt: string; phone?: boolean; sizes: string; eager?: boolean }) {
  const widths = SHOT_WIDTHS[phone ? 'phone' : 'desktop']
  const large = widths[1]
  return (
    <picture className="pd__shot" data-phone={phone ? '' : undefined}>
      <source type="image/avif" srcSet={widths.map((w) => `${shotSrc(slug, n, w, 'avif')} ${w}w`).join(', ')} sizes={sizes} />
      <img
        src={shotSrc(slug, n, large, 'webp')}
        width={large}
        height={phone ? 1385 : 800}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}
