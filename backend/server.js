// Entry point: prepare the database, then start the HTTP server.
const { app, initDb, PORT } = require('./app');

initDb().then(() => app.listen(PORT, () => console.log(`Backend listening on ${PORT}`)));
