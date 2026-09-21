import { queryOptions } from "@tanstack/react-query";
import {
  getOrgAnalytics,
  getLocationAnalytics,
  getWorkerAnalytics,
} from "../endpoints/analytics";
import { analyticsKeys } from "./analytics.keys";

export const analyticsQueries = {
  org: () =>
    queryOptions({
      queryKey: analyticsKeys.org(),
      queryFn: () => getOrgAnalytics(),
      staleTime: 30_000,
    }),
  location: (locationId: string) =>
    queryOptions({
      queryKey: analyticsKeys.location(locationId),
      queryFn: () => getLocationAnalytics(locationId),
      staleTime: 30_000,
      enabled: !!locationId,
    }),
  worker: () =>
    queryOptions({
      queryKey: analyticsKeys.worker(),
      queryFn: () => getWorkerAnalytics(),
      staleTime: 30_000,
    }),
};
