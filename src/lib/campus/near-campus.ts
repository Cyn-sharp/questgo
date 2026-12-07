// Places just outside the CIT-U gates where a runner may be sent (a shop, a
// photocopier, a clinic). Coordinates come from OpenStreetMap
// (© OpenStreetMap contributors, ODbL). To add one, give it a unique id and
// copy its lat/lng from the map.
export type NearPlace = { id: string; label: string; lat: number; lng: number };

export const NEAR_CAMPUS: NearPlace[] = [
  { id: "gaisano", label: "Gaisano Grand Jai Alai", lat: 10.2920179, lng: 123.8796808 },
  { id: "seven-eleven", label: "7-Eleven (south of campus)", lat: 10.2914174, lng: 123.8797754 },
  { id: "copier-source", label: "Copier Source (photocopy)", lat: 10.2949131, lng: 123.8832797 },
  { id: "black-white", label: "Black n' White Cafe + Laundry", lat: 10.2948049, lng: 123.8821135 },
  { id: "city-doctors", label: "City Doctors Clinic & Pharmacy", lat: 10.2975699, lng: 123.8795033 },
  { id: "holy-child", label: "Holy Child Dormitory", lat: 10.2935427, lng: 123.8793042 },
];

export const NEAR_CAMPUS_LABELS = NEAR_CAMPUS.map((place) => place.label);

export const nearCampusByLabel = (text: string | undefined) => NEAR_CAMPUS.find((place) => place.label === text);
