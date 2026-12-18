const db = require('../config/database');

/** Retorna um usuário pelo email 
 * @returns {object} 
 * @param {string} email    */
async function getUserByEmail(email) {
    const [rows] = await db.query('SELECT * FROM desenvolvedor WHERE email = ?', [email]);
    if (rows.length <= 0) {return null} else {return rows[0];}
};

/** Retorna um usuário pelo id
 * @returns {object}
 * @param {number} id    */
async function getUserById(id) {
    const [rows] = await db.query('SELECT * FROM desenvolvedor WHERE id_desenvolvedor = ?', [id_desenvolvedor]);
    return rows[0];
};

/** Cria usuário no banco de dados  
 * @returns {number} 
 * @param {object} reqUser  nome, email, senha   */
async function createUser(reqUser) {
    const [result] = await db.query('INSERT INTO desenvolvedor(nome, email, senha) VALUES (?, ?, ?)', [reqUser.nome, reqUser.email, reqUser.senha]);
    return result.insertId
};

// const reqUser = {
//     nome: '1',
//     email: '2',
//     senha: '3'
// };

// (async () => {
//     console.log(await createUser(reqUser))
// })()

module.exports = { createUser, getUserByEmail, getUserById };


