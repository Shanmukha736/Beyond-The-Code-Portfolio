import { useCallback, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function ContentCarousel({ items = [], renderItem, label = "content" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const total = items.length;

  const goTo = useCallback((next, dir) => {
    if (total < 2) return;
    setDirection(dir);
    setActiveIndex((next + total) % total);
  }, [total]);

  const swipeAway = (event, info) => {
    const threshold = 75;
    if (Math.abs(info.offset.x) > threshold || Math.abs(info.velocity.x) > 550) {
      goTo(activeIndex + (info.offset.x < 0 ? 1 : -1), info.offset.x < 0 ? 1 : -1);
    }
  };

  if (!total) return null;
  const nextIndex = (activeIndex + 1) % total;
  const thirdIndex = (activeIndex + 2) % total;

  return (
    <div className="liquid-carousel swipe-stack" aria-label={`${label} card stack`}>
      <div className="liquid-carousel__stage swipe-stack__stage">
        {total > 2 && <motion.div className="swipe-stack__back swipe-stack__back--third" key={`third-${thirdIndex}`} animate={{ y: 27, scale: .925 }} transition={{ duration: reduceMotion ? 0 : .45 }} aria-hidden="true">{renderItem(items[thirdIndex], thirdIndex, true)}</motion.div>}
        {total > 1 && <motion.div className="swipe-stack__back swipe-stack__back--second" key={`second-${nextIndex}`} animate={{ y: 14, scale: .965 }} transition={{ duration: reduceMotion ? 0 : .45 }} aria-hidden="true">{renderItem(items[nextIndex], nextIndex, true)}</motion.div>}
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            className="swipe-stack__front"
            key={activeIndex}
            custom={direction}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: direction * 34, y: 8, rotate: direction * 2.5, scale: .975 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -170, y: 12, rotate: direction * -9, scale: .94 }}
            transition={{ type: "spring", stiffness: 260, damping: 27, mass: .8 }}
            drag={total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={.72}
            onDragEnd={swipeAway}
            whileHover={reduceMotion ? undefined : { y: -3, scale: 1.008 }}
            whileTap={{ scale: .99 }}
            aria-label={`${label} ${activeIndex + 1} of ${total}`}
          >
            {renderItem(items[activeIndex], activeIndex, false)}
          </motion.div>
        </AnimatePresence>
      </div>

      {total > 1 && <>
        <button className="liquid-carousel__arrow liquid-carousel__arrow--prev" type="button" onClick={() => goTo(activeIndex - 1, -1)} aria-label={`Previous ${label}`}><span aria-hidden="true">‹</span></button>
        <button className="liquid-carousel__arrow liquid-carousel__arrow--next" type="button" onClick={() => goTo(activeIndex + 1, 1)} aria-label={`Next ${label}`}><span aria-hidden="true">›</span></button>
        <div className="liquid-carousel__pagination" aria-label={`${label} position`}>
          {items.map((_, index) => <button key={index} type="button" className={index === activeIndex ? "is-active" : ""} onClick={() => goTo(index, index > activeIndex ? 1 : -1)} aria-label={`Show ${label} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} />)}
        </div>
      </>}
      <div className="liquid-carousel__count" aria-live="off">{String(activeIndex + 1).padStart(2, "0")}<span>/</span>{String(total).padStart(2, "0")}</div>
    </div>
  );
}
