import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { EmergencyService } from '../services/emergency.service';
import { CoordinatesService } from '../services/geolocalisation.service';
import { HospitalService } from '../services/hospital.service';
import { AddressFeature } from '../models/address.model';
import { EmergencyResponse } from '../services/emergency.service';

// === MOCK SERVICES ===
class MockEmergencyService {
  routeEmergency = jasmine.createSpy().and.returnValue(of({ hospitalName: 'CHU Lyon' } as EmergencyResponse));
}

class MockCoordinatesService {
  getAutoSuggestionsOfAddress = jasmine.createSpy().and.returnValue(of([
    {
      properties: { name: 'Rue de Paris', city: 'Paris', postcode: '75000' },
      geometry: { coordinates: [2.35, 48.85] }
    } as AddressFeature
  ]));
}

class MockHospitalService {
  getSpecialties = jasmine.createSpy().and.returnValue(of(['CARDIOLOGY', 'NEUROLOGY']));
}

// === TEST SUITE ===
describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        { provide: EmergencyService, useClass: MockEmergencyService },
        { provide: CoordinatesService, useClass: MockCoordinatesService },
        { provide: HospitalService, useClass: MockHospitalService }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should load specialties on init', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const hospitalService = TestBed.inject(HospitalService) as unknown as MockHospitalService;

    app.ngOnInit();
    expect(hospitalService.getSpecialties).toHaveBeenCalled();
    expect(app.specialties).toEqual(['CARDIOLOGY', 'NEUROLOGY']);
  });

  it('should call emergencyService.routeEmergency on submit with valid address', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const emergencyService = TestBed.inject(EmergencyService) as unknown as MockEmergencyService;

    app.selectedAddress = {
      type: '',
      properties: {
        name: 'Rue de Lyon', city: 'Lyon', postcode: '69000',
        label: '',
        score: 0,
        housenumber: '',
        id: '',
        banId: '',
        citycode: '',
        x: 0,
        y: 0,
        context: '',
        type: '',
        importance: 0,
        street: ''
      },
      geometry: {
        coordinates: [ 4.8357, 45.764 ],
        type: ''
      }
    };

    app.request.phoneNumber = '612345678';
    app.submit();

    expect(app.loading).toBeFalse();
    expect(emergencyService.routeEmergency).toHaveBeenCalled();
    expect(app.response?.hospitalName).toBe('CHU Lyon');
    expect(app.error).toBeUndefined();
  });

  it('should set an error if no address is selected', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.selectedAddress = undefined;
    app.submit();

    expect(app.error).toBe('Veuillez sélectionner une adresse valide.');
    expect(app.loading).toBeFalse();
  });

  it('should handle server error 503 gracefully', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const emergencyService = TestBed.inject(EmergencyService) as unknown as MockEmergencyService;

    emergencyService.routeEmergency.and.returnValue(throwError(() => ({ status: 503 })));

    app.selectedAddress = {
      type: '',
      properties: {
        name: 'Rue de Lyon', city: 'Lyon', postcode: '69000',
        label: '',
        score: 0,
        housenumber: '',
        id: '',
        banId: '',
        citycode: '',
        x: 0,
        y: 0,
        context: '',
        type: '',
        importance: 0,
        street: ''
      },
      geometry: {
        coordinates: [ 4.8357, 45.764 ],
        type: ''
      }
    };

    app.submit();

    expect(app.error).toBe('Aucun lit disponible pour cette spécialité.');
    expect(app.loading).toBeFalse();
  });

  it('should reset suggestions if address input shorter than 3 chars', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const coordService = TestBed.inject(CoordinatesService) as unknown as MockCoordinatesService;

    app.onAddressChange('Pa');
    expect(app.suggestions).toEqual([]);
    expect(coordService.getAutoSuggestionsOfAddress).not.toHaveBeenCalled();
  });

  it('should call coordinatesService for suggestions when input length > 2', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const coordService = TestBed.inject(CoordinatesService) as unknown as MockCoordinatesService;

    app.onAddressChange('Paris');
    expect(coordService.getAutoSuggestionsOfAddress).toHaveBeenCalledWith('Paris');
    expect(app.suggestions.length).toBeGreaterThan(0);
  });

  it('should format feature name correctly', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const feature: AddressFeature = {
      type: '',
      properties: {
        name: 'Rue Victor Hugo', city: 'Lyon', postcode: '69002',
        label: '',
        score: 0,
        housenumber: '',
        id: '',
        banId: '',
        citycode: '',
        x: 0,
        y: 0,
        context: '',
        type: '',
        importance: 0,
        street: ''
      },
      geometry: {
        coordinates: [ 4.83, 45.76 ],
        type: ''
      }
    };
    expect(app['getNameFromSuggestion'](feature)).toBe('Rue Victor Hugo, Lyon, 69002');
  });

  it('should return empty string when feature is undefined', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app['getNameFromSuggestion'](undefined as any)).toBe('');
  });
});
