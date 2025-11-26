declare const Swal: any;

export const showAlert = async (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): Promise<void> => {
  if (typeof Swal !== 'undefined') {
    await Swal.fire(title, message, type);
  } else {
    console.log(`${type.toUpperCase()}: ${title} - ${message}`);
  }
};

export const showConfirm = async (title: string, message: string): Promise<boolean> => {
  if (typeof Swal !== 'undefined') {
    const result = await Swal.fire({
      title,
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Cancelar'
    });
    return result.isConfirmed;
  } else {
    return window.confirm(`${title}\n${message}`);
  }
};

export const showLoading = (): void => {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.style.display = 'flex';
  }
};

export const closeLoading = (): void => {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.style.display = 'none';
  }
};

export const formatTime = (time: string): string => {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  return `${hours}:${minutes}`;
};

export const getDiasEspanol = (dias: string[]): string => {
  if (!dias || dias.length === 0) return 'Sin días';
  
  const diasEspanol: Record<string, string> = {
    lunes: 'Lun',
    martes: 'Mar',
    miércoles: 'Mié',
    jueves: 'Jue',
    viernes: 'Vie',
    sábado: 'Sáb',
    domingo: 'Dom'
  };
  
  return dias
    .map((d: string) => diasEspanol[d.toLowerCase()] || d)
    .join(', ');
};
