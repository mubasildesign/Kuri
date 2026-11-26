import {
  BookOpen,
  Cloud,
  LayoutDashboard,
  Map,
  MessageSquareText,
  Search,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Sidebar as AppSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import type { ViewId } from "../types";

interface NavItem {
  id: ViewId;
  label: string;
  description: string;
  icon: LucideIcon;
}

const PROSPECTING: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Today's work queue",
    icon: LayoutDashboard,
  },
  {
    id: "guide",
    label: "Guide",
    description: "How Kuri works",
    icon: BookOpen,
  },
  {
    id: "discover",
    label: "Discover",
    description: "Find businesses",
    icon: Search,
  },
  {
    id: "maps",
    label: "Maps searches",
    description: "Queries and area sweeps",
    icon: Map,
  },
];

const PIPELINE: NavItem[] = [
  {
    id: "tracker",
    label: "Leads",
    description: "Qualify and follow up",
    icon: Users,
  },
  {
    id: "templates",
    label: "Templates",
    description: "Outreach messages",
    icon: MessageSquareText,
  },
];

interface SidebarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  preview: boolean;
}

function NavGroup({
  label,
  items,
  activeView,
  onNavigate,
}: {
  label: string;
  items: NavItem[];
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  isActive={activeView === item.id}
                  tooltip={item.description}
                  onClick={() => onNavigate(item.id)}
                  className="shadow-none focus-visible:shadow-none focus-visible:ring-0"
                >
                  <Icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function CollapseButton() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  return (
    <SidebarTrigger
      title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="shrink-0 border border-sidebar-border bg-sidebar text-sidebar-foreground"
    />
  );
}

export function Sidebar({ activeView, onNavigate, preview }: SidebarProps) {
  return (
    <AppSidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center gap-1 group-data-[collapsible=icon]:justify-center">
        <div className="flex min-w-0 flex-1 items-center px-1 group-data-[collapsible=icon]:hidden">
          <img
            src="/kuri-logo.png"
            alt="Kuri"
            className="h-8 w-auto object-contain"
          />
        </div>
        <CollapseButton />
      </SidebarHeader>
      <SidebarContent>
        <NavGroup
          label="Prospecting"
          items={PROSPECTING}
          activeView={activeView}
          onNavigate={onNavigate}
        />
        <NavGroup
          label="Pipeline"
          items={PIPELINE}
          activeView={activeView}
          onNavigate={onNavigate}
        />
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        <div className="flex items-start gap-2 px-2 py-1 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          <Cloud className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p>
            {preview ? "Local preview" : "Synced to your account"}
            <span className="block text-muted-foreground">
              {preview
                ? "Sample leads, nothing is saved"
                : "Private to this login"}
            </span>
          </p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </AppSidebar>
  );
}
