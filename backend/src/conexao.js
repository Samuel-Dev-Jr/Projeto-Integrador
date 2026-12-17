// =================================
//   SPYCODE - CONEXÃO COM O BANCO
//   Um "pool" guarda algumas conexões abertas com o MySQL e
//   empresta uma para cada consulta. Assim o servidor não abre
//   e fecha uma conexão nova a cada pedido.
// =================================

const mysql = require("mysql2/promise");

const banco = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USUARIO,
    password: process.env.DB_SENHA,
    database: process.env.DB_NOME,
    // no máximo 10 conexões ao mesmo tempo; os pedidos a mais esperam a vez
    connectionLimit: 10
});

module.exports = banco;
