"use client";

import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import Link from "next/link";
import Image, { getImageProps } from "next/image";

import { WEB_URL } from "@/config/config.mjs";
import { usePathname } from "next/navigation";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import styles from "./banner.module.css";

const DESKTOP_MQ = "(min-width: 992px)";
const MOBILE_MQ = "(max-width: 991px)";

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(undefined);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function getHeroImageSets(desktopSrc, mobileSrc, alt) {
  const desktop = desktopSrc
    ? getImageProps({
        src: desktopSrc,
        alt,
        width: 1920,
        height: 810,
        sizes: "56vw",
        quality: 75,
      })
    : null;

  const mobile = mobileSrc || desktopSrc
    ? getImageProps({
        src: mobileSrc || desktopSrc,
        alt,
        width: 500,
        height: 509,
        sizes: "100vw",
        quality: 75,
      })
    : null;

  return { desktop, mobile };
}

function HeroArtDirectedImage({
  desktopSrc,
  mobileSrc,
  alt,
  priority = false,
  className,
}) {
  const { desktop, mobile } = getHeroImageSets(desktopSrc, mobileSrc, alt);
  if (!desktop && !mobile) return null;

  const desktopSrcSet = desktop?.props?.srcSet;
  const {
    srcSet: mobileSrcSet,
    fetchPriority: _fetchPriority,
    loading: _loading,
    ...imgProps
  } = mobile?.props || desktop.props;

  return (
    <picture>
      {desktopSrcSet && (
        <source media={DESKTOP_MQ} srcSet={desktopSrcSet} sizes="56vw" />
      )}
      {mobileSrcSet && (
        <source media={MOBILE_MQ} srcSet={mobileSrcSet} sizes="100vw" />
      )}
      <img
        {...imgProps}
        alt={alt}
        className={className}
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}

function HeroImagePreload({ desktopSrc, mobileSrc, alt }) {
  const { desktop, mobile } = getHeroImageSets(desktopSrc, mobileSrc, alt);
  const desktopSrcSet = desktop?.props?.srcSet;
  const mobileSrcSet = mobile?.props?.srcSet;

  return (
    <>
      {desktopSrcSet && (
        <link
          rel="preload"
          as="image"
          imageSrcSet={desktopSrcSet}
          imageSizes="56vw"
          media={DESKTOP_MQ}
          fetchPriority="high"
        />
      )}
      {mobileSrcSet && (
        <link
          rel="preload"
          as="image"
          imageSrcSet={mobileSrcSet}
          imageSizes="100vw"
          media={MOBILE_MQ}
          fetchPriority="high"
        />
      )}
    </>
  );
}


const getYouTubeEmbedUrl = (url) => {
  if (!url) return "";
  let videoId = "";
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/,
  );
  if (match && match[1]) {
    videoId = match[1];
  }
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&rel=0&enablejsapi=1`
    : url;
};

export default function HeroSlider({ data, slug, classname='' }) {
  const isMobileViewport = useIsMobileViewport();
  const swiperRef = useRef(null);
  const youtubePlayersRef = useRef(new Map());
  const pendingYouTubeInitRef = useRef([]);
  const activeSlideIndexRef = useRef(null);
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const currentPage = pathParts[1];
  const currentSlug = pathParts[2];

  const isDepartmentPage = currentPage === "department" && true;

  const bannerData = data?.length
    ? data
    : [
      {
        id: 1,
        title: "No Data Found",
        desc: "",
        linked_text: "",
        url: "about-us",
        desktop_banner: "/images/home-page/placeholder-banner.png",
        mobile_banner: "/images/home-page/mobile-main-banner.png",
      },
    ];

  const slideHasVideo = (slide) =>
    isMobileViewport === true
      ? Boolean(slide?.mobile_video)
      : Boolean(slide?.video_url || slide?.desktop_video);

  const advanceFromVideo = (slideIndex) => {
    const swiper = swiperRef.current;
    if (!swiper) return;

    const activeIndex =
      typeof swiper.realIndex === "number"
        ? swiper.realIndex
        : swiper.activeIndex;

    if (activeIndex === slideIndex) {
      swiper.slideNext();
    }
  };

  const syncSwiperAutoplay = (swiper) => {
    if (!swiper) return;

    const activeIndex =
      typeof swiper.realIndex === "number"
        ? swiper.realIndex
        : swiper.activeIndex;
    const activeSlide = bannerData[activeIndex];
    const hasVideo = slideHasVideo(activeSlide);
    const slideChanged = activeSlideIndexRef.current !== activeIndex;
    activeSlideIndexRef.current = activeIndex;

    const activeSlideElement =
      swiper.slides?.[swiper.activeIndex] ||
      swiper.el?.querySelector(".swiper-slide-active");

    swiper.el?.querySelectorAll("video").forEach((video) => {
      const isActiveVideo = activeSlideElement?.contains(video);

      if (isActiveVideo) {
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";

        const startVideo = () => {
          if (!activeSlideElement?.contains(video)) return;

          if (slideChanged) {
            try {
              video.currentTime = 0;
            } catch (_) {}
          }

          video.play().catch(() => {});
        };

        if (video.readyState >= 1) {
          startVideo();
        } else {
          video.load();
          video.addEventListener("loadedmetadata", startVideo, { once: true });
          video.addEventListener("canplay", startVideo, { once: true });
        }
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch (_) {}
      }
    });

    if (hasVideo) {
      swiper.autoplay?.stop();

      const youtubePlayer = youtubePlayersRef.current.get(activeIndex);
      if (youtubePlayer?.playVideo) {
        if (slideChanged) {
          youtubePlayer.seekTo?.(0, true);
        }
        youtubePlayer.playVideo();
      }
    } else if (swiper.autoplay && !swiper.autoplay.running) {
      swiper.autoplay.start();
    }

    youtubePlayersRef.current.forEach((youtubePlayer, slideIndex) => {
      if (slideIndex !== activeIndex) {
        youtubePlayer.pauseVideo?.();
        youtubePlayer.seekTo?.(0, true);
      }
    });
  };

  const initializeYouTubePlayer = (iframe, slideIndex) => {
    if (!iframe) return;

    if (!window.YT?.Player) {
      pendingYouTubeInitRef.current.push(() =>
        initializeYouTubePlayer(iframe, slideIndex),
      );
      return;
    }

    if (youtubePlayersRef.current.has(slideIndex)) return;

    const player = new window.YT.Player(iframe, {
      events: {
        onReady: (event) => {
          youtubePlayersRef.current.set(slideIndex, event.target);
          event.target.mute();

          if (swiperRef.current?.realIndex === slideIndex) {
            event.target.seekTo?.(0, true);
            event.target.playVideo();
          } else {
            event.target.pauseVideo?.();
            event.target.seekTo?.(0, true);
          }
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.ENDED) {
            advanceFromVideo(slideIndex);
          }
        },
      },
    });

    youtubePlayersRef.current.set(slideIndex, player);
  };

  useEffect(() => {
    if (window.YT?.Player) {
      pendingYouTubeInitRef.current.splice(0).forEach((initialize) => initialize());
      return undefined;
    }

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      pendingYouTubeInitRef.current.splice(0).forEach((initialize) => initialize());
    };

    return () => {
      window.onYouTubeIframeAPIReady =
        previousCallback || undefined;
      youtubePlayersRef.current.forEach((player) => player.destroy?.());
      youtubePlayersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    if (isMobileViewport !== undefined && swiperRef.current) {
      syncSwiperAutoplay(swiperRef.current);
    }
  }, [isMobileViewport]);

  return (
    <>
     <div className={`homeSlider ${classname}`}>
       {bannerData[0] &&
         !bannerData[0].video_url &&
         !bannerData[0].desktop_video &&
         !bannerData[0].mobile_video && (
           <HeroImagePreload
             desktopSrc={bannerData[0].desktop_banner}
             mobileSrc={bannerData[0].mobile_banner}
             alt={
               bannerData[0].title
                 ? String(bannerData[0].title).replace(/<[^>]+>/g, "")
                 : "Banner"
             }
           />
         )}
       <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        navigation={false}
        pagination={{
          clickable: true,
        }}
        loop={true}
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
         onSwiper={(swiper) => {
           swiperRef.current = swiper;
           syncSwiperAutoplay(swiper);
         }}
         onSlideChange={(swiper) => syncSwiperAutoplay(swiper)}
         onSlideChangeTransitionEnd={(swiper) => {
           syncSwiperAutoplay(swiper);
           window.setTimeout(() => syncSwiperAutoplay(swiper), 100);
         }}
         onRealIndexChange={(swiper) => syncSwiperAutoplay(swiper)}
        className={styles.swiperContainer}
      >
        {bannerData.map((slide, index) => {
          const isFirstSlide = index === 0;
          const slideAlt = slide.title
            ? String(slide.title).replace(/<[^>]+>/g, "")
            : "Banner";
          const hasDesktopVideo = Boolean(slide.video_url || slide.desktop_video);
          const showDesktopIframe =
            Boolean(slide.video_url) && isMobileViewport === false;
          const showDesktopFileVideo =
            !slide.video_url &&
            Boolean(slide.desktop_video) &&
            isMobileViewport === false;
          const showMobileVideo =
            Boolean(slide.mobile_video) && isMobileViewport === true;
          const showHeroImage =
            !hasDesktopVideo ||
            (isMobileViewport === true && !slide.mobile_video);

          return(
            <SwiperSlide key={slide.id} className={styles.slide}>
            <div className={styles.bannerGrid}>
              {/* Left Content */}
              <div className={styles.bannerLeft}>
                <div className={`departBanner ${styles.bannerOverlay}`}>
                  <div className="containerMD">
                    <div className={`departtext ${styles.bannerContent}`}>
                      {isDepartmentPage && (
                        <span className={styles.bannerSmall}>
                          Department of
                        </span>
                      )}

                      <h3
                        className={styles.bannerContentH1}
                        dangerouslySetInnerHTML={{ __html: slide.title }}
                      // data-aos="fade-right"
                      // data-aos-delay="0"
                      />

                      <p
                        className={styles.bannerContentP}
                      // data-aos="fade-right"
                      // data-aos-delay="200"
                      >
                        {slide.desc}
                      </p>

                      {slide.url && (
                        <Link
                          href={`${slug
                              ? WEB_URL + "department/" + slug + slide.url
                              : WEB_URL + slide.url
                            }`}
                          className={`${styles.bannerContentA} bannerBtn`}
                        // data-aos="fade-right"
                        // data-aos-delay="300"
                        >
                          {slide.linked_text}

                          <Image
                            src="/images/home-page/jss_bannerIcon.svg"
                            alt="visit icons"
                            width={22}
                            height={22}
                            className={styles.iconSpacing}
                            priority
                            fetchPriority="high"
                          />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Image / Video */}
              <div className={styles.bannerRight}>
                {showDesktopIframe && (
                    <iframe
                      id={`banner-youtube-${slide.id ?? index}`}
                      src={getYouTubeEmbedUrl(slide.video_url)}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      onLoad={(event) =>
                        initializeYouTubePlayer(event.currentTarget, index)
                      }
                      className={styles.desktopBanner}
                      style={{
                        width: "100%",
                        pointerEvents: "none",
                      }}
                      loading={isFirstSlide ? "eager" : "lazy"}
                    />
                )}
                {showDesktopFileVideo && (
                    <video
                      poster={slide.desktop_banner}
                      src={slide.desktop_video}
                      autoPlay
                      muted
                      playsInline
                      onEnded={() => advanceFromVideo(index)}
                      onLoadedData={(event) => {
                        if (event.currentTarget.closest(".swiper-slide-active")) {
                          event.currentTarget.play().catch(() => {});
                        }
                      }}
                      onCanPlay={(event) => {
                        if (event.currentTarget.closest(".swiper-slide-active")) {
                          event.currentTarget.play().catch(() => {});
                        }
                      }}
                      className={styles.desktopBanner}
                      width={1920}
                      height={810}
                      style={{
                        width: "100%",
                        objectFit: "cover",
                      }}
                      preload={isFirstSlide ? "metadata" : "none"}
                    />
                )}
                {showHeroImage && (slide.desktop_banner || slide.mobile_banner) && (
                    <HeroArtDirectedImage
                      desktopSrc={slide.desktop_banner}
                      mobileSrc={slide.mobile_banner}
                      alt={slideAlt}
                      priority
                      loading="eager"
                      className={styles.heroBanner}
                    />
                )}
              </div>
            </div>

            {showMobileVideo && (
              <video
                src={slide.mobile_video}
                autoPlay
                muted
                playsInline
                onEnded={() => advanceFromVideo(index)}
                onLoadedData={(event) => {
                  if (event.currentTarget.closest(".swiper-slide-active")) {
                    event.currentTarget.play().catch(() => {});
                  }
                }}
                onCanPlay={(event) => {
                  if (event.currentTarget.closest(".swiper-slide-active")) {
                    event.currentTarget.play().catch(() => {});
                  }
                }}
                className={styles.mobileBanner}
                width={500}
                height={509}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                preload={isFirstSlide ? "metadata" : "none"}
              />
            )}
            <div className={styles.mobileContent}>
              <div className={`departBanner ${styles.bannerOverlay}`}>
                <div className="container">
                  <div className={`departtext ${styles.bannerContent}`}>
                    {isDepartmentPage && (
                      <span className={styles.bannerSmall}>Department of</span>
                    )}

                    <h3
                      className={styles.bannerContentH1}
                      dangerouslySetInnerHTML={{ __html: slide.title }}
                    // data-aos="fade-right"
                    // data-aos-delay="0"
                    />

                    <p
                      className={styles.bannerContentP}
                    // data-aos="fade-right"
                    // data-aos-delay="200"
                    >
                      {slide.desc}
                    </p>

                    {slide.url && (
                      <Link
                        href={`${slug
                            ? WEB_URL + "department/" + slug + slide.url
                            : WEB_URL + slide.url
                          }`}
                        className={`${styles.bannerContentA} bannerBtn`}
                      // data-aos="fade-right"
                      // data-aos-delay="300"
                      >
                        {slide.linked_text}

                        <Image
                          src="/images/home-page/jss_bannerIcon.svg"
                          alt="visit icons"
                          width={22}
                          height={22}
                          className={styles.iconSpacing}
                          priority
                          fetchPriority="high"
                        />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
          )
        })}
      </Swiper>

     </div>
    </>
  );
}
