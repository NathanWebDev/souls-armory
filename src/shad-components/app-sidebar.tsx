"use client"

import * as React from "react"
import {
  IconFlame,
  IconSun,
  IconMoon
} from "@tabler/icons-react" 

import { NavMain } from "@/shad-components/nav-main"
import { NavUser } from "@/shad-components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/shad-components/ui/sidebar"
import { ThemeSwitcher } from "./theme-switcher"
import EldenRingIcon from "@/../public/icons/Elden Ring Icon.ico"
import BloodborneIcon from "@/../public/icons/Bloodborne Icon.ico"
import DarkSouls3Icon from "@/../public/icons/Dark Souls 3 Icon.ico"
import DarkSouls2Icon from "@/../public/icons/Dark Souls 2 Icon.ico"
import DarkSouls1Icon from "@/../public/icons/Dark Souls 1 Icon.ico"
import DemonSoulsIcon from "@/../public/icons/Demon Souls Icon.ico"

const data = {
  navMain: [
    {
      title: "Elden Ring",
      url: "#",
      icon: EldenRingIcon,
    },
    {
      title: "Bloodborne",
      url: "#",
      icon: BloodborneIcon,
    },
    {
      title: "Dark Souls 3",
      url: "#",
      icon: DarkSouls3Icon,
    },
    {
      title: "Dark Souls 2",
      url: "#",
      icon: DarkSouls2Icon,
    },
    {
      title: "Dark Souls 1",
      url: "#",
      icon: DarkSouls1Icon,
    },
    {
      title: "Demon's Souls",
      url: "#",
      icon: DemonSoulsIcon,
    }
  ],
  themeSwitcher: [
    {
      title: "Light",
      action: "light",
      icon: IconSun,
    },
    {
      title: "Dark",
      action: "dark",
      icon: IconMoon,
    }
  ],
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user?: { name: string; email: string; avatar: string | null } | null
}) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <div>
                <IconFlame className="!size-5" />
                <span className="font-bold select-none">Souls Armory</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <ThemeSwitcher items={data.themeSwitcher} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user ?? null} />
      </SidebarFooter>
    </Sidebar>
  )
}
