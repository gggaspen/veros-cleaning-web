// The LCP image of the home. Hero.astro draws it and HeroPreload.astro preloads it: both read
// this, because a preload with another srcset or sizes would download the image twice.
import photo from "../assets/images/hero.jpg";

export const HERO_IMAGE = {
  src: photo,
  widths: [480, 768, 828, 1080, 1440],
  /** Full width until the two columns of Hero.astro. */
  sizes: "(min-width: 64rem) min(37rem, 50vw), 100vw",
};
