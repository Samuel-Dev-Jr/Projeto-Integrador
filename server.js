const app = require('./backend/src/app');
const db = require('./backend/src/config/db');

const ServerPort = Number(process.env.PORT) || 3000;
const host = Number(process.env.HOST) || 'localhost';

app.get('/teste', (req, res) => {
    res.status(200).json({msg: "conectado"});
    
})

const server = app.listen(ServerPort, () => {
    console.log(`Servidor do Spycode rodando na porta http://${host}:${ServerPort}`);

})

  async function encerrar() {
        server.close( async () => {
            await  db.end();
            process.exit(0);

       })

    }

    process.on('SIGNIT',encerrar);
    process.on('SIGTERM',encerrar);
