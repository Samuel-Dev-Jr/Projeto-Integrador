require('dotenv').config();
/** Importar biblioteca bcrypt para gerar e comparar hash de senhas */
const bcrypt = require('bcryptjs');
const model = require('../models/authModel')
/** Importar biblioteca JWT para manipular token */
const jwt = require("jsonwebtoken");

const emailLimite = 150;
const senhaLimite = 72;
const nomeLimite = 120;

/** Gerar token the autenticação
 *  @returns
 *  @param {object} usuario  */
function generateUserToken(usuario) {
    return jwt.sign(
        { sub: usuario.id, nome: usuario.nome, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }            
    )
}

/** Exigir: 
 * mínimo 8 caracteres;
 * uma letra minúscula;
 * uma letra maiúscula;
 * um número;
 * um caractere especial;
 * sem espaços;*/
const senhaRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,72}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Função que registra e Trata a requisição para cadastrar uma nova conta.

/** Cadastrar desenvolvedor 
 * @returns
 * @param {object} req  */
async function cadastrar(req, res, next) {
    try {
        const user = req.body;
        
        if (  
            !user ||
            typeof user.nome !== 'string' ||
            typeof user.senha !== 'string' ||
            typeof user.email !== 'string' ||
            !user.nome.replaceAll(" ", "") ||
            !user.email.replaceAll(" ", "") ||
            !user.senha.replaceAll(" ", "")
        ) {
            return res.status(400).json({ error: "Campos inválidos" });
        }

        if (!senhaRegex.test(user.senha)) {return res.status(400).json({ error: "Senha precisa ter no mínimo 8 caracteres, uma letra minúscula, uma letra maiúscula, um número, um caractere especial, e sem espaços" })};

        if (!emailRegex.test(user.email)) {return res.status(400).json({ error: "Campo email inválido" })};

        if (user.nome.trim().length > nomeLimite) {return res.status(400).json({ error: "Campo nome ultrapassou o limite de caractéres" })};

        if (user.email.replaceAll(" ", "").length > emailLimite) {return res.status(400).json({ error: "Campo email ultrapassou o limite de caractéres" })};

        if (user.senha.replaceAll(" ", "").length > senhaLimite) {return res.status(400).json({ error: "Campo senha ultrapassou o limite de caractéres" })};

        user.email = user.email.replaceAll(" ", "").toLowerCase();

        const result = await model.getUserByEmail(user.email);

        if (result !== null) {return res.status(409).json({ error: "Usuário já cadastrado "})};

        user.nome = user.nome.trim();
        user.senha = user.senha.replaceAll(" ", "");
        user.senha = await bcrypt.hash(user.senha, 12);
    
        const create = await model.createUser(user);
    
        res.status(201).json({ msg: "Usuário cadastrado com sucesso", id: create });
        
    } catch (error) {
        next(error)
    }
}

/** Logar usuário
 * @returns 
 * @param {object} req */
async function login(req, res, next) {
    try {
        const user = req.body;
            
        if (  
                !user ||
                typeof user.senha !== 'string' ||
                typeof user.email !== 'string' ||
                !user.email.replaceAll(" ", "") ||
                !user.senha.replaceAll(" ", "")
            ) {
            return res.status(400).json({ error: "Campos inválidos ou faltando" });
        }    
    
        if (!emailRegex.test(user.email)) {return res.status(400).json({ error: "Campo email inválido" })};
    
        if (user.email.replaceAll(" ", "").length > emailLimite) {return res.status(400).json({ error: "Campo email ultrapassou o limite de caractéres" })};
    
        if (user.senha.replaceAll(" ", "").length > senhaLimite) {return res.status(400).json({ error: "Campo senha ultrapassou o limite de caractéres" })};
    
        if(user.senha.includes(" ")) {return res.status(400).json({ error: "Senha não pode ter espaços" })};

        user.senha = user.senha.replaceAll(" ", "");
        
        const result = await model.getUserByEmail(user.email);

        if (result == null) {return res.status(404).json({ error: "Usuário ou senha incorretos"})};

        const senhaMatch = await bcrypt.compare(user.senha, result.senha);

        if (!senhaMatch) {{return res.status(404).json({ error: "Usuário ou senha incorretos" })}};

        const login = {
            token: generateUserToken(result.id_desenvolvedor),
            id: result.id_desenvolvedor
        };

        return res.status(200).json(login);

    } catch (error) {
        next(error)         
    }


};

// const res = {
//     status(code) {
//         console.log("Status:", code);

//         return {
//             json(data) {
//             console.log("JSON:", data);
//             }
//         };
//     }
// };

// const req = {
//     body: {
//         nome: "Professor",
//         email: "professor2@senac.com",
//         senha: "654321aA@"
//     }
// }

module.exports = { login, cadastrar };
