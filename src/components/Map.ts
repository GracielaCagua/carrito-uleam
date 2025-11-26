import L from 'leaflet';

export class MapComponent {
  containerId: string;
  center: [number, number];
  zoom: number;
  map: any;
  markers: any[];

  constructor(containerId: string, center: [number, number] = [-0.9537, -80.7343], zoom = 15) {
    this.containerId = containerId;
    this.center = center;
    this.zoom = zoom;
    this.map = null;
    this.markers = [];
  }

  init() {
    this.map = (L as any).map(this.containerId).setView(this.center, this.zoom);

    (L as any).tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    return this;
  }

  addMarker(lat: number, lng: number, popupText?: string, iconColor = 'blue') {
    const marker = (L as any).marker([lat, lng], {
      icon: (L as any).icon({
        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${iconColor}.png`,
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      })
    }).addTo(this.map);

    if (popupText) {
      marker.bindPopup(popupText);
    }

    this.markers.push(marker);
    return marker;
  }

  addRoute(coordinates: any[], color = '#3b82f6') {
    const polyline = (L as any).polyline(coordinates, {
      color: color,
      weight: 4,
      opacity: 0.7
    }).addTo(this.map);

    this.map.fitBounds(polyline.getBounds());

    return polyline;
  }

  clearMarkers() {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  setView(lat: number, lng: number, zoom = this.zoom) {
    this.map.setView([lat, lng], zoom);
  }

  destroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}
