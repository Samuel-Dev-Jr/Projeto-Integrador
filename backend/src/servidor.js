// =================================
//   SPYCODE - SERVIDOR
//   Liga a API e mostra a ORDEM em que os middlewares rodam.
//   Cada pedido passa por eles de cima para baixo, como uma fila de
//   portões: se um portão barra o pedido, os de baixo nem rodam.
// =================================

// Lê o arquivo .env antes de tudo, para os outros arquivos já terem as variáveis
require("dotenv").config({ quiet: true });

const express = require("express");

const cors = require("./middlewares/cors");
const limitePedidos = require("./middlewares/limitePedidos");
const { autenticacao } = require("./middlewares/autenticacao");
const { rotaNaoEncontrada, tratarErros } = require("./middlewares/erros");

const app = express();
const PORTA = process.env.PORTA || 3000;

// Não conta para quem pediu que o servidor é Express (menos pista para atacante)
app.disable("x-powered-by");

// 1. CORS: libera só o nosso site
app.use(cors);

// 2. Limite de pedidos: barra quem manda pedidos demais
app.use(limitePedidos);

// 3. Lê o JSON que o site manda no corpo dos POST, até 100 KB
app.use(express.json({ limit: "100kb" }));

// 4. Login: tudo o que começa com /api exige o token do Firebase
app.use("/api", autenticacao);


// ---------- ROTAS ----------
// Cada parte das tarefas (docs/tarefas-backend.md) tem a sua linha.
// Quando a sua parte funcionar, tire o // da SUA linha e de nenhuma outra.

// Parte 1 - Conexões
// app.use("/api/conexoes", require("./rotas/conexaoRotas"));

// Parte 2 - Histórico
// app.use("/api/repositorios", require("./rotas/repositorioRotas"));

// Parte 3 - Um escaneamento
// app.use("/api/escaneamentos", require("./rotas/escaneamentoRotas"));

// Parte 4 - Achados
// app.use("/api/escaneamentos", require("./rotas/achadoRotas"));

// Parte 5 - Minha conta
// app.use("/api", require("./rotas/contaRotas"));


// ---------- FIM: SEMPRE DEPOIS DE TODAS AS ROTAS ----------

// 5. Nenhuma rota serviu: 404
app.use(rotaNaoEncontrada);

// 6. Algum erro no caminho: 500 com frase genérica
app.use(tratarErros);

app.listen(PORTA, function () {
    console.log("SpyCode: API ligada em http://localhost:" + PORTA);
});
