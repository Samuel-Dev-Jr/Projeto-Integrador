# Como o SpyCode vai funcionar

Prévia planejada do sistema: o que a pessoa faz, por onde os dados passam, quais tecnologias usamos e o que fica guardado no banco.

> **Situação em 14/12/2026:** a página inicial, as páginas do menu e as animações estão prontas. A tela de login já é responsiva e falta ligar as formas de entrar no Firebase. O banco está pronto em `backend/banco/` (MySQL). O Painel está sendo montado; o que cada um está fazendo está em [plano.md](plano.md). Todo o resto deste documento é plano e só muda com o grupo de acordo.

**Em resumo**

- **Linguagem:** JavaScript, no site e no servidor.
- **Servidor:** Node.js com Express.
- **Banco de dados:** MySQL, com as 7 tabelas da modelagem do grupo (parte 6). Os scripts `.sql` rodam no XAMPP, o programa de banco que o professor usa nas aulas.
- **Login:** Firebase, com GitHub, Google ou e-mail.
- **Primeira versão:** analisa só projetos em Node.js com Express.

## 1. Casos de uso

O que a pessoa consegue fazer no SpyCode e com quais sistemas de fora ele conversa.

```mermaid
flowchart LR
    pessoa["Pessoa desenvolvedora"]

    subgraph spycode ["SpyCode"]
        entrar(["Criar a conta e entrar"])
        conectar(["Conectar o GitHub"])
        escolher(["Escolher os repositórios"])
        escanear(["Escanear um repositório"])
        dossie(["Ver o health e o dossiê"])
        relatorio(["Baixar o relatório .md"])
        historico(["Comparar com escaneamentos anteriores"])
    end

    github["GitHub"]
    osv["OSV.dev"]

    pessoa --- entrar & conectar & escolher & escanear & dossie & relatorio & historico
    conectar --- github
    escolher --- github
    escanear --- github
    escanear --- osv
```

### Caso principal: o Rafael escaneia o projeto dele

- **Quem:** Rafael, estudante de desenvolvimento, que sabe pouco de segurança.
- **Objetivo:** saber se o projeto está seguro antes de colocar no ar e no currículo.
- **Antes de começar:** ter conta no GitHub e um projeto em Node.js com Express.

**Passo a passo**

1. Rafael cria a conta e entra no SpyCode com o GitHub.
2. O Painel mostra o resumo: o health geral, os últimos escaneamentos e o que precisa de atenção.
3. Na tela Repositórios, ele escolhe `rafael/app-de-tarefas` e clica em **Escanear**.
4. A tela mostra o andamento passo a passo, a partir do log da análise: na fila, analisando, concluído.
5. Por trás, o SpyCode baixa uma cópia do código, lê com os três motores sem executar nada, salva os achados, gera o relatório `.md` e apaga a cópia.
6. Rafael vê o health do projeto e abre o dossiê: uma chave exposta, uma rota aberta e uma biblioteca com falha, cada uma com explicação e correção.
7. Ele corrige, envia o código de novo ao GitHub e escaneia outra vez. O health sobe, e o histórico mostra a evolução.

**E se...**

- **Rafael entrou com Google ou e-mail:** o SpyCode pede para conectar o GitHub antes do primeiro escaneamento.
- **O repositório é grande demais:** o SpyCode recusa e diz qual é o limite.
- **A análise passa do tempo máximo:** ela para e o SpyCode avisa.
- **Dá erro no meio:** a cópia do código é apagada do mesmo jeito, e o log mostra onde parou.

## 2. Mapa do sistema

