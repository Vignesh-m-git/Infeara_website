import { PhotoFrame } from "@/components/site/PhotoFrame";
import { bandImage } from "@/lib/site-images";

/**
 * A landscape picture between two blocks of content, at the full width of the
 * page shell — never beside the text.
 *
 * `bandKey` is the page path (a section page) or the slug (an article). Which
 * picture belongs to which key, and whether it has one at all, is decided in
 * `lib/site-images.ts`. A key with no picture renders nothing, so an article
 * that has not been given one is laid out without it rather than being handed a
 * photograph that another article already uses.
 *
 * The aspect ratio is the 16:9 the band files are made at, so the picture is
 * shown whole rather than cropped by the frame.
 */
export function ContentBand({
  bandKey,
  label,
  caption,
  className = "",
}: {
  bandKey: string;
  label: string;
  caption: string;
  className?: string;
}) {
  const image = bandImage(bandKey);
  if (!image) return null;

  return (
    <PhotoFrame
      image={image}
      label={label}
      caption={caption}
      layout="wide"
      // The band is as wide as the shell, not as wide as the text column, so it
      // needs its own sizes hint: the browser would otherwise be given 40vw.
      sizes="(min-width: 1280px) 80rem, 100vw"
      // No spacing of its own: the page that places the band decides how much room
      // it gets, so a band never ends up with two sources of vertical margin.
      className={className}
    />
  );
}
