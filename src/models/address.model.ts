export interface AddressFeatureCollection {
  type: string;
  version: string;
  features: AddressFeature[];
  attribution: string;
  licence: string;
  query: string;
  limit: number;
}

export interface AddressFeature {
  type: string;
  geometry: Geometry;
  properties: AddressProperties;
}

export interface Geometry {
  type: string;
  coordinates: [ number, number ]; // [longitude, latitude]
}

export interface AddressProperties {
  label: string;
  score: number;
  housenumber: string;
  id: string;
  banId: string;
  name: string;
  postcode: string;
  citycode: string;
  x: number;
  y: number;
  city: string;
  context: string;
  type: string;
  importance: number;
  street: string;
  oldcitycode?: string; // Optionnel, présent uniquement pour certaines villes
  oldcity?: string; // Optionnel, parfois présent
}
