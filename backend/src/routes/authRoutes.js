// =============================================================
// authRoutes.js - liga cada endereço à função que vai atender
// Todas começam com /auth (definido no app.js).
// A ordem importa: os middlewares rodam da esquerda para a direita.
// =============================================================

const express = require('express');
const router = express.Router();

const authController = require('../controllers/authControllers');
const { verificarToken, permitir } = require('../middlewares/authMiddleware');

// Público: qualquer funcionário faz login
router.post('/login', authController.login);                    // POST  /auth/login

// Qualquer funcionário logado vê os próprios dados
router.get('/perfil', verificarToken, authController.perfil);   // GET   /auth/perfil

// Só a gerente cadastra, lista e desativa funcionários
router.post('/funcionarios',
    verificarToken, permitir('gerente'), authController.cadastrar);  // POST  /auth/funcionarios

router.get('/funcionarios',
    verificarToken, permitir('gerente'), authController.listar);     // GET   /auth/funcionarios

router.patch('/funcionarios/:id/desativar',
    verificarToken, permitir('gerente'), authController.desativar);  // PATCH /auth/funcionarios/3/desativar

module.exports = router;
