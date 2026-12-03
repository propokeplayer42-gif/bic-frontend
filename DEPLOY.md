# Deploy del frontend en AWS (EC2 + Docker + Cloudflare)

Esta guía publica **solo el frontend**, en su propia VM. El backend se publica primero con la guía `DEPLOY.md` del repo `bic-backend`.

```
Navegador ──HTTPS──▶ Cloudflare ──HTTP :80──▶ VM EC2 (frontend) ─ Nginx (contenedor) sirve la app React
 cepecito-fe.jorgeup.fun    (proxy, "Flexible")
        │
        └─ la app (en el navegador) llama a https://cepecito-be.jorgeup.fun/api  (otra VM)
```

| Cosa | Valor |
| --- | --- |
| Subdominio del frontend | `cepecito-fe.jorgeup.fun` |
| API a la que llama | `https://cepecito-be.jorgeup.fun/api` |
| Puerto abierto en la VM | 80 |

Antes de empezar, el backend debe estar funcionando: <https://cepecito-be.jorgeup.fun/api/health> → `{"ok":true}`.

## 1. Crear la VM del frontend en EC2

EC2 → **Launch instance**:

| Campo | Valor |
| --- | --- |
| Name | `bic-frontend` |
| AMI | **Ubuntu Server 24.04 LTS** |
| Instance type | `t3.micro` (o el *Free tier eligible*) |
| Key pair | Puedes reutilizar la del backend o crear otra `.pem` |
| Security group | **SSH (22)** desde *My IP* y **HTTP (80)** desde *Anywhere*. Nada más |
| Storage | 20 GiB gp3 |

Asígnale una **Elastic IP** (EC2 → Elastic IPs → Allocate → Associate con `bic-frontend`), para que la IP no cambie. AWS cobra una pequeña cuota por IPv4 pública.

```bash
ssh -i tu-llave.pem ubuntu@IP_ELASTICA_DEL_FRONTEND
```

> La compilación de React usa bastante memoria. Si en una `t3.micro` (1 GB) falla con "killed" o se congela, agrega espacio de intercambio:
> ```bash
> sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
> sudo mkswap /swapfile && sudo swapon /swapfile
> ```

## 2. Instalar Docker

```bash
sudo apt-get update && sudo apt-get install -y git curl
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
exit                               # sal y vuelve a entrar por SSH
docker --version && docker compose version
```

## 3. Bajar el código y levantar

```bash
git clone https://github.com/propokeplayer42-gif/bic-frontend.git
cd bic-frontend
git checkout main
docker compose up -d --build
docker compose ps                  # web debe estar "Up (healthy)"
curl -I http://localhost           # → HTTP/1.1 200 OK
```

Si tu backend tiene otro subdominio o quieres otro tiempo de cierre de sesión por inactividad (por defecto 5 minutos), antes de compilar crea el archivo `.env` junto a `docker-compose.yml`:

```
VITE_API_URL=https://TU-BACKEND/api
VITE_INACTIVITY_MINUTES=5
```

Estos valores se compilan dentro de la app: si los cambias después, ejecuta `docker compose up -d --build`.

## 4. Cloudflare

1. **DNS → Add record**: Type `A`, Name `cepecito-fe`, IPv4 = la **IP elástica del frontend**, Proxy status **Proxied** (nube naranja).
2. **SSL/TLS → Overview**: modo **Flexible** (el mismo ajuste del backend; es por dominio).
3. (Recomendado) **SSL/TLS → Edge Certificates → Always Use HTTPS**.

Abre <https://cepecito-fe.jorgeup.fun> e inicia sesión con el usuario `1000` y la contraseña `SEED_ADMIN_PASSWORD` que pusiste en el `.env` del backend.

## 5. Actualizar cuando haya cambios

```bash
cd ~/bic-frontend
git pull
docker compose up -d --build
```

Si no ves los cambios, recarga con `Ctrl+Shift+R` o purga el caché en Cloudflare (Caching → Purge Everything).

## Cómo cumple lo que pide el profesor

| Requisito | Dónde |
| --- | --- |
| Frontend en contenedor en una VM de AWS | `Dockerfile` (compila con Node, sirve con Nginx) + `docker-compose.yml` |
| Subdominio propio para el frontend | `cepecito-fe.jorgeup.fun` (paso 4) |
| Cloudflare redirige a la IP de la VM | Registro DNS tipo A *Proxied* |
| Frontend y backend separados | Dos VMs, dos repos, dos subdominios; el frontend llama al backend por `VITE_API_URL` |

## Problemas frecuentes

| Síntoma | Causa probable |
| --- | --- |
| La pantalla de login dice que no puede conectar con el servidor | `VITE_API_URL` incorrecta (se compila dentro de la app: corrígela y `docker compose up -d --build`), o el backend está caído |
| En la consola del navegador aparece un error de CORS o 403 | `CORS_ORIGIN` del backend no es exactamente `https://cepecito-fe.jorgeup.fun` |
| Contenido mixto / bloqueado | La app se abrió por `http://`; usa `https://` (activa *Always Use HTTPS*) |
| Error **521/522** de Cloudflare | La VM no responde en el 80: revisa el Security Group y `docker compose ps` |
| `npm ci` o el build termina con `Killed` | Falta memoria: agrega el espacio de intercambio del paso 1 |
| Al recargar una ruta como `/pedidos` aparece 404 | No debería pasar (Nginx redirige a `index.html`); revisa que no editaste `nginx.conf` |
