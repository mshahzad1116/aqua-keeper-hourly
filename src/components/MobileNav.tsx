
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Home, Users, FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { 
  Drawer, 
  DrawerClose, 
  DrawerContent, 
  DrawerFooter, 
  DrawerHeader, 
  DrawerTitle, 
  DrawerTrigger 
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const location = useLocation();
  const { logout } = useAuth();
  const [open, setOpen] = React.useState(false);
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  const navItems = [
    { path: "/", label: "Dashboard", icon: Home },
    { path: "/customers", label: "Customers", icon: Users },
    { path: "/records", label: "Records", icon: FileText },
  ];

  const handleNavigation = () => {
    setOpen(false);
  };
  
  return (
    <div className="md:hidden">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="ghost" size="icon" className="text-water-600 hover:text-water-900">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </DrawerTrigger>
        <DrawerContent className="pt-2">
          <DrawerHeader className="border-b border-water-100 mb-2">
            <DrawerTitle className="text-water-800 flex items-center gap-2">
              <DrawerClose asChild>
                <Button variant="ghost" size="icon" className="absolute right-4 top-4">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </DrawerClose>
              <span>Water Supply Manager</span>
            </DrawerTitle>
          </DrawerHeader>
          <div className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.path} to={item.path} onClick={handleNavigation}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-2",
                      isActive(item.path) 
                        ? "bg-water-100 text-water-800 hover:bg-water-200 hover:text-water-900" 
                        : "text-water-600 hover:text-water-900"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
          <DrawerFooter className="border-t border-water-100 pt-4">
            <Button
              variant="ghost"
              className="gap-2 text-water-600 hover:text-water-900 w-full justify-start"
              onClick={() => {
                setOpen(false);
                logout();
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
