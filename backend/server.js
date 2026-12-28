// Entry point: prepare the database, then start the HTTP server.
const { app, pool, initDb, PORT } = require('./app');

initDb().then(() => {
  const server = app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));

  // Kubernetes sends SIGTERM when it stops a pod: finish open requests, then exit quickly
  process.on('SIGTERM', () => {
    server.close(() => pool.end().finally(() => process.exit(0)));
    server.closeIdleConnections();
  });
}).catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
