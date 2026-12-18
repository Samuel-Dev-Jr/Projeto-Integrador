// =================================
//   SPYCODE - SERVIDOR
//   Liga a API e mostra a ORDEM em que os middlewares rodam.
//   Cada pedido passa por eles de cima para baixo, como uma fila de
//   portões: se um portão barra o pedido, os de baixo nem rodam.
// =================================

// Lê o arquivo .env antes de tudo, para os outros arquivos já terem as variáveis
require("dotenv").config({ quiet: true });

const express = require("express");
const helmet = require("helmet");

const cors = require("./middlewares/cors");
const limitePedidos = require("./middlewares/limitePedidos");
const { autenticacao } = require("./middlewares/autenticacao");
const { rotaNaoEncontrada, tratarErros } = require("./middlewares/erros");

const app = express();
const PORTA = process.env.PORTA || 3000;

// Não conta para quem pediu que o servidor é Express (menos pista para atacante)
app.disable("x-powered-by");

// 1. Helmet: cabeçalhos HTTP que dificultam ataques comuns.
//    É o mesmo que o SpyCode cobra dos projetos que analisa.
app.use(helmet());

// 2. CORS: libera só o nosso site
app.use(cors);

// 3. Limite de pedidos: barra quem manda pedidos demais
app.use(limitePedidos);

// 4. Lê o JSON que o site manda no corpo dos POST, até 100 KB
app.use(express.json({ limit: "100kb" }));

// 5. Login: tudo o que começa com /api exige o token do Firebase
app.use("/api", autenticacao);


// ---------- ROTAS ----------
// Cada arquivo em src/rotas/ cuida de um pedaço da API (docs/tarefas-backend.md).
// Quando um pedaço novo funcionar, tire o // da linha dele.

// Conta: quem está logado e o cadastro (pronto, serve de exemplo)
app.use("/api", require("./rotas/contaRotas"));

// Conexões: os repositórios que a pessoa acompanha
// app.use("/api/conexoes", require("./rotas/conexaoRotas"));

// Repositórios: o histórico de escaneamentos de cada um
// app.use("/api/repositorios", require("./rotas/repositorioRotas"));

// Escaneamentos: pedir um, ver a situação, o log, os achados e o relatório
// app.use("/api/escaneamentos", require("./rotas/escaneamentoRotas"));

// Painel: o resumo da área logada
// app.use("/api/painel", require("./rotas/painelRotas"));

// GitHub: conectar a conta e listar os repositórios de lá
// app.use("/api/github", require("./rotas/githubRotas"));


// ---------- FIM: SEMPRE DEPOIS DE TODAS AS ROTAS ----------

// 6. Nenhuma rota serviu: 404
app.use(rotaNaoEncontrada);

// 7. Algum erro no caminho: 500 com frase genérica
app.use(tratarErros);

app.listen(PORTA, function () {
    console.log("SpyCode: API ligada em http://localhost:" + PORTA);
});
