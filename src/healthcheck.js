// Healthcheck del contenedor: sale con 0 si /healthz responde 200.
// Usa fetch de Node para no depender de curl ni wget en la imagen.
const port = Number(process.env.PORT ?? 3000);

try {
  const res = await fetch(`http://127.0.0.1:${port}/healthz`, {
    signal: AbortSignal.timeout(3000),
  });
  process.exit(res.ok ? 0 : 1);
} catch {
  process.exit(1);
}
