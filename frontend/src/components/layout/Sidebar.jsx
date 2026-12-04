import React from "react";

const navigationItems = [
  { name: "Dashboard", href: "#dashboard", icon: "dashboard", current: true },
  { name: "Employees", href: "#employees", icon: "badge", current: false },
  { name: "Departments", href: "#departments", icon: "domain", current: false },
  { name: "Attendance", href: "#attendance", icon: "schedule", current: false },
  { name: "Leave Management", href: "#leave", icon: "event_available", current: false },
  { name: "Notifications", href: "#notifications", icon: "notifications", current: false, badge: "4" },
  { name: "Audit Logs", href: "#audit", icon: "history", current: false },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-primary/40 backdrop-blur-xs md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-surface-container-lowest z-40 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-r border-surface-container-high transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-surface-container-high">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center font-bold text-on-primary text-sm shadow-xs">
                LV
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-primary leading-tight">
                  Lenvora
                </span>
                <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-medium">
                  Workforce OS
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="p-1 rounded text-on-surface-variant hover:text-on-surface md:hidden"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Nav list */}
          <div className="px-4 py-3">
            <span className="px-2 font-semibold text-[11px] uppercase tracking-wider text-outline block mb-2">
              Main Navigation
            </span>

            <nav className="flex flex-col gap-1">
              {navigationItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                    item.current
                      ? "bg-primary-container text-on-primary font-semibold shadow-xs"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[18px]">
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>

                  {item.current && (
                    <div className="w-1.5 h-1.5 rounded-full bg-secondary"></div>
                  )}

                  {item.badge && !item.current && (
                    <span className="bg-secondary-container text-on-secondary-container text-[11px] font-bold px-1.5 py-0.5 rounded">
                      {item.badge}
                    </span>
                  )}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Footer User Info */}
        <div className="p-4 bg-surface-container-lowest border-t border-surface-container-high">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary text-xs font-semibold tracking-wider">
                AS
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-on-surface leading-tight truncate">
                  Alex Sharma
                </span>
                <span className="text-[11px] text-on-surface-variant truncate">
                  HR Administrator
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded transition-colors"
                title="Settings"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">settings</span>
              </button>
              <button
                className="p-1 text-on-surface-variant hover:text-error hover:bg-error-container/40 rounded transition-colors"
                title="Sign out"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
