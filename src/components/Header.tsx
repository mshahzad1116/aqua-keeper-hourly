
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Droplet, Home, Users, FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { MobileNav } from "./MobileNav";

export function Header() {
  const location = useLocation();
  const { logout } = useAuth();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  const navItems = [
    { path: "/", label: "Dashboard", icon: Home },
    { path: "/customers", label: "Customers", icon: Users },
    { path: "/records", label: "Records", icon: FileText },
  ];
  
  return (
    <header className="bg-white border-b border-water-100 sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0 flex items-center">
            <Droplet className="h-8 w-8 text-water-600" />
            <span className="ml-2 text-lg font-bold text-water-800">Water Supply Manager</span>
          </div>
          
          <MobileNav />
          
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive(item.path) ? "default" : "ghost"}
                    className={cn(
                      "gap-2",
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
            <Button
              variant="ghost"
              className="gap-2 text-water-600 hover:text-water-900"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
