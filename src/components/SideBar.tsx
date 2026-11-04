import { FolderOpen, Play, Settings, Upload } from "lucide-react";
import { ReactNode } from "react";

function SideBar({ children }: { children: ReactNode }) {
  return (
    <div className="drawer lg:drawer-open min-h-screen overflow-hidden bg-base-100">
      <input id="my-drawer-4" type="checkbox" className="drawer-toggle" />

      <div className="drawer-content min-h-screen overflow-y-auto">
        <nav className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-base-300 bg-base-100/95 px-4 backdrop-blur">
          <label
            htmlFor="my-drawer-4"
            aria-label="open sidebar"
            className="btn btn-square btn-ghost lg:hidden"
          >
            <FolderOpen className="size-5" />
          </label>

          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-semibold">Media Uploader</span>
            <span className="text-xs text-base-content/60">BudgetFlix operations</span>
          </div>

          <button className="btn btn-square btn-ghost" type="button" aria-label="settings">
            <Settings className="size-5" />
          </button>
        </nav>

        {children}
      </div>

      <div className="drawer-side is-drawer-close:overflow-visible">
        <label htmlFor="my-drawer-4" aria-label="close sidebar" className="drawer-overlay"></label>
        <aside className="flex min-h-full flex-col border-r border-base-300 bg-base-200 is-drawer-close:w-16 is-drawer-open:w-72">
          <div className="flex h-16 w-full items-center gap-3 border-b border-base-300 px-4">
            <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-content">
              <Play className="size-5 fill-current" />
            </div>
            <div className="min-w-0 is-drawer-close:hidden">
              <div className="truncate text-lg font-bold">BudgetFlix</div>
              <div className="truncate text-xs text-base-content/60">Media pipeline</div>
            </div>
          </div>

          <ul className="menu w-full grow gap-1 p-3">
            <li className="menu-title is-drawer-close:hidden">
              <span>Navigacio</span>
            </li>
            <li>
              <button
                className="active flex min-h-11 items-center gap-3 is-drawer-close:tooltip is-drawer-close:tooltip-right is-drawer-open:justify-start"
                data-tip="Feltoltes"
                type="button"
              >
                <Upload className="size-6 shrink-0" />
                <span className="is-drawer-close:hidden">Feltoltes</span>
              </button>
            </li>
            <li>
              <button
                className="flex min-h-11 items-center gap-3 is-drawer-close:tooltip is-drawer-close:tooltip-right is-drawer-open:justify-start"
                data-tip="Kezeles"
                type="button"
              >
                <FolderOpen className="size-6 shrink-0" />
                <span className="is-drawer-close:hidden">Kezeles</span>
              </button>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default SideBar;
