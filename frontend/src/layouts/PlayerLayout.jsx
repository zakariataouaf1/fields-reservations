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

export default function PlayerLayout() {
  const { user } = useAuth();
  console.log(user);
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between h-16 px-4">
          {/* Left section */}
          <div className="flex items-center space-x-6">
            <Crown className="h-6 w-6 text-emerald-600 hover:text-emerald-700 transition-colors" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center space-x-2 font-medium hover:text-emerald-600"
                >
                  <span>CS 1.6</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40 shadow-lg">
                <DropdownMenuItem className="hover:bg-emerald-50">
                  CS 1.6
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-emerald-50">
                  CS:GO
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-emerald-50">
                  CS2
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <NavigationMenu>
              <NavigationMenuList className="space-x-2">
                <NavigationMenuItem>
                  <NavigationMenuLink
                    href="/"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                  >
                    Home
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink
                    href="/matches"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                  >
                    Matches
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
                      <Link href="/tournaments" className="hover:bg-emerald-50">
                        Tournaments
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/leagues" className="hover:bg-emerald-50">
                        Leagues
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <NavigationMenuItem>
                  <NavigationMenuLink
                    href="/servers"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                  >
                    Pitches
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink
                    href="/news"
                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-600 transition-colors"
                  >
                    News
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
                      <Link href="/help" className="hover:bg-emerald-50">
                        Help
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/leagues" className="hover:bg-emerald-50">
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
              className="text-gray-600 hover:text-emerald-600 hover:bg-emerald-50"
            >
              <Bell className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-gray-600 hover:text-emerald-600 hover:bg-emerald-50"
            >
              <Mail className="h-5 w-5" />
            </Button>

            <span className="hidden sm:inline text-sm font-medium text-gray-700">
              adele's voice
            </span>

            <Avatar className="h-8 w-8 ring-2 ring-emerald-600 ring-offset-2">
              <AvatarImage src="" />
              <AvatarFallback className="bg-emerald-100 text-emerald-600">
                AV
              </AvatarFallback>
            </Avatar>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-gray-600 hover:text-emerald-600"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}
