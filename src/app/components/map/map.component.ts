import {
  Component,
  ViewChild,
  AfterViewInit,
  Input,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
} from '@angular/core';
import { GoogleMap, GoogleMapsModule } from '@angular/google-maps';
import { CommonModule } from '@angular/common';
import { Geolocation, Position } from '@capacitor/geolocation';
import { IonLabel } from '@ionic/angular/standalone';
import { Project } from 'src/app/interfaces/projects/project';
import { MarkerClusterer } from '@googlemaps/markerclusterer';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  imports: [IonLabel, CommonModule, GoogleMapsModule],
})
export class MapComponent implements AfterViewInit, OnChanges {
  @Input() allProjectsMap: Project[] = [];
  @Input() height: string = '12.25rem';
  @ViewChild(GoogleMap) map!: GoogleMap;
  @Output() clickOnMarker = new EventEmitter<any>();

  zoom = 15;
  center: google.maps.LatLngLiteral = { lat: 0, lng: 0 };
  options: google.maps.MapOptions = {
    disableDefaultUI: true,
    clickableIcons: false,
    gestureHandling: 'greedy',
    mapId: 'AIzaSyBDseJJko8ruKTBRf8gOQAiH08c39m11XE',
  };

  yourLocationMarker: any;
  projectMarkers: google.maps.marker.AdvancedMarkerElement[] = [];
  markerClusterer: MarkerClusterer | null = null;
  locationAvailable = false;
  mapIsReady = false;

  ngAfterViewInit() {
    this.getCurrentLocation();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes['allProjectsMap'] &&
      this.mapIsReady &&
      this.allProjectsMap?.length > 0
    ) {
      this.addProjectMarkers();
    }
  }

  async getCurrentLocation() {
    try {
      const position: Position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      const { latitude, longitude } = position.coords;
      this.center = { lat: latitude, lng: longitude };
      this.locationAvailable = true;

      this.waitForMapReady(() => {
        this.addMarker(latitude, longitude);

        if (this.allProjectsMap?.length > 0) {
          this.addProjectMarkers();
        }
      });
    } catch (error) {
      this.locationAvailable = false;
    }
  }

  private waitForMapReady(callback: () => void) {
    const interval = setInterval(() => {
      if (this.map?.googleMap) {
        clearInterval(interval);
        this.mapIsReady = true;
        callback();
      }
    }, 100);
  }

  addMarker(lat: number, lng: number) {
    const mapInstance = this.map.googleMap;
    if (!mapInstance) {
      return;
    }

    if (this.yourLocationMarker) {
      this.yourLocationMarker.setMap(null);
    }

    const img = document.createElement('img');
    img.src = JSON.parse(
      localStorage.getItem('appUnika_user')!
    ).profile.profilePictureUrlFile;
    img.style.width = '2.5rem';
    img.style.height = '2.5rem';
    img.style.borderRadius = '50%';
    img.style.border = '2px solid #223D7F';
    img.style.objectFit = 'cover';
    img.style.backgroundColor = 'white';

    this.yourLocationMarker = new google.maps.marker.AdvancedMarkerElement({
      map: mapInstance,
      position: { lat, lng },
      content: img,
    });
  }

  addProjectMarkers() {
    const mapInstance = this.map.googleMap;
    if (!mapInstance) {
      console.warn('googleMap aún no está listo para proyectos.');
      return;
    }

    // Limpiar cluster y markers anteriores
    if (this.markerClusterer) {
      this.markerClusterer.clearMarkers();
    }
    this.projectMarkers.forEach((marker) => (marker.map = null));
    this.projectMarkers = [];

    this.allProjectsMap.forEach((project) => {
      const lat = parseFloat(project.latitude);
      const lng = parseFloat(project.longitude);

      if (isNaN(lat) || isNaN(lng)) {
        console.warn(
          `Ubicación inválida para el proyecto "${project.name}":`,
          project.latitude,
          project.longitude
        );
        return;
      }

      const img = document.createElement('img');
      img.src = project.logo
        ? project.logo
        : `https://placehold.co/40x40?text=${project.name}`;

      img.style.width = '2.5rem';
      img.style.height = '2.5rem';
      img.style.borderRadius = '50%';
      img.style.border = '2px solid #1D4ED8';
      img.style.objectFit = 'cover';
      img.style.backgroundColor = 'white';

      const marker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat, lng },
        content: img,
      });

      marker.addListener('click', () => {
        this.clickOnMarker.emit(project);
      });

      this.projectMarkers.push(marker);
    });

    // Agrupar con MarkerClusterer
    this.markerClusterer = new MarkerClusterer({
      map: mapInstance,
      markers: this.projectMarkers,
    });
  }
}
