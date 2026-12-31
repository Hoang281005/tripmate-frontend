"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTripApi,
  deleteTripApi,
  getTripByIdApi,
  listTripsApi,
  updateTripApi,
} from "../api/trips.api";
import type {
  CreateTripPayload,
  ListTripsParams,
  UpdateTripPayload,
} from "../types/trip.types";

export const TRIPS_QUERY_KEYS = {
  all: ["trips"] as const,
  list: (params: ListTripsParams) => ["trips", "list", params] as const,
  detail: (tripId: string) => ["trips", "detail", tripId] as const,
};

export function useTrips(params: ListTripsParams = {}) {
  return useQuery({
    queryKey: TRIPS_QUERY_KEYS.list(params),
    queryFn: () => listTripsApi(params),
  });
}

export function useTrip(tripId: string) {
  return useQuery({
    queryKey: TRIPS_QUERY_KEYS.detail(tripId),
    queryFn: async () => {
      const res = await getTripByIdApi(tripId);
      return res.data;
    },
    enabled: Boolean(tripId),
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTripPayload) => createTripApi(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEYS.all });
    },
  });
}

export function useUpdateTrip(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTripPayload) => updateTripApi(tripId, payload),
    onSuccess: (res) => {
      queryClient.setQueryData(TRIPS_QUERY_KEYS.detail(tripId), res.data);
      void queryClient.invalidateQueries({ queryKey: TRIPS_QUERY_KEYS.all });
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tripId: string) => deleteTripApi(tripId),
    onSuccess: (_data, tripId) => {
      queryClient.removeQueries({ queryKey: TRIPS_QUERY_KEYS.detail(tripId) });
      void queryClient.invalidateQueries({ queryKey: ["trips", "list"] });
    },
  });
}
