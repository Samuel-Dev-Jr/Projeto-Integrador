// =================================
//   SPYCODE - SERVIDOR
//   Liga a API e mostra a ORDEM em que os middlewares rodam.
//   Cada pedido passa por eles de cima para baixo, como uma fila de
//   portões: se um portão barra o pedido, os de baixo nem rodam.
// =================================

// Lê o arquivo .env antes de tudo, para os outros arquivos já terem as variáveis
require("dotenv").config();

const express = require("express");

const cors = require("./middlewares/cors");
const limitePedidos = require("./middlewares/limitePedidos");
const { autenticacao, exigirCadastro } = require("./middlewares/autenticacao");
const validarId = require("./middlewares/validarId");
const donoDoEscaneamento = require("./middlewares/donoDoEscaneamento");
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


// ---------- ROTAS (exemplos, para mostrar onde cada middleware entra) ----------
// As rotas de verdade vão para a pasta src/rotas/ (planejamento, parte 9).

// Só precisa de login: funciona até no primeiro acesso, antes do cadastro
app.get("/api/eu", function (req, res) {
    res.json(req.usuario);
});

// Precisa de login, de cadastro, de um id válido e de ser o dono
app.get(
    "/api/escaneamentos/:id",
    exigirCadastro,
    validarId("id"),
    donoDoEscaneamento,
    function (req, res) {
        // Aqui a rota já sabe que o escaneamento existe e é da pessoa
        res.json({ id_escaneamento: req.params.id });
    }
);


// ---------- FIM: SEMPRE DEPOIS DE TODAS AS ROTAS ----------

// 5. Nenhuma rota serviu: 404
app.use(rotaNaoEncontrada);

// 6. Algum erro no caminho: 500 com frase genérica
app.use(tratarErros);

app.listen(PORTA, function () {
    console.log("SpyCode: API ligada em http://localhost:" + PORTA);
});
