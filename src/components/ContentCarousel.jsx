import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** A reusable liquid-glass card stack: scroll depth + morph-on-hover + drag-to-advance. */
export function ContentCarousel({ items = [], renderItem, label = "content", section = "default" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const stageRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const total = items.length;
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const stackY = useTransform(scrollYProgress, [0, .5, 1], [22, 0, -18]);
  const stackRotate = useTransform(scrollYProgress, [0, .5, 1], [1.2, 0, -1.2]);

  const goTo = useCallback((next, dir) => {
    if (total < 2) return;
    setDirection(dir);
    setExpanded(false);
    setActiveIndex((next + total) % total);
  }, [total]);

  const swipeAway = (_, info) => {
    if (Math.abs(info.offset.x) > 85 || Math.abs(info.velocity.x) > 620) {
      const dir = info.offset.x < 0 ? 1 : -1;
      goTo(activeIndex + dir, dir);
    }
  };

  if (!total) return null;
  const secondIndex = (activeIndex + 1) % total;
  const thirdIndex = (activeIndex + 2) % total;
  const transition = reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 25, mass: .85 };

  return (
    <div className={`liquid-carousel swipe-stack swipe-stack--${section}`} aria-label={`${label} card stack`}>
      <motion.div ref={stageRef} className={`liquid-carousel__stage swipe-stack__stage${expanded ? " is-expanded" : ""}`} style={reduceMotion ? undefined : { y: stackY, rotateX: stackRotate }}>
        {total > 2 && <motion.div className="swipe-stack__back swipe-stack__back--third" key={`third-${thirdIndex}`} initial={false} animate={{ y: 42, scale: .91, rotate: direction * -1.1, opacity: .48 }} transition={transition} aria-hidden="true">{renderItem(items[thirdIndex], thirdIndex, true)}</motion.div>}
        {total > 1 && <motion.div className="swipe-stack__back swipe-stack__back--second" key={`second-${secondIndex}`} initial={false} animate={{ y: 22, scale: .955, rotate: direction * .65, opacity: .72 }} transition={transition} aria-hidden="true">{renderItem(items[secondIndex], secondIndex, true)}</motion.div>}
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            className="swipe-stack__front"
            key={activeIndex}
            custom={direction}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: direction * 75, y: 18, rotate: direction * 5, scale: .94 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -230, y: 24, rotate: direction * -12, scale: .9 }}
            transition={transition}
            drag={total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={.82}
            onDragEnd={swipeAway}
            onHoverStart={() => setExpanded(true)}
            onHoverEnd={() => setExpanded(false)}
            onFocus={() => setExpanded(true)}
            onBlur={() => setExpanded(false)}
            whileTap={{ scale: .985, cursor: "grabbing" }}
            aria-label={`${label} ${activeIndex + 1} of ${total}`}
          >
            <motion.div className="swipe-stack__morph-shell" animate={expanded && !reduceMotion ? { y: -5, scale: 1.012 } : { y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 210, damping: 22 }}>
              {renderItem(items[activeIndex], activeIndex, false)}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {total > 1 && <>
        <button className="liquid-carousel__arrow liquid-carousel__arrow--prev" type="button" onClick={() => goTo(activeIndex - 1, -1)} aria-label={`Previous ${label}`}><span aria-hidden="true">‹</span></button>
        <button className="liquid-carousel__arrow liquid-carousel__arrow--next" type="button" onClick={() => goTo(activeIndex + 1, 1)} aria-label={`Next ${label}`}><span aria-hidden="true">›</span></button>
        <div className="swipe-stack__control-row">
          <div className="liquid-carousel__pagination" aria-label={`${label} position`}>
            {items.map((_, index) => <button key={index} type="button" className={index === activeIndex ? "is-active" : ""} onClick={() => goTo(index, index > activeIndex ? 1 : -1)} aria-label={`Show ${label} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} />)}
          </div>
          <div className="liquid-carousel__count" aria-live="off">{String(activeIndex + 1).padStart(2, "0")}<span>/</span>{String(total).padStart(2, "0")}</div>
        </div>
      </>}
    </div>
  );
}
