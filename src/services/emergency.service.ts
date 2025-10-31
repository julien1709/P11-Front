import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EmergencyRequest {
  latitude: number;
  longitude: number;
  specialty: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export interface EmergencyResponse {
  hospitalId: string;
  hospitalName: string;
  distanceKm: number;
  reserved: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class EmergencyService {

  private apiUrl = 'http://localhost:8080/Medhead/emergencies';

  constructor(private http: HttpClient) { }

  routeEmergency(req: EmergencyRequest): Observable<EmergencyResponse> {
    return this.http.post<EmergencyResponse>(`${this.apiUrl}/route`, req);
  }
}
