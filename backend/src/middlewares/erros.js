// =================================
//   MIDDLEWARES: ERROS
//   Ficam no FIM do servidor.js, depois de todas as rotas.
//
//   rotaNaoEncontrada: o pedido passou por todas as rotas e nenhuma
//   serviu (endereço digitado errado, por exemplo). Responde 404.
//
//   tratarErros: pega qualquer erro que aconteceu no caminho (o banco
//   fora do ar, um bug numa rota...). O Express sabe que é o de erros
//   porque ele recebe QUATRO parâmetros (erro, req, res, next).
// =================================

function rotaNaoEncontrada(req, res) {
    res.status(404).json({ erro: "Esse endereço não existe na API." });
}

// O "next" não é usado, mas precisa estar aqui: é o 4º parâmetro
// que faz o Express reconhecer esta função como tratamento de erro.
// eslint-disable-next-line no-unused-vars
function tratarErros(erro, req, res, next) {
    // Corpo do pedido com JSON quebrado ou grande demais: o erro é de quem mandou
    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "Os dados enviados estão em um formato inválido." });
    }
    if (erro.type === "entity.too.large") {
        return res.status(413).json({ erro: "Os dados enviados são grandes demais." });
    }

    // O detalhe do erro vai só para o terminal do servidor, para o grupo investigar.
    // Mostramos só a mensagem, sem o corpo do pedido, para nenhuma senha ou token parar no log.
    console.error("[" + new Date().toISOString() + "] " + req.method + " " + req.path + ":", erro.message);

    // Para quem pediu, uma frase genérica: o detalhe do erro poderia revelar
    // nomes de tabelas, caminhos de pastas ou versões, que ajudam um atacante.
    res.status(500).json({ erro: "Algo deu errado no servidor. Tente de novo em instantes." });
}

module.exports = { rotaNaoEncontrada, tratarErros };
