import { useState } from 'react';

/**
 * Interactive card deck inspired by Componentry's OrbitCardStack.
 * Collapses into a tight angled stack at rest, fans outward on hover,
 * and lifts the hovered/active card above the rest.
 */
export default function OrbitCardStack({
  items = [],
  defaultActiveIndex = 0,
  spread = 168,
  lift = 34,
  onActiveChange,
}) {
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isDeckHovered, setIsDeckHovered] = useState(false);

  const count = items.length;
  const center = (count - 1) / 2;

  function selectCard(idx) {
    setActiveIndex(idx);
    onActiveChange?.(items[idx], idx);
  }

  return (
    <div className="w-full">
      {/* Desktop / Tablet: Interactive Fanned Orbit Stack */}
      <div
        className="hidden md:flex relative w-full h-[380px] items-center justify-center select-none"
        onMouseEnter={() => setIsDeckHovered(true)}
        onMouseLeave={() => {
          setIsDeckHovered(false);
          setHoveredIndex(null);
        }}
      >
        {items.map((item, idx) => {
          const offsetFromCenter = idx - center;
          const isHovered = hoveredIndex === idx;
          const isActive = activeIndex === idx;

          // Collapsed stack: tight offset + gentle fan angle; Expanded: wide spread
          const translateX = isDeckHovered
            ? offsetFromCenter * spread
            : offsetFromCenter * 22;

          const rotateDeg = isDeckHovered
            ? offsetFromCenter * 2.5
            : offsetFromCenter * 3.5;

          const translateY = isHovered
            ? -lift
            : isDeckHovered
              ? Math.abs(offsetFromCenter) * 6
              : Math.abs(offsetFromCenter) * 4;

          const zIndex = isHovered
            ? count + 10
            : isActive
              ? count + 5
              : count - Math.round(Math.abs(idx - activeIndex));

          return (
            <div
              key={item.stage || idx}
              onMouseEnter={() => {
                setHoveredIndex(idx);
                selectCard(idx);
              }}
              onFocus={() => {
                setIsDeckHovered(true);
                setHoveredIndex(idx);
                selectCard(idx);
              }}
              onClick={() => selectCard(idx)}
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectCard(idx);
                }
              }}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg)`,
                zIndex,
                backgroundColor: item.surface || '#FFFFFF',
                transition:
                  'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease-out, border-color 200ms ease-out',
              }}
              className={`absolute w-[280px] lg:w-[300px] h-[270px] rounded-[12px] border p-6 flex flex-col justify-start cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#013626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F3] ${
                isHovered || isActive
                  ? 'border-[#013626]/60 shadow-[0_20px_40px_-14px_rgba(1,54,38,0.18)]'
                  : 'border-[#D8D5CE] shadow-[0_8px_20px_-8px_rgba(28,28,24,0.10)]'
              }`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ll-mono text-[13px] leading-[18px] text-[#013626] font-medium">
                    {item.stage}
                  </span>
                  {item.stat && (
                    <span className="font-ll-mono text-[11px] leading-[16px] text-[#414944] bg-white/80 border border-[#D8D5CE] px-2 py-0.5 rounded-[4px]">
                      {item.stat}
                    </span>
                  )}
                </div>
                <h3 className="text-[20px] leading-[26px] tracking-[-0.2px] font-semibold text-[#1C1C18]">
                  {item.title}
                </h3>
                <p className="text-[15px] leading-[22px] text-[#414944] text-pretty">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile: Clean Stacked Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {items.map((item, idx) => (
          <article
            key={item.stage || idx}
            style={{ backgroundColor: item.surface || '#FFFFFF' }}
            className="text-left rounded-[12px] border border-[#D8D5CE] p-6 flex flex-col gap-3 shadow-[0_1px_2px_rgba(28,28,24,0.04)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-ll-mono text-[13px] text-[#013626] font-medium">
                {item.stage}
              </span>
              {item.stat && (
                <span className="font-ll-mono text-[11px] text-[#414944] bg-white/80 border border-[#D8D5CE] px-2 py-0.5 rounded-[4px]">
                  {item.stat}
                </span>
              )}
            </div>
            <h3 className="text-[20px] leading-[26px] font-semibold text-[#1C1C18]">
              {item.title}
            </h3>
            <p className="text-[15px] leading-[22px] text-[#414944]">{item.desc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
