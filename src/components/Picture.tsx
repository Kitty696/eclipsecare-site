interface PictureProps {
  /** File name in public/images, without the ending. Saved as .avif, .webp and .jpg. */
  name: string;
  alt: string;
  className?: string;
}

/** A 4:3 picture in modern formats with a JPEG fallback. */
export default function Picture({ name, alt, className = '' }: PictureProps) {
  return (
    <picture>
      <source srcSet={`/images/${name}.avif`} type="image/avif" />
      <source srcSet={`/images/${name}.webp`} type="image/webp" />
      <img
        src={`/images/${name}.jpg`}
        alt={alt}
        width={960}
        height={720}
        loading="lazy"
        decoding="async"
        className={`aspect-[4/3] w-full rounded-xl object-cover ${className}`}
      />
    </picture>
  );
}
