import { apiClient } from "@/shared/lib/api-client";
import type {
  CreateTripPayload,
  ListTripsParams,
  Trip,
  UpdateTripPayload,
} from "../types/trip.types";

export function listTripsApi(params: ListTripsParams = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search?.trim()) query.set("search", params.search.trim());
  const qs = query.toString();
  return apiClient<Trip[]>(qs ? `/trips?${qs}` : "/trips");
}

export function getTripByIdApi(tripId: string) {
  return apiClient<Trip>(`/trips/${tripId}`);
}

export function createTripApi(payload: CreateTripPayload) {
  return apiClient<Trip>("/trips", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTripApi(tripId: string, payload: UpdateTripPayload) {
  return apiClient<Trip>(`/trips/${tripId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTripApi(tripId: string) {
  return apiClient<void>(`/trips/${tripId}`, {
    method: "DELETE",
  });
}
