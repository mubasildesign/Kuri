import { Building2, LogOut } from "lucide-react";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "../hooks/AuthProvider";

interface HeaderProps {
  cities: string[];
  activeCity: string;
  onActiveCityChange: (city: string) => void;
  onManageCities: () => void;
  onOpenGuide: () => void;
}

export function Header({
  cities,
  activeCity,
  onActiveCityChange,
  onManageCities,
  onOpenGuide,
}: HeaderProps) {
  const { user, signOut } = useAuth();
  const initial = user?.name.slice(0, 1).toUpperCase() ?? "K";

  return (
    <header className="z-20 flex shrink-0 items-center gap-2 border-b bg-card px-3 py-2.5 sm:gap-3 sm:px-5">
      <SidebarTrigger className="border border-border bg-background text-foreground md:hidden" />
      <img
        src="/kuri-logo.png"
        alt=""
        className="h-7 w-auto object-contain md:hidden"
      />
      <div className="min-w-0 flex-1" />
      <div className="w-40 sm:w-48">
        <ChoiceSelect
          ariaLabel="Active city"
          value={activeCity}
          onValueChange={onActiveCityChange}
          options={cities.map((city) => ({ value: city, label: city }))}
        />
      </div>
      <Button variant="outline" onClick={onManageCities}>
        <Building2 data-icon="inline-start" />
        <span className="hidden sm:inline">Cities</span>
        <span className="sr-only sm:hidden">Manage cities</span>
      </Button>
      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Account menu">
              <Avatar className="size-7">
                <AvatarFallback>{initial}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                {user.name}
                {user.email ? (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                ) : (
                  <span className="block text-xs font-normal text-muted-foreground">
                    Sample workspace
                  </span>
                )}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={onOpenGuide}>Guide</DropdownMenuItem>
              <DropdownMenuItem onClick={onManageCities}>
                Manage cities
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => void signOut()}>
                <LogOut />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
