import { Navbar } from '../../components/Navbar';
import { MapComponent } from '../../components/Map';
import { getParadas, createParada, updateParada, deleteParada } from '../../services/paradas';
import { showAlert, showConfirm, showLoading, closeLoading } from '../../utils/helpers';

let paradaEdit: string | number | null = null;
let mapSelector: any = null;
let selectedLocation: any = null;

export async function GestionParadas() {
  showLoading();
  
  try {
    const paradas = await getParadas();
    closeLoading();
    
    return `
      ${Navbar()}
      <div class="container fade-in">
        <div class="flex-between mb-3">
          <h1 class="dashboard-title">📍 Gestión de Paradas</h1>
          <button onclick="openParadaModal()" class="btn btn-primary">
            + Nueva Parada
          </button>
        </div>
        
        ${paradas.length === 0 ? `
          <div class="card text-center">
            <p style="color: #94a3b8;">No hay paradas registradas</p>
          </div>
        ` : `
          <div class="grid grid-cols-2">
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Facultad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${paradas.map((parada: any) => `
                    <tr>
                      <td><strong>${parada.nombre}</strong></td>
                      <td>${parada.facultad || '-'}</td>
                      <td>
                        <div class="flex gap-1">
                          <button onclick="editParada(${parada.id})" class="btn btn-secondary btn-small">
                            Editar
                          </button>
                          <button onclick="deleteParadaConfirm(${parada.id})" class="btn btn-danger btn-small">
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            
            <div>
              <h2 class="card-title mb-2">🗺️ Ubicación de Paradas</h2>
              <div class="map-container" id="mapParadas"></div>
            </div>
          </div>
        `}
        
        <!-- Modal -->
        <div id="paradaModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; justify-content: center; align-items: center; overflow-y: auto;">
          <div class="card" style="max-width: 600px; width: 90%; margin: 20px;">
            <h2 class="card-title mb-3" id="modalTitle">Nueva Parada</h2>
            <form id="paradaForm">
              <div class="form-group">
                <label class="form-label">Nombre de la Parada</label>
                <input type="text" id="nombre" class="form-input" required>
              </div>
              
              <div class="form-group">
                <label class="form-label">Facultad (opcional)</label>
                <input type="text" id="facultad" class="form-input" placeholder="Ej: Ingeniería">
              </div>
              
              <div class="form-group">
                <label class="form-label">Referencia (opcional)</label>
                <textarea id="referencia" class="form-textarea" rows="2" placeholder="Punto de referencia cercano"></textarea>
              </div>
              
              <div class="form-group">
                <label class="form-label">Ubicación en el Mapa</label>
                <p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.5rem;">
                  Haz clic en el mapa para seleccionar la ubicación
                </p>
                <div class="map-container" id="mapSelector" style="height: 300px;"></div>
                <input type="hidden" id="latitud" required>
                <input type="hidden" id="longitud" required>
                <p id="coordsDisplay" style="color: #60a5fa; font-size: 0.875rem; margin-top: 0.5rem;"></p>
              </div>
              
              <div class="flex gap-2">
                <button type="submit" class="btn btn-primary" style="flex: 1;">
                  Guardar
                </button>
                <button type="button" onclick="closeParadaModal()" class="btn btn-secondary">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    closeLoading();
    console.error('Error cargando paradas:', error);
    return `
      ${Navbar()}
      <div class="container">
        <div class="card text-center">
          <p style="color: #ef4444;">Error al cargar las paradas</p>
        </div>
      </div>
    `;
  }
}

export async function GestionParadasEvents() {
  // Mapa de visualización de paradas
  if (document.getElementById('mapParadas')) {
    const paradas = await getParadas();
    const mapParadas = new MapComponent('mapParadas').init();
    
    paradas.forEach((parada: any) => {
      mapParadas.addMarker(
        parseFloat(parada.latitud),
        parseFloat(parada.longitud),
        `<strong>${parada.nombre}</strong><br>
         ${parada.facultad ? `Facultad: ${parada.facultad}<br>` : ''}
         ${parada.referencia || ''}`,
        'blue'
      );
    });
  }
  
  // Form submit
  const form = document.getElementById('paradaForm');
  
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const latitud = (document.getElementById('latitud') as HTMLInputElement).value;
    const longitud = (document.getElementById('longitud') as HTMLInputElement).value;
    
    if (!latitud || !longitud) {
      showAlert('Error', 'Debes seleccionar una ubicación en el mapa', 'warning');
      return;
    }
    
    const data = {
      nombre: (document.getElementById('nombre') as HTMLInputElement).value,
      facultad: (document.getElementById('facultad') as HTMLInputElement).value || null,
      referencia: (document.getElementById('referencia') as HTMLTextAreaElement).value || null,
      latitud: parseFloat(latitud),
      longitud: parseFloat(longitud)
    };
    
    try {
      if (paradaEdit) {
        await updateParada(paradaEdit, data);
        await showAlert('¡Actualizado!', 'Parada actualizada exitosamente', 'success');
      } else {
        await createParada(data);
        await showAlert('¡Creado!', 'Parada creada exitosamente', 'success');
      }
      
      paradaEdit = null;
      window.location.reload();
    } catch (error) {
      console.error('Error:', error);
      showAlert('Error', 'No se pudo guardar la parada', 'error');
    }
  });
}

