# Índice técnico de Blupy Dash

Blupy Dash es el frontend web de administración de Blupy. Este índice parte de `blupy-dash@a5ad281` (`main`) y cruza sus servicios HTTP con `blupy-core@8c980c6` (`dev`). El cruce se hizo por método y ruta en el código local.

## Entradas y arquitectura

- [src/main.tsx](src/main.tsx) monta React. [src/root.tsx](src/root.tsx) configura React Query y el proveedor de sesión. [src/app/index.tsx](src/app/index.tsx) configura React Router y el tema MUI y elige las páginas públicas o privadas según la sesión.
- [src/app/auth/index.tsx](src/app/auth/index.tsx) registra las rutas privadas y carga varias pantallas bajo demanda. [src/constants/menu.ts](src/constants/menu.ts) alimenta el menú lateral de [AuthLayout](src/layout/auth/AuthLayout.tsx).
- Las pantallas viven en `src/app/`. La mayoría de las consultas y mutaciones se organizan por módulo en `src/core/hooks/`. Los clientes HTTP viven en `src/services/api/` y los contratos TypeScript en `src/services/dto/`. [src/services/index.ts](src/services/index.ts) reúne la mayoría de los servicios. El módulo de actualizaciones importa su servicio directamente.
- [src/services/base.ts](src/services/base.ts) configura Axios con el host de [src/constants/config.ts](src/constants/config.ts), el prefijo `/rest` y los encabezados `x-api-key` y `Accept: application/json`. El [registro administrativo de Blupy Core](../blupy-core/routes/rest.php) aplica `auth:admin` a las operaciones consumidas por el panel después del login. Algunas exigen además `permiso.admin`.
- [src/providers/AuthProvider.tsx](src/providers/AuthProvider.tsx) guarda `userData` en `sessionStorage` cuando el login solicita persistencia. Al restaurar la sesión comprueba la expiración del JWT y llama a `GET /rest/check`. Al salir borra la sesión y la caché de React Query.

## Mapa por flujo

Las rutas HTTP de la tercera columna usan el prefijo `/rest`.

| Flujo | Rutas de pantalla | Servicio y rutas HTTP |
| --- | --- | --- |
| Sesión | Login público y `/logout` | [auth.ts](src/services/api/auth.ts) · `POST /login`, `GET /check` |
| Inicio | `/` | [estadisticas.ts](src/services/api/estadisticas.ts) · `GET /estadisticas/totales` |
| Clientes | `/clientes`, `/clientes/foto-cedula`, `/clientes/cambiar-contrasena` | [clientes.ts](src/services/api/clientes.ts) · `GET /clientes`, `GET /clientes/buscar`, `POST /clientes/actualizar-foto-cedula/{id}`, `PUT /clientes/restablecer-contrasena`, `PUT /clientes/estado` |
| Adjuntos | `/adjuntos`, `/agregar-adjunto/:id` | [adjuntos.ts](src/services/api/adjuntos.ts) · `GET /clientes/adjuntos/{id}`, `POST /clientes/agregar-adjunto/{id}` |
| Solicitudes | `/solicitudes` | [solicitudes.ts](src/services/api/solicitudes.ts) · `GET /solicitudes`, `GET /solicitudes/buscar`, `POST /solicitudes/aprobar`, `PUT /solicitudes/actualizar-solicitud` |
| Contratos | `/contratos/pordocumento`, `/contratos/porcodigo` | [consultas.ts](src/services/api/consultas.ts) · `GET /contrato/cedula`, `GET /contrato/codigo`. La aprobación usa el servicio de solicitudes. |
| Farma | `/farma/clientes/ficha`, `/farma/clientes/codigo`, `/farma/movimientos` | [farma.ts](src/services/api/farma.ts) · `GET /consultas/cedula`, `GET /consultas/codigo`, `GET /consultas/movimientos` |
| Notificaciones | `/notificaciones/individual`, `/notificaciones/difusion`, `/notificaciones/sms` | [notificaciones.ts](src/services/api/notificaciones.ts) · `GET /notificacion/ficha`, `POST /notificacion/individual`, `POST /notificacion/wa`, `POST /notificacion/difusion`, `POST /notificacion/enviar-sms` |
| Ventas | `/ventas/por-factura`, `/ventas/por-codigo/:codigo`, `/ventas/acumuladas`, `/ventas/acumuladas-mes`, `/ventas/periodo-forma` | [ventas.ts](src/services/api/ventas.ts) · `GET /ventas/por-factura`, `GET /ventas/por-codigo`, `GET /ventas/acumulados`, `GET /ventas/acumulados-mes`, `GET /ventas/periodo-forma` |
| Actualizaciones | `/actualizaciones/ventas-fecha` | [actualizaciones.ts](src/services/api/actualizaciones.ts) · `POST /jobs/update-ventas-farma` |

## Estado observado en el código

- `/ventas/por-fecha`, `/ventas/comparativa` y `/farma/comisiones` están registradas y muestran únicamente un encabezado.
- El menú apunta a `/ventas/alianzas`, `/actualizaciones/sucursales`, `/actualizaciones/perfiles-farma` y `/actualizaciones/perfiles-alianzas`. Esos destinos caen en la página 404. Blupy Core sí registra trabajos para actualizar sucursales y perfiles.
- Blupy Core tiene rutas administrativas para listar, consultar y decidir solicitudes de préstamos. Este checkout del panel solo integra el flujo de solicitudes de crédito existente.
- [.env.example](.env.example) está desalineado con [src/constants/config.ts](src/constants/config.ts). La configuración activa usa `VITE_APP_PRODUCTION`, `VITE_API_BASE_URL`, `VITE_API_BASE_DEV_URL`, `VITE_PUBLIC_PATH`, `VITE_PUBLIC_PATH_DEV`, `VITE_PATH` y `VITE_X_API_KEY`.

## Desarrollo y despliegue

- [package.json](package.json) define React 18, TypeScript, Vite, MUI, React Router, TanStack Query y Axios. `npm run dev` inicia en el puerto `1232`. `npm run build` comprueba TypeScript y genera `site/` según [vite.config.ts](vite.config.ts). `npm run preview` sirve la compilación local.
- [deploy.yml](.github/workflows/deploy.yml) se activa con pushes a `dev` y ejecuta `npm ci` y `npm run build` en el servidor de desarrollo. [.htaccess](.htaccess) reescribe las rutas del frontend hacia `index.html` para la navegación directa.
- `tsc --noEmit` pasó. `npm run lint` falla por un aviso de `react-refresh/only-export-components` en [provider.tsx](src/app/auth/notificaciones/individual/provider.tsx#L64). El script admite cero avisos.
