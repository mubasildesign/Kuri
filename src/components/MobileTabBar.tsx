import {
  LayoutDashboard,
  Map,
  MessageSquareText,
  Search,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ViewId } from "../types";

interface TabItem {
  id: ViewId;
  label: string;
  icon: LucideIcon;
}

const TABS: TabItem[] = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  { id: "discover", label: "Discover", icon: Search },
  { id: "maps", label: "Maps", icon: Map },
  { id: "tracker", label: "Leads", icon: Users },
  { id: "templates", label: "Templates", icon: MessageSquareText },
];

interface MobileTabBarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
}

export function MobileTabBar({ activeView, onNavigate }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-5">
        {TABS.map((tab) => {
          const active = activeView === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="size-5" aria-hidden />
              <span className="leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
