// =================================
//   SPYCODE - CONEXÃO COM O BANCO
//   Um "pool" guarda algumas conexões abertas com o MySQL e
//   empresta uma para cada consulta. Assim o servidor não abre
//   e fecha uma conexão nova a cada pedido.
// =================================

const mysql = require("mysql2/promise");

const banco = mysql.createPool({
    host: process.env.DB_HOST,
    // 3306 é a porta padrão do MySQL; só muda se o XAMPP estiver em outra
    port: Number(process.env.DB_PORTA) || 3306,
    user: process.env.DB_USUARIO,
    password: process.env.DB_SENHA,
    database: process.env.DB_NOME,
    // no máximo 10 conexões ao mesmo tempo; os pedidos a mais esperam a vez
    connectionLimit: 10,
    // devolve datas como texto ("2026-10-05 10:15:00"), sem o fuso mudar a hora
    dateStrings: true,
    // devolve DECIMAL como número (61) e não como texto ("61")
    decimalNumbers: true
});

module.exports = banco;
