/** Menú de cada rol (RF-02). La primera opción es la pantalla de inicio del rol. */
export const MENU = {
  Operador: [
    { path: '/generar', label: 'Generar etiqueta' },
    { path: '/reimpresiones', label: 'Reimpresiones' },
  ],
  Administrador: [
    { path: '/pedidos', label: 'Pedidos' },
    { path: '/empleados', label: 'Empleados' },
    { path: '/etiquetas', label: 'Etiquetas' },
  ],
};

export const homeFor = (rol) => MENU[rol]?.[0].path ?? '/login';
