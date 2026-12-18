# Tarefas do backend: a API do SpyCode

> **Em revisão (17/12/2026):** este documento está sendo refeito e vai ser trocado por uma versão só com o que falta na API, no banco e no backend. A base do servidor mudou: o cadastro já existe (`POST /api/cadastro` e `GET /api/eu`, em `backend/src/`), a coluna `senha_hash` saiu da tabela `desenvolvedor` e `login` passou a ser opcional. As partes abaixo ainda descrevem a versão antiga: **esperem a versão nova antes de começar a programar.**

Agora o SpyCode ganha a **API**: o servidor que o site chama para buscar os dados do banco. O Painel e o Dossiê vão usar estes endereços.

O trabalho está dividido em **5 partes**, uma para cada pessoa. Ficaram só as partes mais simples: quase todas só **leem** o banco, e todas seguem o mesmo molde das aulas (model, controller e rotas). Cada parte tem os **próprios arquivos**, então ninguém mexe no arquivo do outro e o Git não dá conflito.

> Quem quiser trocar de parte combina no grupo. Qualquer dúvida, chamem o Samuel.

## O que já está pronto

A Aline já fez a base do servidor em `backend/src/`. Vocês só **usam** estes arquivos, sem mudar nada neles. A única exceção é tirar o `//` da linha da sua parte no `servidor.js` (explicado no molde, mais abaixo).

| Arquivo | O que faz |
| --- | --- |
| `servidor.js` | Liga a API e passa cada pedido pelos middlewares abaixo, nesta ordem |
| `banco.js` | A ligação com o MySQL. Nos models, use `const banco = require("../banco");` |
| `middlewares/autenticacao.js` | Confere o login do Firebase. Depois dele, `req.usuario.id_desenvolvedor` é o id de quem está logado |
| `middlewares/autenticacao.js` (`exigirCadastro`) | Barra com 403 quem ainda não está na tabela `desenvolvedor` |
| `middlewares/validarId.js` | `validarId("id")` barra com 400 um id que não é número inteiro e positivo |
| `middlewares/donoDoEscaneamento.js` | Responde 404 se o escaneamento não existe ou é de outra pessoa |
| `middlewares/erros.js` | Responde 404 para endereço que não existe e 500 para erro no servidor |

## Antes de começar (todo mundo)

### 1. Pegue a versão nova do projeto

```bash
git checkout branch-SeuNome
git pull origin main
```
Feito

### 2. Monte o banco no XAMPP

1. Ligue o **MySQL** no XAMPP e abra o **phpMyAdmin**.
2. Na aba **Importar**, rode dois arquivos de `backend/banco/`, nesta ordem: `criar-tabelas.sql` e depois `dados-exemplo.sql`. (O `consultas.sql` não precisa: ele só tem as buscas, que vocês vão copiar para os models.)
3. Na aba **SQL**, rode a linha abaixo trocando pelo e-mail que você usa para entrar no SpyCode. Ela faz de você o **Rafael** dos dados de exemplo, com os repositórios e os escaneamentos dele:

```sql
UPDATE spycode.desenvolvedor SET email = 'seu-email@gmail.com' WHERE id_desenvolvedor = 1;
```
Feito

### 3. Ligue o servidor

1. Dentro da pasta `backend/`, copie o arquivo `.env.example` e dê o nome `.env` para a cópia.
2. Preencha o `.env`. No XAMPP, o usuário é `root` e a senha fica vazia:

```
PORTA=3000
DB_HOST=localhost
DB_USUARIO=root
DB_SENHA=
DB_NOME=spycode
FIREBASE_PROJECT_ID=spycode-saneni
ORIGEM_SITE=http://127.0.0.1:5500

Feito!
```

3. No terminal:

```bash
cd backend
npm install
npm run dev
```

Se aparecer `SpyCode: API ligada em http://localhost:3000`, deu certo. O `npm run dev` reinicia o servidor sozinho a cada vez que você salva um arquivo.

> O `.env` **nunca** vai para o GitHub. O `.gitignore` já bloqueia.
>
> Feito

### 4. Pegue o seu token de login, para testar

Toda a API exige login. Para testar, você precisa do **token** do Firebase:

