import { useQuery } from "@tanstack/react-query"
import { monitoringApi } from "@/features/monitoring/api/monitoringApi"
import type { MonitoringFilter } from "@/features/monitoring/types/monitoring.types"

export function useMonitoring(filter?: MonitoringFilter) {
  return useQuery({
    queryKey: ["monitoring", filter],
    queryFn: () => monitoringApi.getAll(filter),
    staleTime: 1000 * 30, // refresh setiap 30 detik
  })
}
