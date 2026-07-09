import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listAdminOrganizations,
  getAdminOrganizationDetails,
  suspendOrganization,
  unsuspendOrganization,
  overrideOrganizationPlan,
  impersonateOrganization,
} from "@/lib/api/endpoints/admin-organizations";
import { setTokens } from "@/lib/api/auth-token";
import { authKeys } from "@/lib/api/queries/auth.keys";

export const adminOrgKeys = {
  all: ["admin-organizations"] as const,
  list: (params: Record<string, unknown>) => [...adminOrgKeys.all, "list", params] as const,
  detail: (id: string) => [...adminOrgKeys.all, "detail", id] as const,
};

export function useAdminOrganizations(params: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  plan?: string;
} = {}) {
  return useQuery({
    queryKey: adminOrgKeys.list(params),
    queryFn: () => listAdminOrganizations(params),
  });
}

export function useAdminOrganizationDetails(id: string) {
  return useQuery({
    queryKey: adminOrgKeys.detail(id),
    queryFn: () => getAdminOrganizationDetails(id),
    enabled: !!id,
  });
}

export function useSuspendOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => suspendOrganization(id, reason),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: adminOrgKeys.all });
      qc.invalidateQueries({ queryKey: adminOrgKeys.detail(id) });
    },
  });
}

export function useUnsuspendOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unsuspendOrganization(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: adminOrgKeys.all });
      qc.invalidateQueries({ queryKey: adminOrgKeys.detail(id) });
    },
  });
}

export function useOverrideOrganizationPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, plan }: { id: string; plan: string }) => overrideOrganizationPlan(id, plan),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: adminOrgKeys.all });
      qc.invalidateQueries({ queryKey: adminOrgKeys.detail(id) });
    },
  });
}

export function useImpersonateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: impersonateOrganization,
    onSuccess: (data) => {
      // Store new JWT tokens in cookie/local storage
      setTokens(data.access_token, data.refresh_token);
      // Update react-query cache for the current user session
      qc.setQueryData(authKeys.me(), data.user);
    },
  });
}