```mermaid
flowchart TB
    pessoa(["Pessoa no navegador"])
    firebase["Firebase<br/>login"]

    subgraph front ["Site"]
        telas["Páginas: início, login, painel, repositórios e dossiê<br/>HTML, CSS e JavaScript"]
    end

    subgraph back ["Servidor"]
        api["API<br/>Node.js e Express"]
        fila["Fila de escaneamento"]
        trabalhador["Trabalhador<br/>baixa, analisa e apaga"]
        segredos["Motor: caçador de segredos"]
        mapa["Motor: mapa de rotas"]
        deps["Motor: dependências"]
    end

    github["GitHub<br/>repositórios"]
    osv["OSV.dev<br/>base pública de falhas"]
    banco[("Banco de dados<br/>só o laudo, nunca o código")]

    pessoa --> telas
    telas -- entra --> firebase
    telas -- pedidos --> api
    api -- confere o login --> firebase
    api --> fila --> trabalhador
    trabalhador -- baixa o código --> github
    trabalhador --> segredos & mapa & deps
    deps -- consulta --> osv
    trabalhador -- salva achados, log e relatório --> banco
    api -- lê o laudo --> banco
```

| Peça | O que faz |
| --- | --- |
| Páginas do site | O que a pessoa vê e clica. |
| Firebase | Faz o login e confirma para a API quem está logado. |
| API | Recebe os pedidos do site, confere o login e responde com os dados. |
| Fila | Guarda os pedidos de escaneamento em ordem, para nenhum se perder e o servidor não travar. |
| Trabalhador | Pega um pedido da fila, baixa o código, chama os motores, salva os achados, o log e o relatório e apaga o código. |
| Motores | Leem o código e devolvem uma lista de achados. Um não depende do outro. |
| Banco de dados | Guarda os desenvolvedores, os repositórios conectados, os escaneamentos, os achados, o log de cada análise e os relatórios. |
| OSV.dev | Base pública e gratuita de falhas conhecidas em bibliotecas. |

## 3. Um escaneamento do começo ao fim

```mermaid
sequenceDiagram
    actor P as Pessoa
    participant S as Site
    participant A as API
    participant F as Fila
    participant T as Trabalhador
    participant G as GitHub
    participant B as Banco

    P->>S: Clica em Escanear
    S->>A: POST /api/escaneamentos
    A->>B: Registra o escaneamento como "na fila"
    A->>F: Coloca o pedido na fila
    A-->>S: Devolve o número do escaneamento
    F->>T: Entrega o pedido
    T->>G: Baixa o código numa pasta temporária
    T->>B: Grava cada passo no log da análise
    T->>T: Roda os três motores
    Note right of T: Só lê o código, nunca executa
    T->>B: Salva os achados e o relatório .md
    T->>T: Apaga a pasta temporária
    loop A cada poucos segundos
        S->>A: GET /api/escaneamentos/:id
        A-->>S: Situação e log do escaneamento
    end
    S->>P: Mostra o health e o dossiê
```

## 4. Tecnologias

O projeto inteiro usa **JavaScript**, no site e no servidor. Assim o grupo trabalha com uma linguagem só, e os projetos que o SpyCode analisa também são em JavaScript.

| Parte | Tecnologia | Para que serve | Situação |
| --- | --- | --- | --- |
| Site | HTML, CSS e JavaScript puro | As páginas que a pessoa vê | Página inicial, páginas do menu e tela de login prontas; Painel começando |
| Login | Firebase Authentication | Entrar com GitHub, Google ou e-mail | Tela pronta; falta ligar as três formas de entrar no Firebase |
| Banco de dados | MySQL (no XAMPP, nas aulas) | Guardar desenvolvedores, repositórios, escaneamentos, achados, logs e relatórios | Pronto: scripts em `backend/banco/` |
| Ligação com o banco | mysql2 | O servidor manda SQL direto para o MySQL | Já está no `backend/package.json` |
| Servidor | Node.js com Express | A API que o site chama | Próximo momento |
| Fila | BullMQ com Redis | Rodar os escaneamentos em ordem | Planejado; plano B: uma tabela no próprio banco |
| Leitura do código | @babel/parser | Transformar o código em árvore (AST) para achar as rotas | Planejado |
| Base de falhas | API do OSV.dev | Saber quais versões de biblioteca têm falha | Planejado |
| Testes | Jest e Supertest | Testar os motores e a API | Planejado |
| Hospedagem | Render ou Railway, com GitHub Actions | Colocar o site e a API no ar | Planejado |

