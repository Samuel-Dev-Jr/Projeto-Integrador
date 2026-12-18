const app = require('./src/app');
const db = require('./src/config/banco');
require('dotenv').config();

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST;

const server = app.listen(PORT, () => {console.log(`✅ rodando em http://127.0.0.1:${PORT}`)});

async function endServer() {
    server.close( async () => {
        await db.end()
    })
}

process.on('SIGINT', endServer);
process.on('SIGTERM', endServer);