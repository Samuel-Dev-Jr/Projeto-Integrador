// =================================
//   CONTROLLER: CONTA
//   Quem está logado e o cadastro no SpyCode.
//   O login em si é do Firebase. Aqui só guardamos a pessoa na tabela
//   desenvolvedor, para ligar os repositórios e os escaneamentos a ela.
// =================================

const desenvolvedorModel = require("../models/desenvolvedorModel");

// O tamanho da coluna nome no banco
const NOME_MAXIMO = 120;

// GET /api/eu: funciona antes e depois do cadastro
async function eu(req, res) {
    if (req.usuario.id_desenvolvedor === null) {
        // Entrou no Firebase, mas ainda não está na tabela desenvolvedor
        return res.status(200).json({
            cadastrado: false,
            email_confirmado: req.usuario.email_confirmado,
            nome: req.usuario.nome,
            email: req.usuario.email
        });
    }

    const desenvolvedor = await desenvolvedorModel.buscarPorId(req.usuario.id_desenvolvedor);

    res.status(200).json({
        cadastrado: true,
        email_confirmado: true,
        id_desenvolvedor: desenvolvedor.id_desenvolvedor,
        nome: desenvolvedor.nome,
        email: desenvolvedor.email,
        login: desenvolvedor.login,
        data_cadastro: desenvolvedor.data_cadastro,
        // do banco vem 1 ou 0; o site espera true ou false
        github_conectado: desenvolvedor.github_conectado === 1
    });
}

// POST /api/cadastro: cria a pessoa na tabela desenvolvedor.
// O e-mail vem do token do Firebase, nunca do corpo do pedido:
// assim ninguém se cadastra com o e-mail de outra pessoa.
async function cadastrar(req, res) {
    if (!req.usuario.email_confirmado) {
        return res.status(403).json({ erro: "Confirme o seu e-mail pelo link que enviamos antes de criar a conta." });
    }

    if (req.usuario.id_desenvolvedor !== null) {
        return res.status(409).json({ erro: "Você já tem cadastro." });
    }

    // No Express 5, req.body é undefined quando o pedido vem sem corpo
    const body = req.body || {};

    // O nome é opcional: sem ele, usa o nome do login ou o começo do e-mail
    let nome = typeof body.nome === "string" ? body.nome.trim() : "";
    if (nome === "") {
        nome = req.usuario.nome || req.usuario.email.split("@")[0];
    }
    if (nome.length > NOME_MAXIMO) {
        return res.status(400).json({ erro: "O nome pode ter no máximo " + NOME_MAXIMO + " caracteres." });
    }

    let idDesenvolvedor;
    try {
        idDesenvolvedor = await desenvolvedorModel.criar(nome, req.usuario.email);
    } catch (erro) {
        // Dois pedidos ao mesmo tempo: o segundo bate no UNIQUE do e-mail
        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ erro: "Você já tem cadastro." });
        }
        throw erro;
    }

    res.status(201).json({ id_desenvolvedor: idDesenvolvedor, nome: nome, email: req.usuario.email });
}

module.exports = { eu, cadastrar };
