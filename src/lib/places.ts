import type { Place } from '@/types';
import { api } from './api';

export const searchPlaces = async (query: string) =>
  (await api.get<{ places: Place[] }>(`/places?${new URLSearchParams({ q: query })}`)).places;

export const detectCity = async (): Promise<string | undefined> => {
  const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15_000 }),
  );
  // Two decimals (about 1 km) are enough to name the city.
  const params = new URLSearchParams({ lat: coords.latitude.toFixed(2), lng: coords.longitude.toFixed(2) });
  return (await api.get<{ city: string | null }>(`/places/city?${params}`)).city ?? undefined;
};