1. Abra o `frontend/login.html` com o **Live Server** e entre com o **Google** (é o jeito mais rápido). Se preferir e-mail e senha, confirme antes o e-mail pelo link que chega na caixa de entrada: sem a confirmação, a API trata a conta como sem cadastro e responde **403**.
2. Depois de entrar, abra o `login.html` de novo, aperte **F12** e vá na aba **Console**.
3. Digite a linha abaixo e aperte Enter:

```js
await firebase.auth().currentUser.getIdToken()
```

4. Copie o texto comprido que aparecer, sem as aspas. Esse é o token. Ele vale por **1 hora**; depois, repita o passo 3.

### 5. Teste no Thunder Client

1. Instale a extensão **Thunder Client** no VS Code (ou use o programa que o professor usa nas aulas).
2. Crie um pedido para `http://localhost:3000/api/...`.
3. Na aba **Auth**, escolha **Bearer** e cole o token.

Sem o token, a API responde **401**. É assim mesmo: quer dizer que a proteção está funcionando.

## O molde de cada parte

Toda parte segue o mesmo molde das aulas. Este é um **exemplo** (não precisa criar), que conta quantos escaneamentos a pessoa logada já fez:

**`src/models/exemploModel.js`**: só o SQL.

```js
const banco = require("../banco");

async function contarEscaneamentos(idDesenvolvedor) {
    const [linhas] = await banco.query(
        "SELECT COUNT(*) AS total FROM escaneamento WHERE id_desenvolvedor = ?",
        [idDesenvolvedor]
    );
    return linhas[0];
}

module.exports = { contarEscaneamentos };
```

**`src/controllers/exemploController.js`**: decide o que responder.

```js
const exemploModel = require("../models/exemploModel");

async function contar(req, res) {
    const resultado = await exemploModel.contarEscaneamentos(req.usuario.id_desenvolvedor);
    res.status(200).json(resultado);
}

module.exports = { contar };
```

**`src/rotas/exemploRotas.js`**: liga o endereço à função, com os middlewares antes.

```js
const express = require("express");
const { exigirCadastro } = require("../middlewares/autenticacao");
const exemploController = require("../controllers/exemploController");

const router = express.Router();

router.get("/total", exigirCadastro, exemploController.contar);

module.exports = router;
```

**No `servidor.js`**: cada parte já tem a sua linha reservada, com `//` na frente. Quando a sua parte funcionar, **tire o `//` da sua linha**. Não mexa nas linhas dos outros.

```js
// app.use("/api/exemplo", require("./rotas/exemploRotas"));
```

Pontos do molde:

- O `?` no SQL é obrigatório. O valor vai no `[ ]` do lado, e o mysql2 trata ele como texto, nunca como parte do SQL. Juntar texto com `+` dentro do SQL abre a porta para **SQL injection**.
- O id de quem está logado vem sempre de `req.usuario.id_desenvolvedor`, nunca de um número que a pessoa manda. É isso que impede alguém de ver os dados de outra pessoa.
- Pode usar `try/catch` como nas aulas. Se der um erro que você não tratou, o Express 5 manda sozinho para o `erros.js`, que responde 500.
- As respostas de erro seguem o formato da Aline: `res.status(404).json({ erro: "Escaneamento não encontrado." })`.

**Os códigos de resposta que vamos usar**

| Código | Quando |
| --- | --- |
| 200 | Deu certo e tem dados para devolver |
| 201 | Criou algo novo (POST) |
| 204 | Apagou e não tem nada para devolver (DELETE), com `res.status(204).send()` |
| 400 | O pedido veio errado (ex.: id que não é número) |
| 401 | Sem login (o middleware da Aline já responde) |
| 403 | Logado, mas sem cadastro (o `exigirCadastro` já responde) |
| 404 | Não existe, ou é de outra pessoa |
| 409 | Já existe (ex.: conectar duas vezes o mesmo repositório) |

---

## Parte 1: Conexões

**Para que serve:** "conectar" é a pessoa escolher quais repositórios dela o SpyCode acompanha. O Painel mostra essa lista. É a única parte que **grava** no banco, igual ao CRUD de produtos das aulas.

**Arquivos:** `src/models/conexaoModel.js`, `src/controllers/conexaoController.js` e `src/rotas/conexaoRotas.js`.

