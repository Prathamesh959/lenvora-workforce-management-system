import React from "react";

export default function Navbar({ onMenuClick }) {
  const todayStr = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <header className="h-16 bg-surface-container-lowest z-30 flex items-center justify-between px-4 lg:px-8 border-b border-surface-container-high shadow-[0_1px_8px_rgba(0,0,0,0.04)] sticky top-0">
      {/* Left side: Hamburger button + Breadcrumbs + Live Pill */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onMenuClick}
          className="p-1.5 -ml-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low md:hidden"
          aria-label="Open navigation"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium">
          <span className="text-on-surface-variant">Dashboard</span>
          <span className="material-symbols-outlined text-outline-variant text-[14px]">
            chevron_right
          </span>
          <span className="text-on-surface font-semibold">Overview</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary-fixed text-on-secondary-fixed-variant text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
          <span>Live • Today, {todayStr}</span>
        </div>
      </div>

      {/* Right side: Operational status + Notifications + Profile menu */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant text-xs">
          <span className="w-2 h-2 rounded-full bg-secondary"></span>
          <span>Operational</span>
        </div>

        <button
          className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
          title="Notifications"
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface-container-lowest"></span>
        </button>

        <div className="h-5 w-[1px] bg-surface-container-high"></div>

        <div className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[18px]">person</span>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
            expand_more
          </span>
        </div>
      </div>
    </header>
  );
}
