import { Link, useLocation } from "react-router-dom";

export function Sidebar({
  isOpen,
  onToggle,
  collapsed,
  onCollapseToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
  collapsed: boolean;
  onCollapseToggle: () => void;
}) {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: "📊" },
    { path: "/employees", label: "Employees", icon: "👥" },
    { path: "/attendance", label: "Attendance", icon: "📋" },
    { path: "/leaves", label: "Leave Requests", icon: "🏖️" },
    { path: "/payroll", label: "Payroll", icon: "💰" },
    { path: "/recruitment", label: "Recruitment", icon: "🎯" },
    { path: "/performance", label: "Performance", icon: "⭐" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Floating toggle visible when sidebar is closed so user can open it */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed z-40 left-4 top-20 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl transform transition-transform hover:scale-105 md:hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          aria-label="Open sidebar"
        >
          <span className="block h-0.5 w-4 bg-white -translate-y-1" />
          <span className="block h-0.5 w-4 bg-white my-1" />
          <span className="block h-0.5 w-4 bg-white translate-y-1" />
        </button>
      )}
      {/* Sidebar */}
      <aside
        aria-hidden={!isOpen}
        className={`fixed left-0 top-0 h-screen transform bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-2xl transition-all duration-300 md:relative md:translate-x-0 z-30 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "w-20" : "w-64"}`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="relative border-b border-slate-700 px-4 py-4">
              {/* removed in-sidebar toggle per user request */}

            <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
              <h1 className={`text-2xl font-bold text-blue-400 ${collapsed ? 'sr-only' : ''}`}>HRMS</h1>
              <p className={`text-xs text-slate-400 mt-1 ${collapsed ? 'sr-only' : ''}`}>Human Resource Management</p>
              {/* Close button shown on small screens inside the sidebar */}
              <button
                onClick={onToggle}
                className="absolute right-3 top-3 rounded-md bg-slate-700/30 p-1 text-slate-200 md:hidden"
                aria-label="Close sidebar"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-2 py-6">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => {
                      // Close sidebar on mobile when navigating
                      if (window.innerWidth < 768) {
                        onToggle();
                      }
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                      isActive(item.path)
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-slate-300 hover:bg-slate-700/50"
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className={`${collapsed ? 'hidden' : ''}`}>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="border-t border-slate-700 px-4 py-4 flex items-center justify-between">
            <div className={`${collapsed ? 'sr-only' : ''}`}>
              <p className="text-xs text-slate-400">
                {new Date().toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <p className="text-xs text-slate-500 mt-2">© 2025 HR System</p>
            </div>

            <div className="flex items-center gap-2">
              {/* Collapse toggle for larger screens */}
              <button
                onClick={onCollapseToggle}
                className="hidden items-center gap-2 rounded-md bg-slate-700/20 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700/30 md:inline-flex"
              >
                {collapsed ? '➤' : '◀'}
                <span className="hidden sm:inline">{collapsed ? 'Expand' : 'Collapse'}</span>
              </button>

              {/* small label when collapsed */}
              <div className={`${collapsed ? '' : 'hidden'}`}></div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
