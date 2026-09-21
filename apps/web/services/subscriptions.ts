import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getMySubscription,
  purchaseLocation,
  type UpdatePlanInput,
} from "@/lib/api/endpoints/subscriptions";

export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  plans: () => [...subscriptionKeys.all, "plans"] as const,
  my: () => [...subscriptionKeys.all, "my"] as const,
};

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: () => getSubscriptionPlans(),
  });
}

export function useMySubscription() {
  return useQuery({
    queryKey: subscriptionKeys.my(),
    queryFn: () => getMySubscription(),
  });
}

export function useCreatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSubscriptionPlan,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: subscriptionKeys.plans() });
    },
  });
}

export function useUpdatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePlanInput }) => updateSubscriptionPlan(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: subscriptionKeys.plans() });
    },
  });
}

export function useDeletePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSubscriptionPlan,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: subscriptionKeys.plans() });
    },
  });
}

export function usePurchaseLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: purchaseLocation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: subscriptionKeys.my() });
    },
  });
}
