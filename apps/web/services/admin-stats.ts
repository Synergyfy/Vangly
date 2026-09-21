import { useQuery } from "@tanstack/react-query";
import {
  getAdminOverviewStats,
  getAdminRevenueStats,
  getPlanDistribution,
  getNearLimitsOrgs,
  getTopOrgs,
  getRecentTransactions,
  getAdminAuditLogs,
} from "@/lib/api/endpoints/admin-stats";

export const adminStatsKeys = {
  all: ["admin-stats"] as const,
  overview: () => [...adminStatsKeys.all, "overview"] as const,
  revenue: () => [...adminStatsKeys.all, "revenue"] as const,
  distribution: () => [...adminStatsKeys.all, "distribution"] as const,
  limits: () => [...adminStatsKeys.all, "limits"] as const,
  top: () => [...adminStatsKeys.all, "top"] as const,
  transactions: () => [...adminStatsKeys.all, "transactions"] as const,
  auditLogs: (page: number, pageSize: number) => ["admin-audit-logs", { page, pageSize }] as const,
};

export function useAdminOverviewStats() {
  return useQuery({
    queryKey: adminStatsKeys.overview(),
    queryFn: () => getAdminOverviewStats(),
  });
}

export function useAdminRevenueStats() {
  return useQuery({
    queryKey: adminStatsKeys.revenue(),
    queryFn: () => getAdminRevenueStats(),
  });
}

export function usePlanDistribution() {
  return useQuery({
    queryKey: adminStatsKeys.distribution(),
    queryFn: () => getPlanDistribution(),
  });
}

export function useNearLimitsOrgs() {
  return useQuery({
    queryKey: adminStatsKeys.limits(),
    queryFn: () => getNearLimitsOrgs(),
  });
}

export function useTopOrgs() {
  return useQuery({
    queryKey: adminStatsKeys.top(),
    queryFn: () => getTopOrgs(),
  });
}

export function useRecentTransactions() {
  return useQuery({
    queryKey: adminStatsKeys.transactions(),
    queryFn: () => getRecentTransactions(),
  });
}

export function useAdminAuditLogs(page: number = 1, pageSize: number = 50) {
  return useQuery({
    queryKey: adminStatsKeys.auditLogs(page, pageSize),
    queryFn: () => getAdminAuditLogs({ page, page_size: pageSize }),
  });
}
