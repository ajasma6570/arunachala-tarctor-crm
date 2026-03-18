"use client";

import * as React from "react";
import { NavProjects } from "@/components/sidebar/nav-projects";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Home,
  Users,
  PhoneCall,
  Settings,
  History,
  CalendarCheck,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { open } = useSidebar();
  const { data: session } = useSession();

  const routes = [
    {
      name: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: pathname === "/dashboard",
    },
    {
      name: "Customers",
      url: "/customers",
      icon: Users,
      isActive: pathname === "/customers",
    },
    {
      name: "Call Register",
      url: "/call-register",
      icon: PhoneCall,
      isActive: pathname === "/call-register",
    },
    {
      name: "Schedule ",
      url: "/schedule",
      icon: CalendarCheck,
      isActive: pathname === "/schedule",
    },
    {
      name: "Service History",
      url: "/service-history",
      icon: History,
      isActive: pathname === "/service-history",
    },
    ...(session?.user.role === "ADMIN"
      ? [
          {
            name: "User Management",
            url: "/user-management",
            icon: Settings,
            isActive: pathname === "/user-management",
          },
        ]
      : []),
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-3 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:justify-center">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0">
            <Image
              src="/images/logo.png"
              alt="Steer Logo"
              width={32}
              height={32}
              className="transition-all duration-300 ml-1.5"
            />
          </div>
          <div
            className={cn(
              "transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap",
              open ? "opacity-100 w-auto" : "opacity-0 w-0 invisible",
            )}
          >
            <h1 className="text-gray-900 font-bold leading-none">Arunachala</h1>
            <p className="text-[10px] text-gray-500 leading-none mt-1">
              Service Manager
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavProjects projects={routes} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
