import { Separator } from "@/shad-components/ui/separator"
import { SidebarTrigger } from "@/shad-components/ui/sidebar"
import SearchBar from "@/app/components/search-bar/search-bar"
import { getSearchBarItems } from "@/lib/item-routes"

export interface SearchItems {
    value: string,
    label: string,
    gameTitle: string,
}

export async function SiteHeader() {
  const items = await getSearchBarItems()

  return (
    <header className="relative z-10 flex flex-col shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="menu-2 cursor-pointer" />
        <Separator orientation="vertical" className="mx-2" />
        <div className="flex-grow h-full">
          <SearchBar commands={items} />
        </div>
      </div>
    </header>
  )
}
