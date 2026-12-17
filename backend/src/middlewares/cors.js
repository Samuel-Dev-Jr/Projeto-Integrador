// =================================
//   MIDDLEWARE: CORS
//   O site abre em um endereço (o Live Server, 127.0.0.1:5500) e a API
//   em outro (localhost:3000). Por segurança, o navegador bloqueia um
//   endereço de pedir dados ao outro, a não ser que a API diga que pode.
//   Este middleware libera SÓ o endereço do nosso site, e nenhum outro.
// =================================

// O endereço do site vem do .env. Se não tiver, usa o do Live Server.
const ORIGEM_SITE = process.env.ORIGEM_SITE || "http://127.0.0.1:5500";

function cors(req, res, next) {
    // Só responde "pode" para o nosso site; qualquer outro site é barrado pelo navegador
    if (req.headers.origin === ORIGEM_SITE) {
        res.setHeader("Access-Control-Allow-Origin", ORIGEM_SITE);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
        // "Authorization" é onde o site manda o token do login
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    // Antes de um POST ou DELETE, o navegador manda um pedido de teste (OPTIONS)
    // para perguntar se pode. Respondemos "sem conteúdo" e paramos aqui.
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
}

module.exports = cors;
