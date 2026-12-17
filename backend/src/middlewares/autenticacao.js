// =================================
//   MIDDLEWARE: AUTENTICAÇÃO
//   Planejamento, parte 8: "Todos os endereços exigem login".
//
//   Como funciona:
//   1. Depois do login, o site pede ao Firebase um "token" (um texto
//      assinado que prova quem a pessoa é) e manda esse token em cada
//      pedido, no cabeçalho:  Authorization: Bearer <token>
//   2. Aqui o servidor pergunta ao Firebase se o token é verdadeiro
//      e não venceu. Ninguém consegue inventar um token válido.
//   3. Se for válido, busca a pessoa na tabela desenvolvedor pelo e-mail
//      e guarda tudo em req.usuario, para as rotas usarem.
// =================================

const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const banco = require("../conexao");

// Para só CONFERIR tokens, o Firebase precisa apenas do id do projeto
// (o mesmo projectId do login.js). Não precisa de senha nem de chave secreta.
initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });

async function autenticacao(req, res, next) {
    const cabecalho = req.headers.authorization || "";

    // O cabeçalho tem de começar com "Bearer " e depois vem o token
    if (!cabecalho.startsWith("Bearer ")) {
        return res.status(401).json({ erro: "Faça login para continuar." });
    }

    const token = cabecalho.slice("Bearer ".length);

    let dadosToken;
    try {
        // Confere a assinatura e a validade do token
        dadosToken = await getAuth().verifyIdToken(token);
    } catch (erro) {
        // Token falso, vencido ou de outro projeto.
        // Não mostramos o motivo exato para não ajudar quem está tentando burlar.
        return res.status(401).json({ erro: "Sua sessão expirou. Entre de novo." });
    }

    // Busca a pessoa no nosso banco. Usamos "?" no lugar do valor para o
    // mysql2 tratar o e-mail como texto e não como parte do SQL
    // (isso evita SQL injection).
    const [linhas] = await banco.query(
        "SELECT id_desenvolvedor, nome, login FROM desenvolvedor WHERE email = ?",
        [dadosToken.email]
    );

    const desenvolvedor = linhas[0];

    // Daqui em diante, qualquer rota sabe quem está fazendo o pedido.
    // id_desenvolvedor fica null se a pessoa entrou no Firebase mas ainda
    // não está na tabela (o primeiro acesso, por exemplo). A rota /api/eu
    // é quem decide o que fazer nesse caso.
    req.usuario = {
        uid: dadosToken.uid,
        email: dadosToken.email,
        nome: desenvolvedor ? desenvolvedor.nome : dadosToken.name || null,
        id_desenvolvedor: desenvolvedor ? desenvolvedor.id_desenvolvedor : null
    };

    next();
}

// Para as rotas que só funcionam com a pessoa já cadastrada na tabela
// desenvolvedor (todas, menos a /api/eu). Use sempre DEPOIS da autenticacao.
function exigirCadastro(req, res, next) {
    if (!req.usuario || req.usuario.id_desenvolvedor === null) {
        return res.status(403).json({ erro: "Termine o cadastro antes de continuar." });
    }
    next();
}

module.exports = { autenticacao, exigirCadastro };
