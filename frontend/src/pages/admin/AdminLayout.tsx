import { Link, Outlet, useLocation } from "react-router-dom";
import { PawPrint, ClipboardList, Layers } from "lucide-react";

export function AdminLayout() {
  const location = useLocation();

  const links = [
    { name: "Pets", path: "/admin/pets", icon: PawPrint },
    { name: "Adoption Requests", path: "/admin/adoptions", icon: ClipboardList },
    { name: "Species & Breeds", path: "/admin/species-breeds", icon: Layers },
  ];

  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col md:flex-row bg-muted/40">
      <aside className="w-full md:w-64 border-r bg-background shrink-0 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Admin Panel</h2>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || (link.path !== "/admin" && location.pathname.startsWith(link.path));
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={18} />
                {link.name}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
