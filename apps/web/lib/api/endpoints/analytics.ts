import { api } from "../client";
import type {
  OrgAnalytics,
  LocationAnalytics,
  WorkerAnalytics,
} from "@/types/api/analytics";

export async function getOrgAnalytics(): Promise<OrgAnalytics> {
  const { data } = await api.get<OrgAnalytics>("/api/analytics/org");
  return data;
}

export async function getLocationAnalytics(locationId: string): Promise<LocationAnalytics> {
  const { data } = await api.get<LocationAnalytics>(
    `/api/analytics/location/${locationId}`,
  );
  return data;
}

export async function getWorkerAnalytics(): Promise<WorkerAnalytics> {
  const { data } = await api.get<WorkerAnalytics>("/api/analytics/worker");
  return data;
}