**Sua linha no `servidor.js`:**

```js
app.use("/api/conexoes", require("./rotas/conexaoRotas"));
```

| Método | Endereço | Responde |
| --- | --- | --- |
| `GET` | `/api/conexoes` | 200 com a lista dos repositórios conectados |
| `POST` | `/api/conexoes` | 201 quando conecta. O corpo é `{ "id_repositorio": 3 }` |
| `DELETE` | `/api/conexoes/:id_repositorio` | 204 quando desconecta |

**Passo a passo**

1. **Listar.** Busque as conexões de quem está logado com o SQL abaixo e devolva com 200.
2. **Conectar** (POST):
   1. Leia o corpo com `const body = req.body || {};`.
   2. Transforme `body.id_repositorio` em número. Se não for inteiro maior que 0, responda **400** "Informe um repositório válido.".
   3. Se o repositório não existe na tabela `repositorio`, responda **404** "Repositório não encontrado.".
   4. Se a pessoa já conectou esse repositório, responda **409** "Esse repositório já está conectado.".
   5. Grave e responda **201** com `{ "mensagem": "Repositório conectado.", "id_repositorio": 3 }`.
3. **Desconectar** (DELETE): use `validarId("id_repositorio")` na rota. Apague só a conexão **da pessoa logada**. Se nada foi apagado (`affectedRows` igual a 0), responda **404**; se apagou, **204**.

Na rota, coloque `router.use(exigirCadastro);` antes de tudo: as três precisam de cadastro.

**SQL**

```sql
-- listar as conexões da pessoa
SELECT r.id_repositorio,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       r.url, r.visibilidade, r.branch_padrao, c.data_conexao
FROM conexao c
JOIN repositorio r ON r.id_repositorio = c.id_repositorio
WHERE c.id_desenvolvedor = ?
ORDER BY r.repositorio_nome;

-- o repositório existe?
SELECT id_repositorio FROM repositorio WHERE id_repositorio = ?;

-- a pessoa já conectou?
SELECT id_repositorio FROM conexao WHERE id_repositorio = ? AND id_desenvolvedor = ?;

-- conectar
INSERT INTO conexao (id_repositorio, id_desenvolvedor, permissao_github) VALUES (?, ?, 'leitura');

-- desconectar
DELETE FROM conexao WHERE id_repositorio = ? AND id_desenvolvedor = ?;
```

**Como testar** (você é o Rafael):

- `GET /api/conexoes` traz 2 repositórios: `rafael/api-da-loja` e `rafael/app-de-tarefas`.
- `POST /api/conexoes` com `{ "id_repositorio": 3 }` dá **201**. Mandando de novo, **409**.
- Com `{ "id_repositorio": 99 }`, **404**. Com `{ "id_repositorio": "abc" }`, **400**.
- `DELETE /api/conexoes/3` dá **204**. De novo, **404**. `DELETE /api/conexoes/abc` dá **400**.

**Pronto quando:**

- [ ] Os três endereços respondem como na lista de teste.
- [ ] Desconectar nunca apaga a conexão de outra pessoa.

---

## Parte 2: Histórico de um repositório

**Para que serve:** a tela de Repositórios mostra como o health de um projeto mudou a cada escaneamento.

**Arquivos:** `src/models/repositorioModel.js`, `src/controllers/repositorioController.js` e `src/rotas/repositorioRotas.js`.

**Sua linha no `servidor.js`:**

```js
app.use("/api/repositorios", require("./rotas/repositorioRotas"));
```

| Método | Endereço | Responde |
| --- | --- | --- |
| `GET` | `/api/repositorios/:id/escaneamentos` | 200 com os escaneamentos concluídos, do mais antigo ao mais novo |

**Passo a passo**

1. Na rota, use `exigirCadastro` e `validarId("id")` antes do controller.
2. Confira se a pessoa conectou esse repositório. Se não, responda **404** "Repositório não encontrado.".
3. Busque os escaneamentos com o SQL abaixo.
4. **Calcule a variação no JavaScript:** percorra a lista com um `for`. Em cada escaneamento, `variacao` é o health dele menos o health do anterior. No primeiro, `variacao` é `null`.
5. Responda **200** com a lista.

