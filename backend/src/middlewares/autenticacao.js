// =================================
//   MIDDLEWARE: AUTENTICAÇÃO
//   Confere o token de login do Firebase que o site manda no cabeçalho
//   Authorization. Depois dele, req.usuario diz quem está logado.
// =================================

const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const banco = require("../banco");

// Para conferir tokens basta o id do projeto: as chaves públicas vêm do Firebase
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

    // Sem e-mail não dá para saber quem é a pessoa no nosso banco
    if (!dadosToken.email) {
        return res.status(401).json({ erro: "O login não trouxe um e-mail. Entre de novo." });
    }

    // Conta de e-mail e senha só vale depois de a pessoa confirmar o e-mail.
    // Sem isso, alguém criaria uma conta com o e-mail de outra pessoa e veria
    // os repositórios e os achados dela. Google e GitHub já confirmam o e-mail.
    const emailConfirmado = !(dadosToken.firebase.sign_in_provider === "password" && !dadosToken.email_verified);

    // Busca a pessoa no nosso banco. O "?" faz o mysql2 tratar o e-mail como
    // texto e não como parte do SQL (isso evita SQL injection).
    let desenvolvedor;
    if (emailConfirmado) {
        const [linhas] = await banco.query(
            "SELECT id_desenvolvedor, nome FROM desenvolvedor WHERE email = ?",
            [dadosToken.email]
        );
        desenvolvedor = linhas[0];
    }

    req.usuario = {
        uid: dadosToken.uid,
        email: dadosToken.email,
        email_confirmado: emailConfirmado,
        nome: desenvolvedor ? desenvolvedor.nome : dadosToken.name || null,
        // null = entrou no Firebase, mas ainda não fez o cadastro no SpyCode
        id_desenvolvedor: desenvolvedor ? desenvolvedor.id_desenvolvedor : null
    };

    next();
}

// Para as rotas que só fazem sentido com a pessoa já na tabela desenvolvedor
function exigirCadastro(req, res, next) {
    if (!req.usuario || req.usuario.id_desenvolvedor === null) {
        return res.status(403).json({ erro: "Termine o cadastro antes de continuar." });
    }
    next();
}

module.exports = { autenticacao, exigirCadastro };