**Por que um banco relacional:** os dados se ligam uns aos outros. Um desenvolvedor conecta repositórios, um repositório recebe escaneamentos e um escaneamento tem achados, log e relatório. Um banco relacional é feito para isso.

**Qual banco:** MySQL, decidido em 14/12/2026. É o banco das aulas (o XAMPP), e o modelo lógico já usa tipos dele, como `DATETIME`. O servidor fala com ele pelo `mysql2`, com SQL escrito à mão, como nas aulas (sem Prisma).

## 5. Os três motores

Cada motor é uma função: recebe a pasta com o código e devolve uma lista de achados, todos no mesmo formato. Por isso cada pessoa consegue fazer um motor sem esperar as outras.

| Motor | O que procura | Como procura |
| --- | --- | --- |
| Caçador de segredos | Chaves, tokens, senhas e arquivo `.env` enviado ao GitHub | Padrões conhecidos (um token pessoal do GitHub começa com `ghp_`) e textos aleatórios demais para serem palavras, no código atual e no histórico de commits |
| Mapa de rotas | Rotas abertas sem login e configurações perigosas: CORS aberto, falta de `helmet`, falta de limite de pedidos, cookie sem proteção | Lê o código com `@babel/parser`, encontra `app.get`, `router.post` e as outras rotas, e confere se há um middleware de login antes |
| Dependências | Bibliotecas com falha conhecida | Lê o `package.json` e o `package-lock.json` e consulta o OSV.dev |

**Exemplo de achado**, no formato que todo motor devolve:

```json
{
  "tipo": "rota-sem-autenticacao",
  "severidade": "alta",
  "arquivo": "src/routes/users.js",
  "titulo": "Rota DELETE /users/:id sem autenticação",
  "evidencia": "router.delete('/users/:id', removeUser)",
  "explicacao": "Qualquer pessoa na internet pode apagar usuários.",
  "correcao": "Coloque o middleware de autenticação antes da função da rota."
}
```

Os campos são as colunas da tabela `achado` (parte 6). A gravidade aceita só quatro valores: `critica`, `alta`, `media` e `baixa`. Quando o achado é um segredo, a evidência chega sempre mascarada, como `ghp_****************************a1b2`.

**Como o health é calculado:** o health mostra, em porcentagem, o quanto o projeto está bom o bastante. Começa em 100% e cai a cada achado: 25 pontos por crítico, 10 por alto, 4 por médio e 1 por baixo, sem passar de 0%. Uma chave exposta (crítica), uma rota aberta (alta) e uma biblioteca com falha (média) dão 100 − 25 − 10 − 4 = **61%**.

O health não fica guardado no banco: ele é calculado a partir dos achados de cada escaneamento (é um atributo derivado). Faixas sugeridas, a confirmar com o grupo: a partir de 90% excelente, de 70% bom, de 50% atenção e abaixo disso em risco.

## 6. Banco de dados

O banco guarda o laudo, nunca o código. Este é o modelo que o grupo entregou na atividade de modelagem: o PDF completo, com os requisitos, o modelo conceitual, o modelo lógico e as justificativas, está em [modelagem/spycode-modelagem-de-dados.pdf](modelagem/spycode-modelagem-de-dados.pdf).

