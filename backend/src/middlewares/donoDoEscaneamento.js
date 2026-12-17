

const banco = require("../conexao");

async function donoDoEscaneamento(req, res, next) {
    const [linhas] = await banco.query(
        "SELECT id_escaneamento FROM escaneamento WHERE id_escaneamento = ? AND id_desenvolvedor = ?",
        [req.params.id, req.usuario.id_desenvolvedor]
    );


    if (linhas.length === 0) {
        return res.status(404).json({ erro: "Escaneamento não encontrado." });
    }

    next();
}

module.exports = donoDoEscaneamento;
