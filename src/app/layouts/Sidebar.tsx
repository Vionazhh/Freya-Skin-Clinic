import { NavLink, useNavigate } from "react-router-dom"
import { cn } from "@/shared/lib/utils"
import {
  LayoutDashboard,
  Tag,
  Package,
  PackagePlus,
  PackageMinus,
  BarChart2,
  ClipboardList,
  FileText,
  LogOut,
} from "lucide-react"
import { useAuthStore } from "@/store/authStore"

const navItems = [
  { path: "/dashboard",  label: "Dashboard",    icon: LayoutDashboard },
  { path: "/kategori",   label: "Kategori",     icon: Tag },
  { path: "/produk",     label: "Produk",       icon: Package },
  { path: "/stok-masuk", label: "Stok Masuk",   icon: PackagePlus },
  { path: "/stok-keluar",label: "Stok Keluar",  icon: PackageMinus },
  { path: "/monitoring", label: "Monitoring",   icon: BarChart2 },
  { path: "/opname",     label: "Stok Opname",  icon: ClipboardList },
  { path: "/laporan",    label: "Laporan",      icon: FileText },
]

export function Sidebar() {
  const clearAuth = useAuthStore((s) => s.clearAuth)
  const navigate = useNavigate()

  const handleLogout = () => {
    clearAuth()
    navigate("/login", { replace: true })
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-brand-primary flex flex-col z-30">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <h1 className="text-white font-bold text-base leading-tight">Freya Skin Clinic</h1>
        <p className="text-white/50 text-xs mt-0.5">Manajemen Stok Farmasi</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-brand-secondary text-white font-medium"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors w-full"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Keluar
        </button>
      </div>
    </aside>
  )
}
