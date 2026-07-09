import { api } from "../client";

export interface CreateSalesRequestInput {
  plan: string;
  name: string;
  phone: string;
  address?: string;
  org_size?: string;
  needs?: string;
  org_name: string;
}

export interface SalesRequest {
  id: string;
  plan: string;
  name: string;
  phone: string;
  address?: string;
  org_size?: string;
  needs?: string;
  org_name: string;
  status: string;
  createdAt: string;
}

export async function createSalesRequest(input: CreateSalesRequestInput): Promise<SalesRequest> {
  const { data } = await api.post<SalesRequest>("/api/sales-requests", input);
  return data;
}

export async function getSalesRequests(): Promise<SalesRequest[]> {
  const { data } = await api.get<SalesRequest[]>("/api/sales-requests");
  return data;
}

export async function updateSalesRequestStatus(id: string, status: string): Promise<SalesRequest> {
  const { data } = await api.patch<SalesRequest>(`/api/sales-requests/${id}/status`, { status });
  return data;
}
