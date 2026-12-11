export interface BannerSlide {
  src: string;
  alt: string;
  poster: boolean;
}

export const bannerSlideLimit = 12;

const gallery = [
  { src: "/images/cam-van-hotline.webp", alt: "Poster hộ chiếu online toàn quốc, hotline Cẩm Vân 0379 672 661", poster: true },
  { src: "/images/cam-van-huong-dan.webp", alt: "Poster hướng dẫn cấp mới và cấp lại hộ chiếu, hotline Cẩm Vân 0379 672 661", poster: true },
  { src: "/images/cam-van-passport.webp", alt: "Bìa hộ chiếu phổ thông Việt Nam màu xanh", poster: false },
];

export function legacyBannerSlides(image: string, alt: string): BannerSlide[] {
  return [{ src: image, alt, poster: gallery.some((item) => item.src === image && item.poster) },
    ...gallery.filter((item) => item.src !== image)];
}
