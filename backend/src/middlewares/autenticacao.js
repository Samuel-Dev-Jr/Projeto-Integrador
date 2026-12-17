
//   MIDDLEWARE: AUTENTICAÇÃO


const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const banco = require("../banco");


initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });

async function autenticacao(req, res, next) {
    const cabecalho = req.headers.authorization || "";

  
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

    let desenvolvedor = linhas[0];

    // Conta de e-mail e senha só vale depois de a pessoa confirmar o e-mail.
    // Sem isso, alguém criaria uma conta com o e-mail de outra pessoa
    // e veria os repositórios e os achados dela.
    if (dadosToken.firebase.sign_in_provider === "password" && !dadosToken.email_verified) {
        desenvolvedor = undefined;
    }

  
    req.usuario = {
        uid: dadosToken.uid,
        email: dadosToken.email,
        nome: desenvolvedor ? desenvolvedor.nome : dadosToken.name || null,
        id_desenvolvedor: desenvolvedor ? desenvolvedor.id_desenvolvedor : null
    };

    next();
}


function exigirCadastro(req, res, next) {
    if (!req.usuario || req.usuario.id_desenvolvedor === null) {
        return res.status(403).json({ erro: "Termine o cadastro antes de continuar." });
    }
    next();
}

module.exports = { autenticacao, exigirCadastro };