**Exemplo de resposta**

```json
[
  { "id_escaneamento": 1, "data_inicio": "2026-10-20 14:00:00", "health": 61, "variacao": null },
  { "id_escaneamento": 2, "data_inicio": "2026-10-22 19:30:00", "health": 99, "variacao": 38 }
]
```

**SQL**

```sql
-- a pessoa conectou esse repositório?
SELECT id_repositorio FROM conexao WHERE id_repositorio = ? AND id_desenvolvedor = ?;

-- os escaneamentos concluídos da pessoa nesse repositório, com o health
SELECT e.id_escaneamento, e.data_inicio,
       GREATEST(0, 100
           - 25 * COALESCE(SUM(a.severidade = 'critica'), 0)
           - 10 * COALESCE(SUM(a.severidade = 'alta'), 0)
           -  4 * COALESCE(SUM(a.severidade = 'media'), 0)
           -  1 * COALESCE(SUM(a.severidade = 'baixa'), 0)
       ) AS health
FROM escaneamento e
LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
WHERE e.id_repositorio = ? AND e.id_desenvolvedor = ? AND e.status = 'concluido'
GROUP BY e.id_escaneamento, e.data_inicio
ORDER BY e.data_inicio;
```

O health começa em 100 e perde 25 pontos por achado crítico, 10 por alto, 4 por médio e 1 por baixo, sem passar de 0 (planejamento, parte 5).

**Como testar** (você é o Rafael):

- `GET /api/repositorios/1/escaneamentos` traz os health 61 e 99, com variação `null` e 38.
- `/api/repositorios/2/escaneamentos` traz uma lista vazia `[]`: o único escaneamento desse repositório deu erro.
- `/api/repositorios/3/escaneamentos` dá **404** (é da Marina). `/api/repositorios/abc/escaneamentos` dá **400**.

**Pronto quando:**

- [ ] A variação está certa e o primeiro vem com `null`.
- [ ] Repositório de outra pessoa responde 404.

---

## Parte 3: Um escaneamento e o log

**Para que serve:** a tela de Análise em andamento mostra a situação do escaneamento e cada passo dele, a partir do log.

**Arquivos:** `src/models/escaneamentoModel.js`, `src/controllers/escaneamentoController.js` e `src/rotas/escaneamentoRotas.js`.

**Sua linha no `servidor.js`:**

```js
app.use("/api/escaneamentos", require("./rotas/escaneamentoRotas"));
```

| Método | Endereço | Responde |
| --- | --- | --- |
| `GET` | `/api/escaneamentos/:id` | 200 com a situação, as datas, a duração e o health |
| `GET` | `/api/escaneamentos/:id/log` | 200 com cada passo do escaneamento |

**Passo a passo**

1. Nas duas rotas, use `exigirCadastro`, `validarId("id")` e `donoDoEscaneamento`, nesta ordem. Quando o seu controller roda, já é certo que o escaneamento existe e é da pessoa.
2. **Um escaneamento:** busque com o SQL abaixo. Só existe health quando o escaneamento terminou: se o `status` não for `"concluido"`, troque o `health` por `null` antes de responder.
3. **O log:** busque as linhas do log e responda com a lista.

**Exemplo de resposta** (`GET /api/escaneamentos/1`)

```json
{
  "id_escaneamento": 1,
  "repositorio": "rafael/app-de-tarefas",
  "status": "concluido",
  "commit_hash": "9f3c2a1b7d8e4f60a1b2c3d4e5f60718293a4b5c",
  "data_inicio": "2026-10-20 14:00:00",
  "data_fim": "2026-10-20 14:02:10",
  "duracao_segundos": 130,
  "health": 61
}
```

**SQL**

