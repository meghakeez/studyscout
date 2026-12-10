import type { Category } from "@/data/locations";
import { CATEGORY_STYLE } from "./icons";

type Props = {
  category: Category;
  /** Optional photo URL. When absent, a flat category color with an icon is shown. */
  image?: string;
  /** Alt text for the photo, if there is one. */
  alt?: string;
  size?: "card" | "hero";
};

export default function LocationBanner({ category, image, alt = "", size = "card" }: Props) {
  const height = size === "hero" ? "h-40 sm:h-56" : "h-28";
  const { bg, Icon } = CATEGORY_STYLE[category];

  if (image) {
    return (
      // A plain <img> keeps this simple; switch to next/image if real photos are added.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt={alt} className={`${height} w-full object-cover`} />
    );
  }

  return (
    <div className={`${height} ${bg} flex w-full items-center justify-center`} aria-hidden="true">
      <Icon className={size === "hero" ? "h-20 w-20 text-white/90" : "h-12 w-12 text-white/90"} />
    </div>
  );
}
