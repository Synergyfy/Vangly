import { api } from "../client";
import type { AuthResponse } from "@/types/api/auth";

export interface AdminOrganizationItem {
  id: string;
  name: string;
  subdomain: string;
  plan: string;
  locations: number;
  teams: number;
  responses: number;
  status: string;
  date: string;
}

export interface AdminOrganizationListResponse {
  data: AdminOrganizationItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface OrganizationDetail {
  id: string;
  name: string;
  subdomain: string;
  primary_color?: string;
  logo_url?: string;
  plan_type: string;
  subscription_status: string;
  location_limit_override: number;
  createdAt: string;
  locations: Array<{
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    is_hq: boolean;
    status: string;
    teams: Array<{
      id: string;
      name: string;
      description?: string;
      forms: Array<{
        id: string;
        title: string;
        status: string;
      }>;
    }>;
  }>;
}

export async function listAdminOrganizations(params: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  plan?: string;
} = {}): Promise<AdminOrganizationListResponse> {
  const { data } = await api.get<AdminOrganizationListResponse>("/api/admin/organizations", { params });
  return data;
}

export async function getAdminOrganizationDetails(id: string): Promise<OrganizationDetail> {
  const { data } = await api.get<OrganizationDetail>(`/api/admin/organizations/${id}`);
  return data;
}

export async function suspendOrganization(id: string, reason: string): Promise<unknown> {
  const { data } = await api.post(`/api/admin/organizations/${id}/suspend`, { reason });
  return data;
}

export async function unsuspendOrganization(id: string): Promise<unknown> {
  const { data } = await api.post(`/api/admin/organizations/${id}/unsuspend`);
  return data;
}

export async function overrideOrganizationPlan(id: string, plan: string): Promise<unknown> {
  const { data } = await api.patch(`/api/admin/organizations/${id}/plan`, { plan });
  return data;
}

export async function impersonateOrganization(id: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(`/api/admin/organizations/${id}/impersonate`);
  return data;
}
