# app-prueba

App mínima Express + Postgres para probar el circuito del VPS (fase 3 del plan en el repo `infra`). Cuenta visitas en una tabla: si el contador sigue después de `down`/`up` o de reiniciar el server, los datos persisten.

| Ruta | Qué hace |
| --- | --- |
| `GET /` | Suma una visita y devuelve `{"visitas": N, "primera": fecha}` |
| `GET /healthz` | `200` si la base contesta, `503` si no |

Configuración por variables de entorno: `PORT` (por defecto `3000`) y las de libpq (`PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`).

## Imagen

El workflow `Imagen` construye para arm64 en `ubuntu-24.04-arm`, levanta la imagen contra un Postgres 18 y, si la prueba pasa en `main`, la sube como `ghcr.io/bruno-lom/app-prueba:sha-<commit>`. No se publica `latest`: el compose del server fija el tag.

Las dependencias, la imagen base y las acciones (fijadas por SHA) las actualiza Dependabot.
