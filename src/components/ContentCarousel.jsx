import { useCallback, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, A11y } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";

function circularDistance(index, activeIndex, total) {
  const direct = Math.abs(index - activeIndex);
  return total > 0 ? Math.min(direct, total - direct) : direct;
}

export function ContentCarousel({ items = [], renderItem, label = "content" }) {
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveSlide = useCallback((swiper) => {
    if (!swiper || swiper.destroyed) return;
    setActiveIndex(swiper.realIndex ?? swiper.activeIndex ?? 0);
  }, []);

  const goTo = useCallback((index) => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;

    if (swiper.params.loop && typeof swiper.slideToLoop === "function") {
      swiper.slideToLoop(index);
    } else {
      swiper.slideTo(index);
    }
  }, []);

  if (!items.length) return null;

  const canNavigate = items.length > 1;
  const shouldLoop = items.length > 2;

  return (
    <div className="liquid-carousel" aria-label={`${label} carousel`}>
      <Swiper
        className="liquid-carousel__swiper"
        modules={[EffectCoverflow, A11y]}
        effect="coverflow"
        centeredSlides
        slidesPerView="auto"
        grabCursor={canNavigate}
        loop={shouldLoop}
        speed={900}
        watchSlidesProgress
        preventClicks={false}
        preventClicksPropagation={false}
        observer
        observeParents
        coverflowEffect={{
          rotate: 34,
          stretch: 0,
          depth: 190,
          modifier: 1.15,
          scale: 0.84,
          slideShadows: false,
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          syncActiveSlide(swiper);
        }}
        onSlideChange={syncActiveSlide}
        onBeforeDestroy={() => {
          swiperRef.current = null;
        }}
        aria-live="polite"
      >
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          const isPreview = !isActive && circularDistance(index, activeIndex, items.length) === 1;

          return (
            <SwiperSlide key={`${label}-${index}`}>
              <div
                className={`liquid-carousel__slide-content ${isActive ? "is-active" : "is-preview"}`}
                aria-hidden={!isActive}
                inert={!isActive}
              >
                {renderItem(item, index, isPreview)}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {canNavigate && (
        <>
          <button
            className="liquid-carousel__arrow liquid-carousel__arrow--prev"
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label={`Previous ${label}`}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            className="liquid-carousel__arrow liquid-carousel__arrow--next"
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label={`Next ${label}`}
          >
            <span aria-hidden="true">›</span>
          </button>

          <div className="liquid-carousel__pagination" aria-label={`${label} position`}>
            {items.map((_, index) => (
              <button
                key={index}
                type="button"
                className={index === activeIndex ? "is-active" : ""}
                onClick={() => goTo(index)}
                aria-label={`Show ${label} ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
        </>
      )}

      <div className="liquid-carousel__count" aria-live="off">
        {String(activeIndex + 1).padStart(2, "0")}
        <span>/</span>
        {String(items.length).padStart(2, "0")}
      </div>
    </div>
  );
}
