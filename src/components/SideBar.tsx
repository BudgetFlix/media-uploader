import { FolderOpen, Menu, Play, Upload } from "lucide-react";
import { ReactNode, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

const navItems = [
  { to: "/", label: "Upload", icon: Upload, end: true },
  { to: "/jobs", label: "Jobs", icon: FolderOpen, end: false },
];

function SideBar({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const currentSection = pathname === "/jobs" ? "Jobs" : "Upload";

  return (
    <div className="drawer lg:drawer-open min-h-screen bg-base-200">
      <input
        id="app-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={drawerOpen}
        onChange={(event) => setDrawerOpen(event.target.checked)}
      />

      <div className="drawer-content flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-base-300 bg-base-100/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              className="btn btn-square btn-ghost btn-sm lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              aria-controls="app-drawer"
              aria-expanded={drawerOpen}
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-base-content">
                {currentSection}
              </p>
              <p className="hidden truncate text-xs text-base-content/60 sm:block">
                BudgetFlix media pipeline
              </p>
            </div>
          </div>

          <ThemeToggle />
        </header>

        <div className="flex-1">{children}</div>
      </div>

      <div className="drawer-side z-30">
        <label
          htmlFor="app-drawer"
          aria-label="Close navigation"
          className="drawer-overlay"
        ></label>
        <aside className="flex min-h-full w-64 flex-col border-r border-base-300 bg-base-100">
          <div className="flex h-14 items-center gap-2.5 border-b border-base-300 px-4">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-content">
              <Play className="size-4 fill-current" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight">
                BudgetFlix
              </div>
              <div className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-base-content/50">
                Media pipeline
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3" aria-label="Primary navigation">
            <p className="px-2.5 pb-2 pt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-base-content/50">
              Workspace
            </p>
            <ul className="space-y-1">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                      }`
                    }
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}

export default SideBar;
