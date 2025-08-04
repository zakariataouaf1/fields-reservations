import React from "react";

const Navbar = () => {
  return (
    <nav className="bg-background border-b">
      <div className="max-w-screen-2xl mx-auto flex items-center justify-between h-14 px-4">
        {/* Left section */}
        <div className="flex items-center space-x-6">
          <Crown className="h-6 w-6 text-red-500" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2">
                <span>CS 1.6</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>CS 1.6</DropdownMenuItem>
              <DropdownMenuItem>CS:GO</DropdownMenuItem>
              <DropdownMenuItem>CS2</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink href="/">Home</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/matches">Matches</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Competitions</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="p-4 w-48">
                    <NavigationMenuLink href="/tournaments">
                      Tournaments
                    </NavigationMenuLink>
                    <NavigationMenuLink href="/leagues">
                      Leagues
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Rankings</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="p-4 w-48">
                    <NavigationMenuLink href="/team-rankings">
                      Team Rankings
                    </NavigationMenuLink>
                    <NavigationMenuLink href="/player-rankings">
                      Player Rankings
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/streams">Streams</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/servers">Servers</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/news">News</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/anticheat">
                  Anticheat
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Help</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="p-4 w-48">
                    <NavigationMenuLink href="/support">
                      Support
                    </NavigationMenuLink>
                    <NavigationMenuLink href="/faq">FAQ</NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            className="hidden sm:flex items-center space-x-2"
          >
            <Crown className="h-5 w-5 text-yellow-500" />
            <span className="text-yellow-500">Premium</span>
          </Button>

          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon">
            <Mail className="h-5 w-5" />
          </Button>

          <span className="hidden sm:inline">adele's voice</span>

          <Avatar>
            <AvatarImage src="" />
            <AvatarFallback>AV</AvatarFallback>
          </Avatar>

          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
