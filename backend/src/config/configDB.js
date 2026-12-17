// =============================================================
// configDB.js - conexão com o MySQL
// Cria um pool: um conjunto de conexões abertas e prontas para uso.
// Cada consulta pega uma conexão emprestada e devolve ao terminar.
// =============================================================

const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    dateStrings: true          // devolve datas como texto ('2026-11-20 09:00:00')
});

// Teste ao iniciar: pega uma conexão emprestada e devolve
pool.getConnection((err, connection) => {
    if (err) {
        return console.error('Erro ao conectar ao MySQL:', err.message);
    }
    console.log('Conectado ao MySQL com sucesso!');
    connection.release();
});

// Exporta a versão com promises, que aceita await
module.exports = pool.promise();