```sql
-- um escaneamento, com a duração e o health
SELECT e.id_escaneamento,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       e.status, e.commit_hash, e.data_inicio, e.data_fim,
       TIMESTAMPDIFF(SECOND, e.data_inicio, e.data_fim) AS duracao_segundos,
       GREATEST(0, 100
           - 25 * COALESCE(SUM(a.severidade = 'critica'), 0)
           - 10 * COALESCE(SUM(a.severidade = 'alta'), 0)
           -  4 * COALESCE(SUM(a.severidade = 'media'), 0)
           -  1 * COALESCE(SUM(a.severidade = 'baixa'), 0)
       ) AS health
FROM escaneamento e
JOIN repositorio r ON r.id_repositorio = e.id_repositorio
LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
WHERE e.id_escaneamento = ?
GROUP BY e.id_escaneamento, r.repositorio_dono, r.repositorio_nome,
         e.status, e.commit_hash, e.data_inicio, e.data_fim;

-- o log, em ordem de horário
SELECT data_hora, nivel, mensagem
FROM log_analise
WHERE id_escaneamento = ?
ORDER BY data_hora, id_log;
```

**Como testar** (você é o Rafael):

- `GET /api/escaneamentos/1` vem `concluido`, com health 61 e 130 segundos.
- `/api/escaneamentos/3` vem com status `erro` e health `null`.
- `/api/escaneamentos/4` dá **404** (é da Marina). `/api/escaneamentos/abc` dá **400**.
- `/api/escaneamentos/1/log` traz 6 linhas, de "Escaneamento iniciado." até "Pasta temporária apagada. Escaneamento concluído.".

**Pronto quando:**

- [ ] Escaneamento que não terminou vem com `health: null`.
- [ ] Escaneamento de outra pessoa responde 404, também no `/log`.

---

## Parte 4: Achados (o dossiê)

**Para que serve:** o Dossiê mostra quantos achados há de cada gravidade e, embaixo, cada achado com a evidência, a explicação e a correção.

**Arquivos:** `src/models/achadoModel.js`, `src/controllers/achadoController.js` e `src/rotas/achadoRotas.js`.

**Sua linha no `servidor.js`:**

```js
app.use("/api/escaneamentos", require("./rotas/achadoRotas"));
```

Sim, o endereço começa igual ao da Parte 3: dois arquivos de rotas podem dividir o começo. A sua rota é `router.get("/:id/achados", ...)`, e a da Parte 3 nunca responde a esse endereço.

| Método | Endereço | Responde |
| --- | --- | --- |
| `GET` | `/api/escaneamentos/:id/achados` | 200 com o resumo por gravidade e a lista de achados |

**Passo a passo**

1. Na rota, use `exigirCadastro`, `validarId("id")` e `donoDoEscaneamento`, nesta ordem.
2. Busque os achados com o SQL abaixo. Eles já vêm do mais grave para o menos grave.
3. **Monte o resumo no JavaScript:** comece com `{ criticos: 0, altos: 0, medios: 0, baixos: 0, total: 0 }`, percorra os achados com um `for` e some 1 no campo certo de cada um.
4. Responda **200** com `{ resumo, achados }`.

**Exemplo de resposta** (`GET /api/escaneamentos/1/achados`, encurtado)

```json
{
  "resumo": { "criticos": 1, "altos": 1, "medios": 1, "baixos": 0, "total": 3 },
  "achados": [
    { "id_achado": 1, "severidade": "critica", "titulo": "Token pessoal do GitHub exposto no repositório", "...": "..." },
    { "id_achado": 2, "severidade": "alta", "titulo": "Rota DELETE /tarefas/:id sem autenticação", "...": "..." },
    { "id_achado": 3, "severidade": "media", "titulo": "Biblioteca jsonwebtoken com falha conhecida", "...": "..." }
  ]
}
```

**SQL**

```sql
SELECT id_achado, severidade, tipo, titulo, arquivo, evidencia, explicacao, correcao
FROM achado
WHERE id_escaneamento = ?
ORDER BY FIELD(severidade, 'critica', 'alta', 'media', 'baixa'), id_achado;
```

**Como testar** (você é o Rafael):

- `/api/escaneamentos/1/achados`: resumo com 1 crítico, 1 alto, 1 médio e total 3.
- `/api/escaneamentos/2/achados`: 1 baixo, total 1.
- `/api/escaneamentos/3/achados`: tudo zero e `achados: []`.
- `/api/escaneamentos/4/achados` dá **404** (é da Marina).

**Pronto quando:**

- [ ] O resumo bate com a lista.
- [ ] A evidência sai como está no banco: segredo sempre mascarado (`ghp_****...a1b2`), nunca inteiro.

---

## Parte 5: Minha conta

