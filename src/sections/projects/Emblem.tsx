import { EMBLEM_SIZES, emblemSrc } from './helpers'

const set = (slug: string, ext: 'avif' | 'webp') => EMBLEM_SIZES.map((s) => `${emblemSrc(slug, s, ext)} ${s}w`).join(', ')

/** A project's framed square emblem: AVIF with a WebP fallback, lazy unless told. `sizes` is its CSS width. */
export function Emblem({ slug, sizes, loading = 'lazy' }: { slug: string; sizes: string; loading?: 'lazy' | 'eager' }) {
  return (
    <picture>
      <source type="image/avif" srcSet={set(slug, 'avif')} sizes={sizes} />
      <img
        src={emblemSrc(slug, EMBLEM_SIZES[0], 'webp')}
        srcSet={set(slug, 'webp')}
        sizes={sizes}
        width={EMBLEM_SIZES[0]}
        height={EMBLEM_SIZES[0]}
        alt=""
        loading={loading}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}
