// =============================================================
// generateToken.js - cria o token de login (JWT)
// O token guarda o id e o perfil do funcionário, assinados com o
// JWT_SECRET. Quem não conhece o segredo não consegue falsificá-lo.
// Atenção: o conteúdo do token pode ser lido por qualquer pessoa,
// por isso nunca se coloca senha ou dado sensível nele.
// =============================================================

const jwt = require('jsonwebtoken');

function generateToken(funcionario) {
    return jwt.sign(
        {
            id: funcionario.id_funcionario,
            perfil: funcionario.perfil
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
}

module.exports = generateToken;
