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
        "border-slate-200 bg-white/95",
        mobile ? "w-full border-b" : "hidden h-full border-r lg:block"
      )}
    >
      {!mobile ? (
        <div className="px-5 py-6">
          <p className="text-xl font-black leading-none text-slate-950">FormFlow</p>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-sky-700">Workspace</p>
        </div>
      ) : null}
      <nav className="space-y-1 border-t border-slate-100 p-3">
        {navItems.map((item) => {
          const active = activeView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => navigate(item.view)}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-bold transition",
                active ? "bg-sky-50 text-sky-800 ring-1 ring-sky-100" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              )}
            >
              <span className={active ? "text-sky-700" : "text-slate-400"}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <div className="min-h-screen w-full bg-transparent text-slate-900">
      <div className="grid min-h-screen w-full overflow-hidden lg:grid-cols-[260px_minmax(0,1fr)]">
        <Sidebar />
        <section className="min-w-0">
          <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen((current) => !current)}
              className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-base font-black leading-none text-slate-950">FormFlow</p>
              <p className="text-xs font-semibold text-sky-700">Workspace</p>
            </div>
          </div>
          {sidebarOpen ? <div className="lg:hidden"><Sidebar mobile /></div> : null}
          <main className="min-w-0">{children}</main>
        </section>
      </div>
    </div>
  );
};
