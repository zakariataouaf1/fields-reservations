import React from "react";
import { Link, Outlet } from "react-router-dom";
import { Crown, Bell, Mail, Menu, ChevronDown } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "../context/authContext";

export default function Layout() {
  const { user, loading } = useAuth();
  const hasRole = (roleName) =>
    user?.roles?.some((role) => role.name === roleName);

  if (loading) return null; // avoids flicker before user is loaded

  console.log(user);
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between h-16 px-4">
          {/* Left section */}
          <div className="flex items-center space-x-6">
            <Crown className="h-6 w-6 text-emerald-600 hover:text-emerald-700 transition-colors" />
            {!hasRole("admin") && !hasRole("pitch_owner") ? (
              ""
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600"
                  >
                    <span>My Dashboards</span>
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="shadow-lg">
                  {hasRole("admin") && (
                    <DropdownMenuItem asChild>
                      <Link to="/tournaments" className="hover:bg-emerald-50">
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    {hasRole("pitch_owner") && (
                      <DropdownMenuItem asChild>
                        <Link
                          to="/owner-dashboard"
                          className="hover:bg-emerald-50"
                        >
                          Owner Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <NavigationMenu>
              <NavigationMenuList className="space-x-2">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      to="/"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                    >
                      Home
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      to="/matches"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                    >
                      Matches
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600"
                    >
                      <span>Competitions</span>
                      <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-25 shadow-lg">
                    <DropdownMenuItem asChild>
                      <Link to="/tournaments" className="hover:bg-emerald-50">
                        Tournaments
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/leagues" className="hover:bg-emerald-50">
                        Leagues
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      to="/pitches"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                    >
                      Pitches
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      to="/news"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                    >
                      News
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600"
                    >
                      <span>Help</span>
                      <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-25 shadow-lg">
                    <DropdownMenuItem asChild>
                      <Link to="/help" className="hover:bg-emerald-50">
                        Help
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/leagues" className="hover:bg-emerald-50">
                        FAQ
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              className="hidden sm:flex items-center space-x-2 text-emerald-600 hover:bg-emerald-50"
            >
              <Crown className="h-5 w-5" />
              <span className="font-medium">Premium</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-gray-600 hover:text-emerald-600"
            >
              <Menu className="h-6 w-6" />
            </Button>

            {user ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-gray-600 hover:text-emerald-600 hover:bg-emerald-50"
                >
                  <Bell className="h-5 w-5" />
                </Button>

                <Link to={"/chat"}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-600 hover:text-emerald-600 hover:bg-emerald-50"
                  >
                    <Mail className="h-5 w-5" />
                  </Button>
                </Link>
                <span className="hidden sm:inline text-sm font-medium text-gray-700">
                  {user && String(user.first_name + " " + user.last_name)}
                </span>

                <Link to={"/players/" + user.username}>
                  <Avatar className="h-8 w-8 ring-2 ring-emerald-600 ring-offset-2">
                    <AvatarImage
                      src={
                        "http://localhost:8000/storage/users/images/" +
                          user.image || "/path/to/default-image.jpg"
                      }
                      alt="User Avatar"
                    />
                    <AvatarFallback className="bg-emerald-100 text-emerald-600">
                      {user.image ? "" : "AV"}{" "}
                      {/* If user image exists, show nothing in fallback, else show 'AV' */}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-gray-600 hover:text-emerald-600"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </>
            ) : (
              <Link to={"/login"}>
                <Button
                  variant="default"
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>
      <main className="p-7">
        <Outlet /> {/* Matches content or other pages */}
      </main>
    </div>
  );
}
