// =================================
//   MODEL: DESENVOLVEDOR
//   Só o SQL da tabela desenvolvedor. Quem decide o que responder é o controller.
//   O token_github nunca sai daqui: vira só "tem ou não tem" (github_conectado).
// =================================

const banco = require("../banco");

async function buscarPorId(idDesenvolvedor) {
    const [linhas] = await banco.query(
        `SELECT id_desenvolvedor, nome, email, login, data_cadastro,
                token_github IS NOT NULL AS github_conectado
         FROM desenvolvedor
         WHERE id_desenvolvedor = ?`,
        [idDesenvolvedor]
    );
    return linhas[0] || null;
}

async function buscarPorEmail(email) {
    const [linhas] = await banco.query(
        `SELECT id_desenvolvedor, nome, email, login, data_cadastro,
                token_github IS NOT NULL AS github_conectado
         FROM desenvolvedor
         WHERE email = ?`,
        [email]
    );
    return linhas[0] || null;
}

// Devolve o id novo. A data_cadastro o banco preenche sozinho (DEFAULT)
async function criar(nome, email) {
    const [resultado] = await banco.query(
        "INSERT INTO desenvolvedor (nome, email) VALUES (?, ?)",
        [nome, email]
    );
    return resultado.insertId;
}

module.exports = { buscarPorId, buscarPorEmail, criar };
