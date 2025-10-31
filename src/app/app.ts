import { DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteTrigger, MatOption } from '@angular/material/autocomplete';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { AddressFeature } from '../models/address.model';
import { EmergencyRequest, EmergencyResponse, EmergencyService } from '../services/emergency.service';
import { CoordinatesService } from '../services/geolocalisation.service';
import { HospitalService } from '../services/hospital.service';

@Component({
  selector: 'app-root',
  imports: [
    FormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatOption,
    MatSelect,
    DecimalPipe
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  suggestions: AddressFeature[] = [];
  specialties: string[] = [];
  request: EmergencyRequest = {
    latitude: 48.8566,
    longitude: 2.3522,
    specialty: 'CARDIOLOGY',
    firstName: '',
    lastName: '',
    phoneNumber: ''
  };
  response?: EmergencyResponse;
  error?: string;
  loading: boolean = false;
  protected addressInput: string = '';
  selectedAddress?: AddressFeature;

  constructor(
    private emergencyService: EmergencyService,
    private coordinatesService: CoordinatesService,
    private hospitalService: HospitalService,
    private cdr: ChangeDetectorRef
  ) {
  }

  submit() {
    if (!this.selectedAddress) {
      this.error = 'Veuillez sélectionner une adresse valide.';
      return;
    }

    this.loading = true;
    this.error = undefined;
    this.response = undefined;

    this.request.longitude = this.selectedAddress.geometry.coordinates[ 0 ];
    this.request.latitude = this.selectedAddress.geometry.coordinates[ 1 ];
    this.request.phoneNumber = this.request.phoneNumber.startsWith('0') ? this.request.phoneNumber : '0' + this.request.phoneNumber;

    this.emergencyService.routeEmergency(this.request).subscribe({
      next: (resp: EmergencyResponse) => {
        this.response = resp;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.status === 503
          ? 'Aucun lit disponible pour cette spécialité.'
          : 'Erreur serveur.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnInit(): void {
    this.hospitalService.getSpecialties().subscribe({
      next: (specialties: string[]) => {
        this.specialties = specialties;
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des spécialités :', err);
      }
    });
  }

  public onAddressChange(value: string): void {
    this.addressInput = value;
    if (value.length > 2) {
      this.coordinatesService.getAutoSuggestionsOfAddress(value)
          .subscribe((suggestions: AddressFeature[]) => {
            this.suggestions = suggestions;
          });
    } else {
      this.suggestions = [];
    }
  }

  public getNameFromSuggestion(feature: AddressFeature): string {
    if (!feature) {
      return '';
    }
    return `${feature.properties.name}, ${feature.properties.city}, ${feature.properties.postcode}`;
  }
}
