// =============================================================
// authControllers.js - o trabalho de verdade das rotas de /auth
// login, perfil, cadastrar, listar e desativar funcionários.
// Todas as consultas usam ? (consultas parametrizadas).
// =============================================================

const bcrypt = require('bcryptjs');
const db = require('../config/configDB');
const generateToken = require('../utils/generateToken');

const PERFIS = ['recepcionista', 'veterinario', 'gerente'];

// -------------------------------------------------------------
// POST /auth/login  -  body: { email, senha }
// -------------------------------------------------------------
exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ msg: 'Informe e-mail e senha.' });
        }

        // 1. Busca o funcionário pelo e-mail (e o CRMV, se for veterinário)
        const [rows] = await db.query(
            `SELECT f.id_funcionario, f.nome, f.email, f.senha_hash, f.perfil, f.ativo, v.crmv
               FROM funcionario f
               LEFT JOIN veterinario v ON v.id_funcionario = f.id_funcionario
              WHERE f.email = ?`,
            [email]
        );

        // Mesma mensagem para e-mail inexistente e senha errada:
        // assim ninguém descobre quais e-mails estão cadastrados.
        if (rows.length === 0) {
            return res.status(401).json({ msg: 'E-mail ou senha inválidos.' });
        }

        const funcionario = rows[0];

        // 2. Compara a senha digitada com o hash guardado no banco
        const senhaCorreta = await bcrypt.compare(senha, funcionario.senha_hash);
        if (!senhaCorreta) {
            return res.status(401).json({ msg: 'E-mail ou senha inválidos.' });
        }

        // 3. RN06: funcionário desativado não entra
        if (funcionario.ativo !== 1) {
            return res.status(403).json({ msg: 'Acesso desativado. Procure a gerência.' });
        }

        // 4. Gera o token com id e perfil
        const token = generateToken(funcionario);

        return res.status(200).json({
            msg: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: funcionario.id_funcionario,
                nome: funcionario.nome,
                email: funcionario.email,
                perfil: funcionario.perfil,
                crmv: funcionario.crmv            // null para quem não é veterinário
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Erro interno no servidor.' });
    }
};

// -------------------------------------------------------------
// GET /auth/perfil  (precisa de token)
// O id vem do token, colocado em req.usuario pelo middleware.
// -------------------------------------------------------------
exports.perfil = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT f.id_funcionario, f.nome, f.email, f.telefone, f.perfil, v.crmv
               FROM funcionario f
               LEFT JOIN veterinario v ON v.id_funcionario = f.id_funcionario
              WHERE f.id_funcionario = ?`,
            [req.usuario.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ msg: 'Funcionário não encontrado.' });
        }

        return res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Erro interno no servidor.' });
    }
};

// -------------------------------------------------------------
// POST /auth/funcionarios  (só gerente)
// body: { nome, email, senha, telefone, perfil, crmv }
// crmv é obrigatório quando o perfil é 'veterinario'.
// -------------------------------------------------------------
exports.cadastrar = async (req, res) => {
    const { nome, email, senha, telefone, perfil, crmv } = req.body;

    // 1. Validações
    if (!nome || !email || !senha || !telefone || !perfil) {
        return res.status(400).json({
            msg: 'Preencha nome, email, senha, telefone e perfil.'
        });
    }
    if (!PERFIS.includes(perfil)) {
        return res.status(400).json({
            msg: `Perfil inválido. Use: ${PERFIS.join(', ')}.`
        });
    }
    if (perfil === 'veterinario' && !crmv) {
        return res.status(400).json({ msg: 'Veterinário precisa do número do CRMV.' });
    }
    if (String(senha).length < 6) {
        return res.status(400).json({ msg: 'A senha precisa ter pelo menos 6 caracteres.' });
    }

    // 2. Uma transação: funcionário e veterinário são gravados juntos.
    //    Se uma parte falhar, nada é gravado.
    let conexao;
    try {
        conexao = await db.getConnection();     // pega uma conexão só para esta transação
        const senhaHash = await bcrypt.hash(String(senha), 10);

        await conexao.beginTransaction();

        const [resultado] = await conexao.query(
            `INSERT INTO funcionario (nome, email, senha_hash, telefone, perfil)
             VALUES (?, ?, ?, ?, ?)`,
            [nome, email, senhaHash, telefone, perfil]
        );
        const idNovo = resultado.insertId;

        if (perfil === 'veterinario') {
            await conexao.query(
                'INSERT INTO veterinario (id_funcionario, crmv) VALUES (?, ?)',
                [idNovo, crmv]
            );
        }

        await conexao.commit();

        return res.status(201).json({
            msg: 'Funcionário cadastrado com sucesso!',
            id_funcionario: idNovo
        });
    } catch (error) {
        if (conexao) await conexao.rollback();  // desfaz o que tiver sido gravado

        // RN07: e-mail repetido (ou CRMV repetido) é barrado pelo UNIQUE do banco
        if (error.code === 'ER_DUP_ENTRY') {
            const campo = error.message.includes('crmv') ? 'CRMV' : 'E-mail';
            return res.status(409).json({ msg: `${campo} já cadastrado.` });
        }
        console.error(error);
        return res.status(500).json({ msg: 'Erro interno no servidor.' });
    } finally {
        if (conexao) conexao.release();   // devolve a conexão ao pool, dando certo ou errado
    }
};

// -------------------------------------------------------------
// GET /auth/funcionarios  (só gerente)
// Lista todos, inclusive os desativados (que continuam no histórico).
// -------------------------------------------------------------
exports.listar = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT f.id_funcionario, f.nome, f.email, f.telefone, f.perfil, f.ativo, v.crmv
               FROM funcionario f
               LEFT JOIN veterinario v ON v.id_funcionario = f.id_funcionario
              ORDER BY f.ativo DESC, f.nome`
        );
        return res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Erro interno no servidor.' });
    }
};

// -------------------------------------------------------------
// PATCH /auth/funcionarios/:id/desativar  (só gerente)
// RN06: funcionário que sai é desativado, nunca apagado.
// -------------------------------------------------------------
exports.desativar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ msg: 'Id inválido.' });
        }
        if (id === req.usuario.id) {
            return res.status(400).json({ msg: 'Você não pode desativar o seu próprio acesso.' });
        }

        const [resultado] = await db.query(
            'UPDATE funcionario SET ativo = 0 WHERE id_funcionario = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ msg: 'Funcionário não encontrado.' });
        }

        return res.status(200).json({ msg: 'Funcionário desativado.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: 'Erro interno no servidor.' });
    }
};
