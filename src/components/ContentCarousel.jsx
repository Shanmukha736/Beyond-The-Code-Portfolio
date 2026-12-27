import { useCallback, useMemo, useState } from "react";

function wrappedOffset(itemIndex, activeIndex, total) {
  let offset = itemIndex - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

export function ContentCarousel({ items = [], renderItem, label = "content" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const move = useCallback((step) => {
    if (items.length < 2) return;
    setDirection(step);
    setActiveIndex((current) => (current + step + items.length) % items.length);
  }, [items.length]);

  const select = useCallback((next) => {
    if (next === activeIndex) return;
    const forward = (next - activeIndex + items.length) % items.length;
    setDirection(forward <= items.length / 2 ? 1 : -1);
    setActiveIndex(next);
  }, [activeIndex, items.length]);

  const slides = useMemo(() => items.map((item, itemIndex) => {
    const offset = wrappedOffset(itemIndex, activeIndex, items.length);
    const distance = Math.abs(offset);
    const isActive = offset === 0;
    const visible = distance <= 1;

    return {
      item,
      itemIndex,
      offset,
      isActive,
      style: {
        transform: isActive
          ? "translate3d(-50%, -50%, 100px) rotateY(0deg) scale(1)"
          : `translate3d(calc(-50% + ${offset * 105}%), -50%, -135px) rotateY(${-Math.sign(offset) * 29}deg) scale(.78)`,
        opacity: isActive ? 1 : visible ? .58 : 0,
        zIndex: isActive ? 10 : 5,
        visibility: visible ? "visible" : "hidden",
        pointerEvents: isActive ? "auto" : "none",
        filter: isActive ? "none" : "brightness(.48) saturate(.72)",
      },
    };
  }), [items, activeIndex]);

  if (!items.length) return null;

  return (
    <div className="liquid-carousel" aria-label={`${label} carousel`}>
      <div className="liquid-carousel__stage" aria-live="polite">
        {slides.map(({ item, itemIndex, offset, isActive, style }) => (
          <div
            key={itemIndex}
            className={`liquid-carousel__slide ${isActive ? "is-active" : "is-side"}`}
            data-direction={direction}
            style={style}
            aria-hidden={!isActive}
            inert={!isActive}
          >
            {renderItem(item, itemIndex, !isActive)}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <button className="liquid-carousel__arrow liquid-carousel__arrow--prev" type="button"
            onClick={() => move(-1)} aria-label={`Previous ${label}`}><span aria-hidden="true">‹</span></button>
          <button className="liquid-carousel__arrow liquid-carousel__arrow--next" type="button"
            onClick={() => move(1)} aria-label={`Next ${label}`}><span aria-hidden="true">›</span></button>
          <div className="liquid-carousel__pagination" aria-label={`${label} position`}>
            {items.map((_, dot) => <button key={dot} type="button"
              className={dot === activeIndex ? "is-active" : ""}
              onClick={() => select(dot)} aria-label={`Show ${label} ${dot + 1}`}
              aria-current={dot === activeIndex ? "true" : undefined} />)}
          </div>
        </>
      )}
      <div className="liquid-carousel__count">
        {String(activeIndex + 1).padStart(2, "0")} <span>/</span> {String(items.length).padStart(2, "0")}
      </div>
    </div>
  );
}
