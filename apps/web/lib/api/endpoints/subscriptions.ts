import { api } from "../client";

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  features: string;
  color: string;
  limit_loc: number;
  disabled: boolean;
  created_at: string;
}

export interface CreatePlanInput {
  name: string;
  price: number;
  features: string;
  color: string;
  limit_loc: number;
}

export interface UpdatePlanInput {
  name?: string;
  price?: number;
  features?: string;
  color?: string;
  limit_loc?: number;
  disabled?: boolean;
}

export interface OrgSubscriptionDetail {
  plan_name: string;
  price: number;
  color?: string;
  locations_used: number;
  locations_allowed: number;
  additional_purchased: number;
  additional_cost_per_location: number;
  total_monthly_cost: number;
}

export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const { data } = await api.get<SubscriptionPlan[]>("/api/subscriptions/plans");
  return data;
}

export async function createSubscriptionPlan(input: CreatePlanInput): Promise<SubscriptionPlan> {
  const { data } = await api.post<SubscriptionPlan>("/api/subscriptions/plans", input);
  return data;
}

export async function updateSubscriptionPlan(id: string, input: UpdatePlanInput): Promise<SubscriptionPlan> {
  const { data } = await api.patch<SubscriptionPlan>(`/api/subscriptions/plans/${id}`, input);
  return data;
}

export async function deleteSubscriptionPlan(id: string): Promise<SubscriptionPlan> {
  const { data } = await api.delete<SubscriptionPlan>(`/api/subscriptions/plans/${id}`);
  return data;
}

export async function getMySubscription(): Promise<OrgSubscriptionDetail> {
  const { data } = await api.get<OrgSubscriptionDetail>("/api/subscriptions/my");
  return data;
}

export async function purchaseLocation(quantity: number): Promise<unknown> {
  const { data } = await api.post("/api/subscriptions/purchase-location", { quantity });
  return data;
}
