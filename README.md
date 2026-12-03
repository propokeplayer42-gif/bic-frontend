# BIC · Frontend

Aplicación web (React + Vite) del **Sistema BIC (control de etiquetas)**, en español y pensada para escritorio.
Necesita el backend, que está en el repositorio **bic-backend**.

## Enlaces de la entrega

| Qué | Enlace |
| --- | --- |
| App publicada (frontend) | https://cepecito-fe.jorgeup.fun |
| API publicada (backend) | https://cepecito-be.jorgeup.fun/api/health |
| Repositorio del frontend | https://github.com/propokeplayer42-gif/bic-frontend |
| Repositorio del backend | https://github.com/propokeplayer42-gif/bic-backend |

![Arquitectura del Sistema BIC](docs/arquitectura.png)

## Cómo correrlo (tutorial)

Requisitos: **Node.js 20.6 o superior** y VS Code.

1. Levanta primero el backend (ver el README de **bic-backend**): queda en http://localhost:4000.
2. En otra terminal:

```bash
git clone <URL-de-este-repositorio> bic-frontend
cd bic-frontend
npm install
npm run dev        # http://localhost:5173
```

3. Entra a http://localhost:5173 con un usuario inicial. Las credenciales están en el archivo `.env` del backend
   (`SEED_ADMIN_PASSWORD` y `SEED_OPERADOR_PASSWORD`).

La URL de la API es `VITE_API_URL` (por defecto `http://localhost:4000/api`). Para cambiarla, copia
`.env.example` a `.env` y edítala.

## Recorrido para probarlo

1. Como **Administrador (1000)** → **Pedidos** → **Importar pedidos** → elige `ejemplos/pedidos-ejemplo.csv`.
2. En **Empleados** agrega o edita empleados.
3. Cierra sesión y entra como **Operador (1001)** → **Generar etiqueta**: cliente → pedido → producto, revisa la
   vista previa en PDF y pulsa **Guardar e imprimir**. Repite hasta terminar el pedido.
4. **Reimpresiones**: reimprime, ve o edita etiquetas, elimina las tuyas del turno y descarga el **reporte del turno** (Excel).
5. Como administrador, **Pedidos** muestra el avance y el estatus; **Etiquetas** exporta a Excel y muestra el historial de cambios.

## Estructura

```
src/
├── main.jsx · App.jsx            arranque, router y carga diferida de pantallas
├── routes/                       menu.js (menú y pantalla de inicio por rol) · ProtectedRoute (sesión y rol)
├── context/                      AuthContext (sesión + JWT) · DataContext (datos desde la API)
├── services/                     api.js (fetch + token) · session.js (sesión guardada) · pdf (jsPDF) · excel (SheetJS)
├── components/                   Layout, Page, DataTable, Modal, ConfirmDialog, PdfViewer, PedidoSelector, LabelsTable, Icons
├── pages/                        Login, GenerarEtiqueta, Reimpresiones, Pedidos, Empleados, Etiquetas
└── index.css                     estilos (basados en el prototipo de Figma)
ejemplos/pedidos-ejemplo.csv      archivo para probar la importación
```

Para agregar una pantalla: crea la página en `pages/`, agrégala al menú del rol en `routes/menu.js`
y a `PAGINAS` en `App.jsx`.

| Ruta | Rol |
| --- | --- |
| `/login` | público |
| `/generar`, `/reimpresiones` | Operador |
| `/pedidos`, `/empleados`, `/etiquetas` | Administrador |

Formato del Excel/CSV de pedidos (el mismo del ejemplo del profe): `id_pedido, id_cliente, cliente, producto, cantidad`.
Se puede agregar `piezas_por_caja` (opcional, por defecto 50). `id_cliente` se acepta pero no se usa: el cliente se identifica por su nombre. También hay una plantilla descargable en la pantalla de Pedidos.

Para compilar: `npm run build` (genera `dist/`).

## Publicarlo en AWS (Docker)

El repositorio incluye `Dockerfile` (compila con Node y sirve con Nginx), `nginx.conf` y `docker-compose.yml`:

```bash
docker compose up -d --build      # sirve la app en el puerto 80
```

La URL de la API se compila dentro de la imagen (`VITE_API_URL`, por defecto `https://cepecito-be.jorgeup.fun/api`).
La guía completa (crear la VM en EC2, instalar Docker, Cloudflare con SSL *Flexible*) está en **[DEPLOY.md](DEPLOY.md)**.
