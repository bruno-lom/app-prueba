// App de prueba: cuenta visitas en Postgres. Sirve para comprobar que los
// datos sobreviven a down/up y a un reinicio del server.
//
// La conexión sale de las variables estándar de libpq que lee "pg":
// PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE.
import express from 'express';
import pg from 'pg';

const port = Number(process.env.PORT ?? 3000);
const pool = new pg.Pool({ max: 5 });

// Postgres puede tardar en aceptar conexiones aunque compose ya lo dé por
// sano; se reintenta un rato antes de rendirse.
async function prepararBase() {
  for (let intento = 1; intento <= 30; intento++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS visitas (
          id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          en   timestamptz NOT NULL DEFAULT now()
        )`);
      return;
    } catch (err) {
      console.error(`Base no disponible (intento ${intento}): ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('No se pudo conectar a la base');
}

const app = express();
app.disable('x-powered-by');

app.get('/', async (_req, res, next) => {
  try {
    await pool.query('INSERT INTO visitas DEFAULT VALUES');
    const { rows } = await pool.query(
      'SELECT count(*)::int AS visitas, min(en) AS primera FROM visitas',
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// Para el healthcheck: responde 200 solo si la base contesta.
app.get('/healthz', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'error interno' });
});

await prepararBase();
const server = app.listen(port, () => {
  console.log(`Escuchando en el puerto ${port}`);
});

// docker stop manda SIGTERM: se cierran las conexiones antes de salir.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`${signal} recibido, cerrando`);
    server.close(() => pool.end().then(() => process.exit(0)));
  });
}
