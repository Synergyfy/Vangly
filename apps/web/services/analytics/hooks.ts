import { useQuery } from "@tanstack/react-query";
import { analyticsQueries } from "@/lib/api/queries/analytics.options";

export function useOrgAnalytics() {
  return useQuery(analyticsQueries.org());
}

export function useLocationAnalytics(locationId: string) {
  return useQuery(analyticsQueries.location(locationId));
}

export function useWorkerAnalytics() {
  return useQuery(analyticsQueries.worker());
}
