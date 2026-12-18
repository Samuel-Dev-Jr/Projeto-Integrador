require('dotenv').config();
const express = require('express');
const app = express();
const db = require('./config/banco');

const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');


if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {throw new Error("Defina JWT_SECRET com pelo menos 32 caracteres no arquivo .env")}

app.use(helmet());

app.use(cors());

app.use(express.json({ limit: '20kb' }));

function segundos(valor) {let result = valor * 1000; return result};
function minutos(valor) {let result = valor * 60 * 1000; return result};
const rateTempo = minutos(15) + segundos(0);

app.use('/api', (req, res) => {res.status(404).json({ error: "Rota não encontrada" })})

app.use((error, req, res, next) => {
    console.error(error);

    if (res.headerSent) {return next(error)};

    res.status(500).json({ msg: "Erro interno do servidor" });
})

app.get('/teste', async (req, res, next) => {
    try {
        await db.execute('SELECT 1');
        return res.status(200).json({ msg: "Conectado com sucesso" })
    } catch (error) {
        next(error)
    }
});



module.exports = app;