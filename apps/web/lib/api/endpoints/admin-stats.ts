import { api } from "../client";

export interface AdminStatsOverview {
  totalOrganizations: number;
  totalLocations: number;
  totalUsers: number;
  totalResponses: number;
}

export interface AdminStatsRevenue {
  mrr: number;
  arr: number;
  additionalLocRev: number;
  whiteLabelRev: number;
  smsRev: number;
}

export interface PlanDistributionItem {
  name: string;
  count: number;
  color: string;
}

export interface NearLimitItem {
  name: string;
  used: number;
  limit: number;
  plan: string;
}

export interface TopOrgItem {
  name: string;
  locations: number;
  plan: string;
}

export interface RecentTransactionItem {
  id: string;
  orgName: string;
  kind: string;
  delta: number;
  createdAt: string;
  description: string;
}

export interface AuditLogItem {
  id: string;
  admin: string;
  action: string;
  timestamp: string;
  ip: string;
  orgName: string;
}

export interface AuditLogLedger {
  data: AuditLogItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export async function getAdminOverviewStats(): Promise<AdminStatsOverview> {
  const { data } = await api.get<AdminStatsOverview>("/api/admin/stats/overview");
  return data;
}

export async function getAdminRevenueStats(): Promise<AdminStatsRevenue> {
  const { data } = await api.get<AdminStatsRevenue>("/api/admin/stats/revenue");
  return data;
}

export async function getPlanDistribution(): Promise<PlanDistributionItem[]> {
  const { data } = await api.get<PlanDistributionItem[]>("/api/admin/stats/plan-distribution");
  return data;
}

export async function getNearLimitsOrgs(): Promise<NearLimitItem[]> {
  const { data } = await api.get<NearLimitItem[]>("/api/admin/stats/near-limits");
  return data;
}

export async function getTopOrgs(): Promise<TopOrgItem[]> {
  const { data } = await api.get<TopOrgItem[]>("/api/admin/stats/top-orgs");
  return data;
}

export async function getRecentTransactions(): Promise<RecentTransactionItem[]> {
  const { data } = await api.get<RecentTransactionItem[]>("/api/admin/stats/transactions");
  return data;
}

export async function getAdminAuditLogs(params: { page?: number; page_size?: number } = {}): Promise<AuditLogLedger> {
  const { data } = await api.get<AuditLogLedger>("/api/admin/audit-logs", { params });
  return data;
}