(window as any).openParadaModal = () => {
  paradaEdit = null;
  selectedLocation = null;
  const modalTitle = document.getElementById('modalTitle');
  const form = document.getElementById('paradaForm') as HTMLFormElement;
  const modal = document.getElementById('paradaModal') as HTMLDivElement;
  const latitud = document.getElementById('latitud') as HTMLInputElement;
  const longitud = document.getElementById('longitud') as HTMLInputElement;
  const coordsDisplay = document.getElementById('coordsDisplay');
  
  if (modalTitle) modalTitle.textContent = 'Nueva Parada';
  if (form) form.reset();
  if (latitud) latitud.value = '';
  if (longitud) longitud.value = '';
  if (coordsDisplay) coordsDisplay.textContent = '';
  if (modal) modal.style.display = 'flex';
  
  setTimeout(() => {
    if (mapSelector) {
      mapSelector.destroy();
    }
    mapSelector = new MapComponent('mapSelector', [-0.9537, -80.7343], 15).init();
    
    mapSelector.map.on('click', (e: any) => {
      selectedLocation = e.latlng;
      (document.getElementById('latitud') as HTMLInputElement).value = e.latlng.lat;
      (document.getElementById('longitud') as HTMLInputElement).value = e.latlng.lng;
      const display = document.getElementById('coordsDisplay');
      if (display) {
        display.textContent = 
          `📍 Coordenadas: ${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}`;
      }
      
      mapSelector.clearMarkers();
      mapSelector.addMarker(e.latlng.lat, e.latlng.lng, 'Ubicación seleccionada', 'red');
    });
  }, 100);
};

(window as any).closeParadaModal = () => {
  const modal = document.getElementById('paradaModal') as HTMLDivElement;
  if (modal) modal.style.display = 'none';
  if (mapSelector) {
    mapSelector.destroy();
    mapSelector = null;
  }
};

(window as any).editParada = async (id: string | number) => {
  try {
    const { getParadaById } = await import('../../services/paradas.js');
    const parada = await getParadaById(id);
    
    paradaEdit = id;
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) modalTitle.textContent = 'Editar Parada';
    
    (document.getElementById('nombre') as HTMLInputElement).value = parada.nombre;
    (document.getElementById('facultad') as HTMLInputElement).value = parada.facultad || '';
    (document.getElementById('referencia') as HTMLTextAreaElement).value = parada.referencia || '';
    (document.getElementById('latitud') as HTMLInputElement).value = String(parada.latitud);
    (document.getElementById('longitud') as HTMLInputElement).value = String(parada.longitud);
    
    const coordsDisplay = document.getElementById('coordsDisplay');
    if (coordsDisplay) {
      coordsDisplay.textContent = 
        `📍 Coordenadas: ${parada.latitud}, ${parada.longitud}`;
    }
    
    const modal = document.getElementById('paradaModal') as HTMLDivElement;
    if (modal) modal.style.display = 'flex';
    
    setTimeout(() => {
      if (mapSelector) {
        mapSelector.destroy();
      }
      mapSelector = new MapComponent('mapSelector', 
        [parseFloat(String(parada.latitud)), parseFloat(String(parada.longitud))], 16).init();
      
      mapSelector.addMarker(
        parseFloat(String(parada.latitud)),
        parseFloat(String(parada.longitud)),
        'Ubicación actual',
        'red'
      );
      
      mapSelector.map.on('click', (e: any) => {
        selectedLocation = e.latlng;
        (document.getElementById('latitud') as HTMLInputElement).value = e.latlng.lat;
        (document.getElementById('longitud') as HTMLInputElement).value = e.latlng.lng;
        const display = document.getElementById('coordsDisplay');
        if (display) {
          display.textContent = 
            `📍 Coordenadas: ${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}`;
        }
        
        mapSelector.clearMarkers();
        mapSelector.addMarker(e.latlng.lat, e.latlng.lng, 'Ubicación seleccionada', 'red');
      });
    }, 100);
  } catch (error) {
    console.error('Error:', error);
    showAlert('Error', 'No se pudo cargar la parada', 'error');
  }
};

(window as any).deleteParadaConfirm = async (id: string | number) => {
  const confirmed = await showConfirm(
    '¿Eliminar parada?',
    'Esta acción no se puede deshacer'
  );
  
  if (confirmed) {
    try {
      await deleteParada(id);
      await showAlert('¡Eliminado!', 'Parada eliminada exitosamente', 'success');
      window.location.reload();
    } catch (error) {
      console.error('Error:', error);
      showAlert('Error', 'No se pudo eliminar la parada', 'error');
    }
  }
};
