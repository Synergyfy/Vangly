import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createSalesRequest,
  getSalesRequests,
  updateSalesRequestStatus,
} from "@/lib/api/endpoints/sales";

export const salesKeys = {
  all: ["sales-requests"] as const,
};

export function useSalesRequests() {
  return useQuery({
    queryKey: salesKeys.all,
    queryFn: () => getSalesRequests(),
  });
}

export function useCreateSalesRequest() {
  return useMutation({
    mutationFn: createSalesRequest,
  });
}

export function useUpdateSalesRequestStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateSalesRequestStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: salesKeys.all });
    },
  });
}
