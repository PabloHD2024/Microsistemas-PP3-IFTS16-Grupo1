# E-commerce con microservicios y API Gateway

Proyecto de Prácticas Profesionalizantes III (IFTS N.º 16, Grupo 1). Es un sistema de e-commerce con arquitectura de microservicios. Un API Gateway centraliza la autenticación y el ruteo hacia cuatro servicios independientes, cada uno con su propia base de datos.

Frontend desplegado: <https://techstore-ecommerce-sigma.vercel.app> ([repositorio](https://github.com/PabloHD2024/TechStore-Ecommerce))

## Arquitectura

```text
Frontend (React + Vite)
        │
        ▼
API Gateway :3000  ── JWT · rate limiting · CORS · proxy
        │
        ├── ms-usuarios  :3001  (MongoDB Atlas)
        ├── ms-productos :3002  (PostgreSQL) ── cotización del dólar (dolarapi.com, caché 10 min)
        ├── ms-clientes  :3003  (MongoDB Atlas) ── geocodificación de direcciones (Nominatim / OpenStreetMap)
        └── ms-pedidos   :3004  (PostgreSQL) ── consulta stock y precios a ms-productos
```

- **API Gateway:** valida el JWT de cada petición, salvo en las rutas públicas (registro, login y listado de productos). Aplica rate limiting, con un límite más estricto para el login, y reenvía cada petición al servicio correspondiente.
- **Microservicios:** solo aceptan tráfico que viene del gateway, gracias al middleware `gatewayOnly` y a un secreto compartido (`GATEWAY_SECRET`).

| Servicio | Puerto | Base de datos | Ruta en el gateway |
|---|---|---|---|
| api-gateway | 3000 | — | — |
| ms-usuarios | 3001 | MongoDB Atlas | `/api/usuarios` |
| ms-productos | 3002 | PostgreSQL | `/api/productos` |
| ms-clientes | 3003 | MongoDB Atlas | `/api/clientes` |
| ms-pedidos | 3004 | PostgreSQL | `/api/pedidos` |
| frontend | 5173 | — | — |

## Tecnologías

Node.js · Express · http-proxy-middleware · express-rate-limit · JWT · PostgreSQL (`pg`) · MongoDB Atlas · React · React Router · Context API · Vite

## Instalación

Requisitos: Node.js 18 o superior, una base PostgreSQL y un cluster de MongoDB Atlas.

1. Crear las tablas de PostgreSQL con `ms-productos/sql/schema.sql` y `ms-pedidos/sql/schema.sql`.
2. En cada carpeta (`api-gateway`, `ms-*` y `frontend`):

   ```bash
   npm install
   cp .env.example .env   # completar con las credenciales propias
   npm run dev
   ```

3. Abrir el frontend en <http://localhost:5173>.

`GATEWAY_SECRET` tiene que tener el mismo valor en el gateway y en todos los microservicios.

> **Importante:** los archivos `.env` con credenciales reales nunca se suben al repositorio. Solo se versionan los `.env.example`.

## Estructura

```text
api-gateway/    Gateway: autenticación, rate limiting y proxy
ms-usuarios/    Registro, login y emisión de JWT
ms-productos/   Catálogo de productos y cotización
ms-clientes/    Clientes y direcciones geocodificadas
ms-pedidos/     Pedidos y su detalle
frontend/       SPA en React + Vite
docs/           Script de generación de la estructura
```
