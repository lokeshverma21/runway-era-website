import { NavLink } from "react-router-dom";
import { CirclePlus, LayoutDashboard, ListOrdered, Shirt } from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/add", label: "Add Product", icon: CirclePlus },
  { to: "/list", label: "Products", icon: Shirt },
  { to: "/orders", label: "Orders", icon: ListOrdered },
];

function Sidebar() {
  return (
    <aside className="sticky top-16 h-[calc(100vh-4rem)] w-16 shrink-0 border-r border-border bg-background md:w-56 lg:w-60">
      <nav aria-label="Admin navigation" className="flex flex-col gap-1.5 p-2.5 md:p-4">
        <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground-subtle md:block">
          Management
        </p>

        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            className={({ isActive }) =>
              `flex items-center justify-center gap-3 rounded-[2px] border px-2.5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] transition-colors md:justify-start md:px-3.5 ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-transparent text-foreground-muted hover:border-border hover:bg-surface-muted hover:text-foreground"
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span className="hidden md:inline truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
