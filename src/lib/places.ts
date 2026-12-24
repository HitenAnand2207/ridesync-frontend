import type { Place } from '@/types';

// Photon is a free OpenStreetMap search made for suggestions while typing.
// (Nominatim's usage policy forbids that.)
const PHOTON = 'https://photon.komoot.io';
const INDIA = '68.1,6.5,97.4,35.7';

interface Feature {
  geometry: { coordinates: [number, number] };
  properties: Partial<Record<'name' | 'street' | 'district' | 'city' | 'county' | 'state' | 'countrycode' | 'type', string>>;
}

// OpenStreetMap often names the council: "Bhubaneswar Municipal Corporation".
const cityOf = (p: Feature['properties']) =>
  (p.city ?? (p.type === 'city' ? p.name : undefined) ?? p.county)?.replace(/ (Municipal Corporation|Municipality|Corporation)$/i, '');

const toPlace = ({ geometry, properties: p }: Feature): Place => {
  const city = cityOf(p);
  const parts = [p.name ?? p.street, p.district, city, p.state].filter((v): v is string => Boolean(v));
  return { name: [...new Set(parts)].slice(0, 3).join(', '), lat: geometry.coordinates[1], lng: geometry.coordinates[0], city };
};

export const searchPlaces = async (query: string, signal: AbortSignal): Promise<Place[]> => {
  const params = new URLSearchParams({ q: query, limit: '6', lang: 'en', bbox: INDIA });
  const res = await fetch(`${PHOTON}/api/?${params}`, { signal });
  if (!res.ok) return [];
  const { features } = (await res.json()) as { features: Feature[] };
  const places = features.filter((f) => f.properties.countrycode === 'IN').map(toPlace).filter((p) => p.name);
  return places.filter((p, i) => places.findIndex((q) => q.name === p.name) === i);
};

export const detectCity = async (): Promise<string | undefined> => {
  const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15_000 }),
  );
  const params = new URLSearchParams({ lat: String(coords.latitude), lon: String(coords.longitude), lang: 'en' });
  const res = await fetch(`${PHOTON}/reverse?${params}`);
  if (!res.ok) return undefined;
  const { features } = (await res.json()) as { features: Feature[] };
  return features[0] && cityOf(features[0].properties);
};
