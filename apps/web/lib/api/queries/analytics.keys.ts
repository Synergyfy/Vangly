export const analyticsKeys = {
  all: ["analytics"] as const,
  org: () => [...analyticsKeys.all, "org"] as const,
  location: (locationId: string) =>
    [...analyticsKeys.all, "location", locationId] as const,
  worker: () => [...analyticsKeys.all, "worker"] as const,
};
