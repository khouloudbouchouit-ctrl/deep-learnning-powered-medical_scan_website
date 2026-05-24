"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeft } from "lucide-react"
import {
  LayoutDashboard,
  CalendarDays,
  FileSearch,
  BrainCircuit,
  BadgeDollarSign,
  HelpCircle,
  UserCircle,
  Settings,
  LogOut,
} from "lucide-react"

import { ExitIcon } from "@radix-ui/react-icons"
import { useAuth } from "@/utils/auth-context"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import path from "path"

interface PatientLayoutProps {
  children: React.ReactNode
}

export function PatientLayout({ children }: PatientLayoutProps) {
  const pathname = usePathname()
  const { logout } = useAuth()

  const routes = [
    {
      name: "Dashboard",
      path: "/patient/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Appointments",
      path: "/patient/appointments",
      icon: CalendarDays,
    },
    {
      name: "Medical Folder",
      path: "/patient/medical-folder",
      icon: FileSearch,
    },
    {
      name: "AI Analysis",
      path: "/patient/ai-analysis",
      icon: BrainCircuit,
    },
    {
      name: "Premium",
      path: "/patient/premium",
      icon: BadgeDollarSign,
    },
    {
      name : "Help",
      path : "/patient/support",
      icon : HelpCircle,

    },
   
    {
      name: "Profile",
      path: "/patient/profile",
      icon: UserCircle,
    },
    {
      name: "Settings",
      path: "/patient/settings",
      icon: Settings,
    },
  ]
  

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col bg-background w-full">
        <header className="sticky top-0 z-50 w-full bg-teal-500 text-white shadow-md">
          <div className="container flex h-16 items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xl">
            <Link href="/patient/dashboard" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
  <div className="relative flex items-center">
    <div className="absolute top-0 left-0 w-5 h-5 bg-white rounded-full"></div>
    <div className="absolute top-[10px] left-[21px] w-2 h-2 bg-white rounded-full"></div>
    <div className="absolute top-[20px] left-[21px] w-3 h-3 bg-white rounded-full"></div>
    <div className="w-[28px] h-[48px]"></div> {/* spacer to give size to logo container */}
  </div>
  <span className="text-white text-xl font-medium">
    MediScan<span className="font-bold">AI</span>
  </span>
</Link>

            </div>

            <div className="flex items-center gap-4">
              <Button 
                asChild
                variant="default"
                size="sm"
                className="bg-yellow-400 hover:bg-yellow-500 text-teal-900 font-medium shadow-md transition-colors"
              >
                <Link href="/patient/premium">
                  Upgrade to Premium
                </Link>
              </Button>
              <NotificationsDropdown />
              <SidebarTrigger className="md:hidden text-white hover:bg-teal-600" />
            </div>
          </div>
        </header>

        <div className="flex flex-1 w-full">
          <Sidebar variant="inset" collapsible="icon">
            <SidebarHeader className="py-4">
              <div className="flex items-center justify-center opacity-0">
                <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-glow">
                  <span className="text-teal-500 text-lg font-bold">HL</span>
                </div>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {routes.map((route) => (
                  <SidebarMenuItem key={route.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === route.path}
                      tooltip={route.name}
                      className="hover:bg-teal-600"
                    >
                      <Link href={route.path}>
                        <route.icon className="h-6 w-6 text-teal-100 group-hover/menu-button:text-white" />
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    onClick={logout}
                    tooltip="Logout"
                    className="hover:bg-teal-600"
                  >
                    <div className="flex items-center gap-2 p-4 w-full h-full justify-center group-data-[collapsible=icon]:justify-center">
                      <ExitIcon className="h-5 w-5 text-teal-100 group-hover/menu-button:text-white" />
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 p-6 bg-background w-full">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  )
}