```mermaid
erDiagram
    DESENVOLVEDOR ||--o{ CONEXAO : escolhe
    REPOSITORIO ||--o{ CONEXAO : "é escolhido"
    DESENVOLVEDOR ||--o{ ESCANEAMENTO : solicita
    REPOSITORIO ||--o{ ESCANEAMENTO : possui
    ESCANEAMENTO ||--o{ ACHADO : registra
    ESCANEAMENTO ||--|{ LOG_ANALISE : grava
    ESCANEAMENTO ||--o| RELATORIO : gera

    DESENVOLVEDOR {
        int id_desenvolvedor PK
        varchar nome
        varchar email UK
        varchar login UK "usuário no GitHub"
        varchar token_github "criptografado"
        date data_cadastro
    }
    REPOSITORIO {
        int id_repositorio PK
        varchar url
        varchar repositorio_dono
        varchar repositorio_nome
        varchar visibilidade
        varchar branch_padrao
    }
    CONEXAO {
        int id_repositorio PK, FK
        int id_desenvolvedor PK, FK
        date data_conexao
        varchar permissao_github
    }
    ESCANEAMENTO {
        int id_escaneamento PK
        int id_repositorio PK, FK
        int id_desenvolvedor PK, FK
        varchar commit_hash
        varchar status
        datetime data_inicio
        datetime data_fim
    }
    ACHADO {
        int id_achado PK
        int id_escaneamento PK, FK
        varchar tipo
        varchar severidade
        varchar arquivo
        varchar titulo
        text evidencia "segredo sempre mascarado"
        text explicacao
        text correcao
    }
    LOG_ANALISE {
        int id_log PK
        int id_escaneamento PK, FK
        varchar nivel
        text mensagem
        datetime data_hora
    }
    RELATORIO {
        int id_relatorio PK
        int id_escaneamento PK, FK
        varchar nome_arquivo
        varchar caminho_arquivo
        datetime data_geracao
    }
```

| Tabela | O que guarda |
| --- | --- |
| `desenvolvedor` | Quem usa o SpyCode: nome, e-mail, o usuário no GitHub (`login`) e o token do GitHub criptografado. A senha não fica no banco: quem guarda e confere a senha é o Firebase |
| `repositorio` | Os repositórios do GitHub: endereço, dono, nome, visibilidade e branch padrão |
| `conexao` | Qual desenvolvedor escolheu qual repositório, quando e com que permissão do GitHub. É a entidade associativa entre desenvolvedor e repositório |
| `escaneamento` | Cada análise: o commit analisado, a situação, o início e o fim |
| `achado` | Cada problema encontrado, com evidência, explicação e correção |
| `log_analise` | Cada passo de um escaneamento: nível, mensagem e horário |
| `relatorio` | O arquivo `.md` gerado no fim de um escaneamento (no máximo um por escaneamento) |

**Como as tabelas se ligam**

- Um desenvolvedor escolhe vários repositórios, e um repositório pode ser escolhido por vários desenvolvedores. Esse N:N vira a tabela `conexao`.
- Um desenvolvedor solicita vários escaneamentos, e um repositório recebe vários escaneamentos.
- Um escaneamento registra zero ou mais achados, grava um ou mais logs e gera no máximo um relatório.
- O health e a duração não ficam guardados: o health sai dos achados (parte 5) e a duração é `data_fim` menos `data_inicio`.

**Ordem para criar as tabelas**, porque uma depende da outra: `desenvolvedor`, `repositorio`, `conexao`, `escaneamento`, `achado`, `log_analise`, `relatorio`.

## 7. Telas

| Tela | Arquivo | Situação |
| --- | --- | --- |
| Página inicial | `frontend/index.html` | Pronta |
| Recursos, Sobre e Segurança | `frontend/recursos.html`, `sobre.html`, `seguranca.html` | Prontas |
| Login | `frontend/login.html` | Sendo terminada |
| Painel | `frontend/dashboard.html` | Desenhada; sendo montada. É para onde o login já leva |
| Repositórios | `frontend/repositorios.html` | Desenhada |
| Análise em andamento | `frontend/analise.html` | Desenho antigo, a refazer no estilo novo |
| Dossiê | `frontend/dossie.html` | Desenho antigo, a refazer no estilo novo |
| Escaneamentos (histórico) | `frontend/escaneamentos.html` | Desenho antigo, a refazer no estilo novo |
| Conectar o GitHub | `frontend/conectar-github.html` | Desenho antigo, a refazer no estilo novo |
| Conta | `frontend/conta.html` | Desenho antigo, a refazer no estilo novo |

