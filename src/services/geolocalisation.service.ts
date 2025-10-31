import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, EMPTY, map, Observable } from 'rxjs';
import { AddressFeature, AddressFeatureCollection } from '../models/address.model';
import { Coordinates } from '../models/coordinates';

@Injectable({
  providedIn: 'root'
})
export class CoordinatesService {

  private baseUrl: string = 'https://nominatim.openstreetmap.org/search';
  private static readonly MAP_URL: string = `https://api-adresse.data.gouv.fr/search/?q=`;

  constructor(private http: HttpClient) { }

  public getLatLngFromAddress(address: string): Observable<Coordinates> {
    const url = `${this.baseUrl}?format=json&q=${encodeURIComponent(address)}`;

    const headers = new HttpHeaders({
      'User-Agent': 'MedheadApp/1.0' // Obligatoire
    });

    return this.http.get<any[]>(url, { headers }).pipe(
      map(results => {
        if (results.length > 0) {
          return {
            lat: parseFloat(results[0].lat),
            lng: parseFloat(results[0].lon)
          };
        } else {
          throw new Error('Adresse introuvable');
        }
      })
    );
  }

  public getAutoSuggestionsOfAddress(address: string): Observable<AddressFeature[]> {
    const url = `${CoordinatesService.MAP_URL}${encodeURIComponent(address)}`;
    return this.http.get<AddressFeatureCollection>(url).pipe(
      map((data: AddressFeatureCollection) => data.features ?? []),
      catchError(err => {
        console.error(err);
        return EMPTY;
      })
    );
  }

}
