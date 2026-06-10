import { useState, type ReactNode } from "react";
import { BarChart3, ClipboardList, FilePlus2, LayoutDashboard, Menu, X } from "lucide-react";
import { cn } from "../../lib/utils";
import type { View } from "../../app/App";

const navItems: { view: View; label: string; icon: ReactNode }[] = [
  { view: "dashboard", label: "All forms", icon: <LayoutDashboard className="h-4 w-4" /> },
  { view: "builder", label: "Form builder", icon: <FilePlus2 className="h-4 w-4" /> },
  { view: "responses", label: "Responses", icon: <ClipboardList className="h-4 w-4" /> },
  { view: "analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
];

export const AppShell = ({
  children,
  activeView,
  onNavigate,
}: {
  children: ReactNode;
  activeView: View;
  onNavigate: (view: View) => void;
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = (view: View) => {
    onNavigate(view);
    setSidebarOpen(false);
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={cn(
        "border-neutral-700 bg-[#2e302d]",
        mobile ? "w-full border-b" : "hidden h-full border-r lg:block"
      )}
    >
      {!mobile ? (
        <div className="flex items-start justify-between px-5 py-5">
          <p className="text-base font-black leading-none text-white">FormFlow</p>
        </div>
      ) : null}
      <nav className="space-y-1 border-t border-neutral-700 py-3">
        {navItems.map((item) => {
          const active = activeView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => navigate(item.view)}
              className={cn(
                "flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm font-bold transition",
                active ? "bg-[#242521] text-white" : "text-neutral-200 hover:bg-[#282a26] hover:text-white"
              )}
            >
              <span className={active ? "text-white" : "text-lime-100"}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <div className="min-h-screen w-full bg-[#171715] text-neutral-100">
      <div className="grid min-h-screen w-full overflow-hidden border-neutral-800 bg-[#11110f] shadow-2xl shadow-black/30 lg:grid-cols-[240px_minmax(0,1fr)]">
        <Sidebar />
        <section className="min-w-0 bg-[#11110f]">
          <div className="flex items-center gap-3 border-b border-neutral-800 bg-[#2b2c28] px-4 py-3 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen((current) => !current)}
              className="rounded-md border border-neutral-700 p-2 text-neutral-100 hover:bg-neutral-800"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-base font-black leading-none text-white">FormFlow</p>
              <p className="text-xs font-semibold text-lime-100">Admin panel</p>
            </div>
          </div>
          {sidebarOpen ? <div className="lg:hidden"><Sidebar mobile /></div> : null}
          <main className="min-w-0">{children}</main>
        </section>
      </div>
    </div>
  );
};
