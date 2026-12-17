// =================================
//   MIDDLEWARE: DONO DO ESCANEAMENTO
//   Estar logado não basta: a pessoa só pode ver os SEUS escaneamentos.
//   Sem esta conferência, alguém logado poderia trocar o número na URL
//   (/api/escaneamentos/1, /2, /3...) e ler os achados e segredos
//   mascarados dos projetos de outras pessoas. Essa falha se chama
//   IDOR, e é justamente o tipo de problema que o SpyCode aponta nos
//   projetos dos outros.
//
//   Use DEPOIS de autenticacao, exigirCadastro e validarId("id").
// =================================

const banco = require("../conexao");

async function donoDoEscaneamento(req, res, next) {
    const [linhas] = await banco.query(
        "SELECT id_escaneamento FROM escaneamento WHERE id_escaneamento = ? AND id_desenvolvedor = ?",
        [req.params.id, req.usuario.id_desenvolvedor]
    );

    // Respondemos 404 ("não encontrado") tanto quando o escaneamento não existe
    // quanto quando ele é de outra pessoa. Assim ninguém descobre quais
    // números existem só testando a URL.
    if (linhas.length === 0) {
        return res.status(404).json({ erro: "Escaneamento não encontrado." });
    }

    next();
}

module.exports = donoDoEscaneamento;