**Para que serve:** o site precisa saber quem entrou e se o GitHub dessa pessoa já está conectado. A tela Conta tem o botão de excluir a conta.

**Arquivos:** `src/models/contaModel.js`, `src/controllers/contaController.js` e `src/rotas/contaRotas.js`.

**Sua linha no `servidor.js`:**

```js
app.use("/api", require("./rotas/contaRotas"));
```

| Método | Endereço | Responde |
| --- | --- | --- |
| `GET` | `/api/eu` | 200 com os dados de quem está logado |
| `DELETE` | `/api/conta` | 204 quando apaga a conta e todos os dados dela |

**Passo a passo**

1. **Quem sou eu** (sem `exigirCadastro`: tem de funcionar até para quem ainda não tem cadastro):
   1. Se `req.usuario.id_desenvolvedor` é `null`, a pessoa entrou no Firebase mas ainda não está no banco. Responda **200** com `{ "cadastrado": false, "nome": ..., "email": ... }`, usando o nome e o e-mail que estão em `req.usuario`.
   2. Se não, busque no banco com o SQL abaixo e responda **200** com `cadastrado: true` e os dados.
   3. O `github_conectado` vem do banco como `1` ou `0`. Transforme em `true` ou `false` antes de responder.
2. **Excluir a conta** (com `exigirCadastro`): apague a pessoa logada e responda **204**. O banco apaga sozinho as conexões, os escaneamentos, os achados, os logs e os relatórios dela (é o `ON DELETE CASCADE` do `criar-tabelas.sql`).

**Exemplo de resposta** (`GET /api/eu`)

```json
{
  "cadastrado": true,
  "nome": "Rafael Almeida",
  "email": "seu-email@gmail.com",
  "login": "rafael",
  "data_cadastro": "2026-10-05",
  "github_conectado": true
}
```

**SQL**

```sql
-- os dados da pessoa (nunca a senha_hash nem o token_github)
SELECT nome, email, login, data_cadastro,
       token_github IS NOT NULL AS github_conectado
FROM desenvolvedor
WHERE id_desenvolvedor = ?;

-- excluir a conta
DELETE FROM desenvolvedor WHERE id_desenvolvedor = ?;
```

**Regra de segurança desta parte:** a resposta **nunca** leva a `senha_hash` nem o `token_github`. Por isso o SQL escolhe as colunas uma a uma em vez de usar `SELECT *`, e o token vira só um "sim ou não" (`github_conectado`).

**Como testar** (você é o Rafael):

- `GET /api/eu` traz o Rafael com o seu e-mail e `github_conectado: true`.
- `DELETE /api/conta` dá **204**. Depois disso, `GET /api/eu` vem com `cadastrado: false`, e as outras partes respondem **403**.
- Para voltar a ser o Rafael, rode de novo os dois primeiros `.sql` e o `UPDATE` do e-mail.

**Pronto quando:**

- [ ] `GET /api/eu` funciona com e sem cadastro.
- [ ] Nenhuma resposta mostra `senha_hash` nem `token_github`.

> Excluir a conta aqui apaga só os dados do SpyCode. O login no Firebase continua existindo; apagar ele também fica para depois.

---

## Entregando a sua parte

1. Confira todos os testes da sua parte e marque os itens de **Pronto quando**.
2. Salve e envie, começando a mensagem com `api:`:

```bash
git add .
git commit -m "api: cria as rotas de conexões"
git push origin branch-SeuNome
```

3. No GitHub, abra um **Pull Request** da sua branch para a `main`. O Samuel revisa e junta.

Antes do commit, confira se o `.env` **não** aparece no `git status`. Se aparecer, pare e chame o Samuel.

## Fica para depois (não é destas partes)

Estas partes são mais difíceis e vão ser divididas mais para a frente:

- Cadastro automático de quem entra pela primeira vez (falta decidir o que fazer com a coluna `senha_hash`, já que a senha fica no Firebase).
- Conectar o GitHub e listar os repositórios direto do GitHub.
- A fila de escaneamento e os três motores (segredos, mapa de rotas e dependências).
- Gerar e baixar o relatório `.md`.
- Ligar o Painel e o Dossiê a estes endereços.
- Testes automáticos com Jest e Supertest.
