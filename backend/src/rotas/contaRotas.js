// =================================
//   ROTAS: CONTA
//   Liga cada endereço à função do controller, com os middlewares antes.
//   O servidor.js pendura este arquivo em /api, então "/eu" vira /api/eu.
// =================================

const express = require("express");
const contaController = require("../controllers/contaController");

const router = express.Router();

// Sem exigirCadastro: os dois precisam funcionar antes do cadastro
router.get("/eu", contaController.eu);
router.post("/cadastro", contaController.cadastrar);

module.exports = router;