As telas da área logada estão no canvas **SpyCode: telas da área logada**. A página **Painel e Repositórios** tem o estilo atual, que é a referência para implementar; a página **Outras telas** guarda as telas ainda no estilo antigo.

- **Painel:** o resumo (health geral, achados em aberto por gravidade, repositórios conectados e escaneamentos dos últimos 30 dias), os escaneamentos recentes como um histórico de execuções, os repositórios que precisam de atenção, a conta do GitHub e os achados mais graves de todos os repositórios.
- **Repositórios:** a lista dos projetos com o health em porcentagem, e o detalhe do repositório escolhido: os dados do GitHub (descrição, linguagem, estrelas, forks, branch e commits recentes), o aviso de commits ainda sem análise, o health, o último escaneamento e o que corrigir primeiro.
- **Análise em andamento:** as etapas e o log do escaneamento, o resultado no fim e os avisos de fila, repositório grande demais, tempo esgotado e erro.
- **Dossiê:** o health com a conta, quantos achados há de cada gravidade e cada achado com evidência, explicação e correção, mais o botão para baixar o relatório `.md`.
- **Escaneamentos:** todas as análises de um repositório, com o health de cada uma e o que mudou desde a anterior.
- **Conectar o GitHub:** para quem entrou com Google ou e-mail; diz o que o SpyCode faz e nunca faz com o GitHub.
- **Conta:** os dados do desenvolvedor, o GitHub conectado, os repositórios conectados, sair e excluir a conta.

## 8. Endereços da API

Planejados para quando o servidor existir. Podem mudar quando ele for montado.

| Método | Endereço | O que faz |
| --- | --- | --- |
| `GET` | `/api/eu` | Quem está logado e se o GitHub está conectado |
| `POST` | `/api/github` | Conecta o GitHub de quem entrou com Google ou e-mail |
| `DELETE` | `/api/github` | Desconecta o GitHub e apaga a autorização |
| `GET` | `/api/repositorios` | Lista os repositórios da pessoa no GitHub |
| `POST` | `/api/conexoes` | Conecta ao SpyCode os repositórios escolhidos |
| `DELETE` | `/api/conexoes/:id_repositorio` | Desconecta um repositório |
| `GET` | `/api/repositorios/:id/escaneamentos` | Todos os escaneamentos de um repositório |
| `POST` | `/api/escaneamentos` | Pede um escaneamento novo |
| `GET` | `/api/escaneamentos/:id` | A situação e o health de um escaneamento |
| `GET` | `/api/escaneamentos/:id/log` | O log da análise, passo a passo |
| `GET` | `/api/escaneamentos/:id/achados` | Os achados de um escaneamento |
| `GET` | `/api/escaneamentos/:id/relatorio` | Baixa o relatório `.md` |
| `DELETE` | `/api/conta` | Exclui a conta e os dados dela |

Todos os endereços exigem login. É exatamente o que o mapa de rotas cobra dos outros projetos.

## 9. Pastas planejadas

```
Projeto-Integrador/
├── frontend/                   o site (já existe)
│   ├── dashboard.html          Painel (primeiro momento)
│   └── ...                     as outras telas da parte 7
├── backend/                    o servidor e o banco
│   ├── banco/                  pronto (MySQL)
│   │   ├── criar-tabelas.sql   cria o banco e as 7 tabelas
│   │   ├── dados-exemplo.sql   dados para testar
│   │   └── consultas.sql       as buscas que as telas usam
│   ├── src/                    próximos momentos (pode mudar)
│   │   ├── servidor.js         liga a API
│   │   ├── rotas/              os endereços da API
│   │   ├── fila/               a fila e o trabalhador
│   │   └── motores/            segredos, mapa de rotas e dependências
│   ├── package.json            as bibliotecas do servidor (express, mysql2, dotenv)
│   ├── .env                    senhas do banco (nunca vai para o GitHub)
│   └── .env.example            os mesmos nomes, sem os valores
└── docs/                       documentação e desenhos
```

