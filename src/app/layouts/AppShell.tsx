import { Outlet } from "react-router-dom"
import { Sidebar } from "@/app/layouts/Sidebar"
import { TopBar } from "@/app/layouts/TopBar"

export function AppShell() {
  return (
    <div className="min-h-screen bg-brand-bg-soft">
      <Sidebar />
      <TopBar />
      <main className="pl-60 pt-16">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
