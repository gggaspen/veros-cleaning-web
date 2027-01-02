// The LCP images. The hero of the page draws one and HeroPreload.astro preloads it: both read
// this, because a preload with another srcset or sizes would download the image twice.
import photo from "../assets/images/hero.jpg";

/** Home: Hero.astro. */
export const HERO_IMAGE = {
  src: photo,
  widths: [480, 768, 828, 1080, 1440],
  /** Full width until the two columns of Hero.astro. */
  sizes: "(min-width: 64rem) min(37rem, 50vw), 100vw",
};

/** Service pages: ServiceHero.astro. Each service has its own `src`. */
export const SERVICE_HERO = {
  widths: [480, 768, 828, 960, 1200],
  /** Full width until the two columns of ServiceHero.astro. */
  sizes: "(min-width: 48rem) min(37rem, 50vw), 100vw",
};
