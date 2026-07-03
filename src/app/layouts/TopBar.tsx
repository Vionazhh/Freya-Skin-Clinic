import { useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu"
import { ChevronDown, LogOut, User } from "lucide-react"

export function TopBar() {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearAuth()
    navigate("/login", { replace: true })
  }

  return (
    <header className="fixed top-0 left-60 right-0 h-16 bg-white border-b border-gray-100 shadow-sm flex items-center justify-between px-6 z-20">
      <div />
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-brand-primary transition-colors outline-none">
          <div className="h-8 w-8 rounded-full bg-brand-bg-alt flex items-center justify-center">
            <User className="h-4 w-4 text-brand-primary" />
          </div>
          <span>{user?.username ?? "Admin"}</span>
          <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50">
            <LogOut className="h-4 w-4 mr-2" />
            Keluar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
