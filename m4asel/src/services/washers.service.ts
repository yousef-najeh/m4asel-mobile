import { apiClient } from "@/src/api/client";
import { endpoints } from "@/src/api/endpoints";
import type {
  NearbyWasherResponse,
  WasherProfile,
  WashService,
  WashServiceCreate,
  WashServiceUpdate,
} from "@/types/api";

const NEARBY_RADIUS_KM = 25;

export const washersService = {
  getById: (id: string | number) => apiClient.get<WasherProfile>(endpoints.washers.byId(id)),

  // The backend drops washers whose *road* distance exceeds radius_km (default 10).
  // Nablus's hills make road routes much longer than straight-line distance, so
  // washers ~4 km away can be >10 km by road; 25 km covers the whole city.
  nearby: (lat: number, lng: number, radiusKm: number = NEARBY_RADIUS_KM) =>
    apiClient.get<NearbyWasherResponse[]>(endpoints.washers.nearby, {
      query: { lat, lng, radius_km: radiusKm },
    }),

  availableTimes: (washerId: string | number, serviceId: number, date: string) =>
    apiClient.get<string[]>(endpoints.washers.availableTimes(washerId, serviceId), {
      query: { date },
    }),

  createService: (payload: WashServiceCreate) =>
    apiClient.post<WashService>(endpoints.washers.services, payload),

  updateService: (serviceId: string | number, payload: WashServiceUpdate) =>
    apiClient.put<WashService>(endpoints.washers.service(serviceId), payload),

  deleteService: (serviceId: string | number) =>
    apiClient.delete<void>(endpoints.washers.service(serviceId)),

  // Update the signed-in washer's whole profile (PUT /washers/profile). The
  // washer is derived from the auth token — no id in the path. Send the full
  // profile object with the changed fields merged in.
  updateProfile: (payload: WasherProfile) =>
    apiClient.put<WasherProfile>(endpoints.washers.profile, payload),
};
