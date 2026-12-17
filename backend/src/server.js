// =============================================================
// server.js - ponto de partida do back-end
// Carrega o .env, importa o app e liga o servidor numa porta.
// =============================================================

// 1ª linha: carrega o .env para process.env antes de qualquer outro arquivo
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor PetVida rodando em http://localhost:${PORT}`);
});