## 10. Regras de segurança do próprio SpyCode

Valem para todas as partes, sem exceção:

- Nunca executar o código de ninguém. Só ler.
- Nunca guardar o código: baixar, analisar e apagar, mesmo quando dá erro.
- Segredo sempre mascarado: na tela, no banco e no log.
- Token do GitHub criptografado no banco, com a menor permissão possível.
- Ignorar links simbólicos do repositório, que podem apontar para fora da pasta temporária.
- Limite de tamanho do repositório e de tempo por escaneamento.
- Limite de pedidos na própria API e nenhuma senha em texto puro.
- O repositório do SpyCode passa pelo próprio scanner antes de cada entrega.

## 11. Quem faz o quê

O trabalho é dividido aos poucos: cada momento tem uma parte para cada pessoa, e o próximo só começa depois que o grupo confere o anterior. O passo a passo do momento atual está em [plano.md](plano.md).

**Primeiro momento**

| Quem | O que faz |
| --- | --- |
| Aline e Helena | Terminam a tela de login: as três formas de entrar no Firebase, criar conta, esqueci a senha, avisos na tela e ir para o Painel |
| Samuel | Monta a tela do Painel com dados de exemplo |
| Breno | Cria o banco e as 7 tabelas da parte 6 |
| Joe | Cria os dados de exemplo e as buscas que as telas vão usar |

## 12. Etapas

- [x] Página inicial, páginas do menu e animações
- [x] Modelagem do banco (entregue na aula)
- [ ] Tela de login funcionando de verdade
- [ ] Painel com dados de exemplo
- [x] Banco com as 7 tabelas, os dados de exemplo e as buscas (MySQL, feito pela Aline)
- [ ] Servidor ligado ao banco e ao login
- [ ] Tela de Repositórios com os dados do GitHub
- [ ] Escaneamento com os três motores
- [ ] Telas de Análise em andamento e do Dossiê ligadas ao servidor
- [ ] Testes em projetos de colegas, com autorização, e caça a falso positivo
- [ ] Código congelado duas semanas antes da entrega

## 13. Ainda em aberto

- **A senha no banco.** O modelo lógico entregue na aula tem a coluna `senha_hash`. Como o login é pelo Firebase, que guarda e confere a senha, essa coluna saiu do `criar-tabelas.sql` em 17/12/2026. O `login` e o `token_github` passaram a aceitar vazio: só são preenchidos quando a pessoa conecta o GitHub.
- **A linha do achado.** O modelo conceitual tem a linha do arquivo onde está o problema, mas o modelo lógico não tem essa coluna. Vale colocar, porque a tela mostra `arquivo:linha`.
- **Faixas do health.** As faixas da parte 5 (90%, 70% e 50%) são uma sugestão.
- **Ligar o login à API.** Hoje o login guarda só o nome e o e-mail no navegador. Para escanear, o site precisa mandar à API o token de login do Firebase e, no login com GitHub, o token do GitHub, que só aparece nesse momento.
- **Repositório privado com só leitura.** O login com GitHub pelo Firebase usa um OAuth App do GitHub, e nele a permissão que lê repositório privado (`repo`) também permite escrever. Para cumprir a regra da menor permissão, a saída é um GitHub App com permissão só de leitura do conteúdo. Sugestão: começar só com repositórios públicos.
- **Dispensar falso positivo.** A ideia de marcar um achado como "não é problema" ficou fora do modelo atual. Se voltar, precisa de uma tabela nova.
- **Datas.** Falta a data de entrega.
