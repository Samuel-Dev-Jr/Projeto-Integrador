// =============================================================
// app.js - monta a aplicação Express
// Define as regras que valem para todos os pedidos e liga as rotas.
// =============================================================

const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Transforma o JSON enviado pelo front-end em req.body
app.use(express.json());

// Rota de teste: confirma que a API está no ar
app.get('/', (req, res) => {
    res.status(200).json({ msg: 'API PetVida funcionando!' });
});

// Tudo que começa com /auth vai para o arquivo de rotas de autenticação
app.use('/auth', authRoutes);

// Endereço que não existe: responde 404 em JSON
app.use((req, res) => {
    res.status(404).json({ msg: `Rota ${req.method} ${req.originalUrl} não encontrada.` });
});

// Erros que escaparam dos controllers (ex.: JSON mal formatado no corpo)
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ msg: 'JSON inválido no corpo da requisição.' });
    }
    console.error(err);
    return res.status(500).json({ msg: 'Erro interno no servidor.' });
});

module.exports = app;
