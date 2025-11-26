// Inicializar tema desde localStorage o usar oscuro por defecto
export function initTheme(): void {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);
}

// Cambiar tema
export function setTheme(theme: string): void {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  
  // Actualizar icono del botón si existe
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

// Toggle entre temas
export function toggleTheme(): void {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

// Obtener tema actual
export function getCurrentTheme(): string {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}
