import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import {
  Package,
  Layers,
  AlertTriangle,
  Tag,
  PackageX,
  Clock,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { AppShell } from "@/app/layouts/AppShell";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { GantiPasswordPage } from "@/features/auth/pages/GantiPasswordPage";
import { KategoriPage } from "@/features/kategori/pages/KategoriPage";
import { ProdukPage } from "@/features/produk/pages/ProdukPage";
import { StokMasukPage } from "@/features/stok-masuk/pages/StokMasukPage";
import { StokKeluarPage } from "@/features/stok-keluar/pages/StokKeluarPage";
import { MonitoringStokPage } from "@/features/monitoring/pages/MonitoringStokPage";
import { StokOpnamePage } from "@/features/opname/pages/StokOpnamePage";
import { LaporanStokPage } from "@/features/laporan/pages/LaporanStokPage";
import { useMonitoring } from "@/features/monitoring/hooks/useMonitoring";
import { useKategoriList } from "@/features/kategori/hooks/useKategori";
import { useProdukList } from "@/features/produk/hooks/useProduk";

function DashboardPage() {
  const { user } = useAuthStore();
  const { data: items = [], isLoading: loadingMonitoring } = useMonitoring();
  const { data: kategoriList = [], isLoading: loadingKategori } =
    useKategoriList();
  const { data: produkList = [], isLoading: loadingProduk } = useProdukList();

  const isLoading = loadingMonitoring || loadingKategori || loadingProduk;

  // Total kategori
  const totalKategori = kategoriList.length;

  // Total produk terdaftar
  const totalProduk = produkList.length;

  // Total batch aktif
  const totalBatch = items.reduce((sum, p) => sum + p.batches.length, 0);

  // Total batch expired (indikator_expired = KADALUWARSA, dihitung real-time)
  const totalProdukExpired = items.reduce(
    (sum, p) =>
      sum +
      p.batches.filter((b) => b.indikator_expired === "KADALUWARSA").length,
    0,
  );

  // Total BUD expired (kemasan terbuka dengan status_bud = KADALUWARSA)
  const totalBudExpired = items.reduce(
    (sum, p) =>
      sum +
      p.batches.filter((b) => b.kemasan_terbuka?.status_bud === "KADALUWARSA")
        .length,
    0,
  );

  // Total item warning (mendekati expired, belum kadaluwarsa)
  const totalItemWarning = items.reduce(
    (sum, p) =>
      sum + p.batches.filter((b) => b.indikator_expired === "MENDEKATI").length,
    0,
  );

  const cards = [
    {
      label: "Total Kategori",
      value: totalKategori,
      icon: Tag,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Total Produk",
      value: totalProduk,
      icon: Package,
      color: "text-brand-primary",
      bg: "bg-brand-bg-alt",
    },
    {
      label: "Total Batch Aktif",
      value: totalBatch,
      icon: Layers,
      color: "text-brand-secondary",
      bg: "bg-brand-bg-soft",
    },
    {
      label: "Batch Mendekati Expired",
      value: totalItemWarning,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      label: "Batch Expired",
      value: totalProdukExpired,
      icon: PackageX,
      color: "text-red-500",
      bg: "bg-red-50",
    },
    {
      label: "BUD Kadaluwarsa",
      value: totalBudExpired,
      icon: AlertTriangle,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Pesan selamat datang */}
      <div>
        <h1 className="text-xl font-bold text-brand-primary">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Selamat datang, {user?.username ?? "Admin Farmasi"}
        </p>
      </div>

      {/* Kartu ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4"
            >
              <div className={`rounded-lg p-3 ${card.bg}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                {isLoading ? (
                  <div className="h-7 w-12 animate-pulse rounded bg-gray-200 mt-1" />
                ) : (
                  <p className={`text-2xl font-bold ${card.color}`}>
                    {card.value}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProtectedRoute() {
  const { isAuthenticated, isDefaultPassword } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isDefaultPassword) return <Navigate to="/ganti-password" replace />;
  return <Outlet />;
}

export function AppRouter() {
  const { isAuthenticated, isDefaultPassword } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated && !isDefaultPassword ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route path="/ganti-password" element={<GantiPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/kategori" element={<KategoriPage />} />
            <Route path="/produk" element={<ProdukPage />} />
            <Route path="/stok-masuk" element={<StokMasukPage />} />
            <Route path="/stok-keluar" element={<StokKeluarPage />} />
            <Route path="/monitoring" element={<MonitoringStokPage />} />
            <Route path="/opname" element={<StokOpnamePage />} />
            <Route path="/laporan" element={<LaporanStokPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
