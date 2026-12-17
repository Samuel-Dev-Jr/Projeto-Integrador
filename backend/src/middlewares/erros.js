

function rotaNaoEncontrada(req, res) {
    res.status(404).json({ erro: "Esse endereço não existe na API." });
}

function tratarErros(erro, req, res, next) {

    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "Os dados enviados estão em um formato inválido." });
    }
    if (erro.type === "entity.too.large") {
        return res.status(413).json({ erro: "Os dados enviados são grandes demais." });
    }

    console.error("[" + new Date().toISOString() + "] " + req.method + " " + req.path + ":", erro.message);

    res.status(500).json({ erro: "Algo deu errado no servidor. Tente de novo em instantes." });
}

module.exports = { rotaNaoEncontrada, tratarErros };
