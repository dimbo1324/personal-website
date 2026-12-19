/**
 * The gallery on the home page. Each place shows the photo `src/assets/gallery/<number>.<type>` if
 * it is there and a drawing (GalleryArt.astro) if it is not, so adding a photo needs no change in the code.
 * Captions live in the dictionaries (`gallery.items`), in the same order.
 */
import type { ImageMetadata } from "astro";

export interface GalleryPlace {
  /** The file name without its type. */
  readonly file: string;
  /** Width to height of the frame. */
  readonly ratio: number;
  /** How the frame hangs, in degrees. */
  readonly tilt: number;
}

const PLACES: readonly GalleryPlace[] = [
  { file: "01", ratio: 4 / 5, tilt: -2.2 },
  { file: "02", ratio: 3 / 2, tilt: 1.4 },
  { file: "03", ratio: 1, tilt: -1.2 },
  { file: "04", ratio: 4 / 5, tilt: 2.4 },
  { file: "05", ratio: 3 / 2, tilt: -1.6 },
  { file: "06", ratio: 4 / 5, tilt: 1.8 },
  { file: "07", ratio: 1, tilt: -2 },
  { file: "08", ratio: 3 / 2, tilt: 1.2 },
];

const files = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/gallery/*.{jpg,jpeg,png,webp,avif}",
  { eager: true },
);

export const GALLERY = PLACES.map((place) => {
  const found = Object.entries(files).find(([path]) =>
    path.split("/").pop()?.startsWith(`${place.file}.`),
  );
  return { ...place, photo: found?.[1].default ?? null };
});
