# SpyCode

Site que audita a segurança de repositórios do GitHub e explica cada problema em português simples.
É o Projeto Integrador do curso de Desenvolvimento Full Stack do Senac.

- **O que cada um está fazendo agora e por onde começar:** [docs/plano.md](docs/plano.md)
- **Tarefas do backend** (as 5 partes da API, com passo a passo e testes): [docs/tarefas-backend.md](docs/tarefas-backend.md)
- **Como o sistema vai funcionar** (tecnologias, banco, telas e o mapa das partes): [docs/planejamento.md](docs/planejamento.md)
- **Modelagem do banco** (requisitos, modelo conceitual, modelo lógico e justificativas): [docs/modelagem/spycode-modelagem-de-dados.pdf](docs/modelagem/spycode-modelagem-de-dados.pdf)
- **Protótipo das telas de depois do login:** canvas **SpyCode: telas da área logada** (peça o link ao Samuel)

## Equipe

| Integrante | Branch | Agora (primeiro momento) |
| --- | --- | --- |
| Samuel Sousa Nunes | `branch-Samuel` | Tela do Painel. Também junta as branches na `main`. |
| Aline da Mata Ribeiro | `branch-Aline` | Terminar a tela de login, junto com a Helena |
| Maria Helena Monteiro Santos | `branch-Helena` | Terminar a tela de login, junto com a Aline |
| Breno | `branch-Breno` | Criar o banco e as 7 tabelas da modelagem |
| Joe | `branch-Joe` | Criar os dados de exemplo e as buscas do banco |

O passo a passo de cada tarefa está em [docs/plano.md](docs/plano.md). As próximas partes são divididas aos poucos, depois que o grupo confere cada momento.

## Como abrir o site

1. Abra a pasta do projeto no VS Code.
2. Instale a extensão **Live Server**.
3. Clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**.

O navegador abre a página e recarrega sozinho toda vez que você salvar um arquivo.

## Estrutura de pastas

```
Projeto-Integrador/
├── frontend/              tudo que o navegador abre
│   ├── index.html         página inicial (landing)
│   ├── login.html         tela de login
│   ├── dashboard.html     Painel, a tela de depois do login (a criar)
│   ├── recursos.html      páginas do menu: o que o SpyCode encontra,
│   ├── sobre.html         por que o projeto existe
│   ├── seguranca.html     e como o código da pessoa é tratado
│   ├── css/
│   │   ├── style.css      cores, cabeçalho e rodapé de todas as páginas, e a página inicial
│   │   ├── paginas.css    peças que as três páginas do menu usam iguais
│   │   ├── cinema.css     a abertura do site e o movimento na rolagem (com o js/cinema.js)
│   │   ├── varredura.css  a animação dos botões "Escanear" (com o js/varredura.js)
│   │   ├── recursos.css   um CSS para cada página, com o mesmo nome do HTML
│   │   ├── sobre.css
│   │   ├── seguranca.css
│   │   ├── login.css
│   │   └── login-entrada.css  a entrada animada da tela de login (fica fora do login.css)
│   ├── js/
│   │   ├── terminal.js    animação do terminal da página inicial
│   │   ├── transicao.js   troca animada entre as abas do menu
│   │   ├── cinema.js      abertura do site, rolagem suave e parallax (GSAP e Lenis)
│   │   ├── dossie.js      carregamento, números e simulador do dossiê (página de recursos)
│   │   ├── varredura.js   a varredura de código que toca antes de abrir o login
│   │   └── login.js       login com GitHub, Google e e-mail (Firebase)
│   └── img/               logos e ilustrações usadas no site
├── backend/               o servidor e o banco (MySQL)
│   ├── package.json       as bibliotecas do servidor (express, mysql2, dotenv, firebase-admin)
│   ├── .env.example       o molde do .env (copie, renomeie para .env e preencha)
│   ├── src/
│   │   ├── servidor.js    liga a API e passa cada pedido pelos middlewares
│   │   ├── banco.js       a ligação com o MySQL
│   │   ├── middlewares/   login, CORS, limite de pedidos, id válido, dono e erros
│   │   ├── models/        o SQL de cada parte (a criar, nas 5 partes das tarefas)
│   │   ├── controllers/   o que cada rota responde (a criar)
│   │   └── rotas/         os endereços da API (a criar)
│   └── banco/
│       ├── criar-tabelas.sql   cria o banco e as 7 tabelas
│       ├── dados-exemplo.sql   dados para testar
│       └── consultas.sql       as buscas que as telas usam
├── docs/
│   ├── plano.md           quem faz o quê agora e por onde começar
│   ├── planejamento.md    como o sistema vai funcionar (prévia planejada)
│   ├── modelagem/         a modelagem do banco entregue na aula (PDF)
│   ├── apresentacao/      a apresentação do projeto (PDF)
│   └── design/            desenhos das telas (referência, não vão para o site)
├── .editorconfig          mesmo espaçamento no editor de todo mundo
├── .gitattributes         mesma quebra de linha em Windows, Mac e Linux
└── .gitignore             o que o Git nunca deve enviar (ex.: .env, .claude)
```

## Quem cuida de quê

Cada pessoa trabalha nos **seus** arquivos. Assim duas pessoas nunca editam a mesma linha e o Git não gera conflito.

| Parte | Responsável | Arquivos |
| --- | --- | --- |
| Página inicial | Samuel | `frontend/index.html`, `frontend/css/style.css` |
| Páginas do menu | Samuel | `frontend/recursos.html`, `sobre.html`, `seguranca.html` e os CSS com o mesmo nome, mais `frontend/css/paginas.css` |
| Animações | Samuel | `frontend/css/cinema.css`, `varredura.css`, `login-entrada.css` e `frontend/js/transicao.js`, `cinema.js`, `varredura.js` |
| Tela de login | Aline e Helena | `frontend/login.html`, `frontend/css/login.css`, `frontend/js/login.js` |
| Painel | Samuel | `frontend/dashboard.html`, `frontend/css/dashboard.css`, `frontend/js/dashboard.js` (a criar) |
| Banco: tabelas | Breno | `backend/banco/criar-tabelas.sql` |
| Banco: dados de exemplo e buscas | Joe | `backend/banco/dados-exemplo.sql` e `backend/banco/consultas.sql` |
| Base do servidor | Aline | `backend/src/servidor.js`, `backend/src/banco.js` e `backend/src/middlewares/` |
| API (5 partes) | Todos | Cada um os seus arquivos em `backend/src/`, como diz o [docs/tarefas-backend.md](docs/tarefas-backend.md) |

- No fim do `<head>` do `login.html` há duas linhas da animação de entrada: o `<style>` com `@view-transition` e o link do `css/login-entrada.css`. O resto da tela é livre; essas duas ficam. Se o Git der conflito nesse trecho, fiquem com as duas versões.
- Cada página nova tem **um HTML e um CSS com o mesmo nome**, como `login.html` e `css/login.css`.
- Página nova vai dentro de `frontend/`, nunca solta na raiz do projeto. Arquivo do servidor ou do banco vai dentro de `backend/`.
- Imagem nova vai para `frontend/img/`. Desenho de tela vai para `docs/design/`.

## Senhas e o arquivo .env

- Senha, token e chave **nunca** vão para o GitHub. Eles ficam num arquivo `.env`, que o `.gitignore` já bloqueia.
- Junto de cada `.env` vai um `.env.example` com os mesmos nomes e **sem os valores**, para todo mundo saber o que preencher. O nome tem de ser exatamente `.env.example`.
- O servidor usa o `backend/.env`. Para criar o seu, copie o `backend/.env.example`, dê o nome `.env` para a cópia e preencha (o passo a passo está no [docs/tarefas-backend.md](docs/tarefas-backend.md)).
- O login não usa `.env`: a configuração do Firebase no `login.js` é feita para ser vista no navegador.

## Cores e fontes

O tema do site é o verde. Use sempre estes códigos, para todas as páginas ficarem iguais:

| Uso | Cor |
| --- | --- |
| Fundo principal | `#03110B` |
| Fundo de seção alternada | `#061A12` |
| Card | `#0A2419` |
| Borda | `#1F5C3D` |
| Texto principal | `#EAF7F0` |
| Texto secundário | `#9CB8AA` |
| Verde principal | `#2BD96B` |
| Verde-água | `#19B5A5` |
| Texto sobre fundo verde | `#02140C` |

- **Degradê** de botões, menu e faixa de destaque: `linear-gradient(90deg, #2BD96B, #19B5A5)`.
- **Verde** é a cor de ação: botões, menu e destaques.
- **Vermelho, laranja, amarelo e azul** são só para a gravidade dos achados: crítico `#FF5C6C`, alto `#FF8A3D`, médio `#F5C542`, baixo `#5FB3D9`.
- Texto em cima de botão verde é sempre escuro (`#02140C`), nunca branco.
- **Fontes** (Google Fonts): Sora nos títulos, IBM Plex Sans no texto e IBM Plex Mono em código.
- **Área logada** (Painel, Repositórios e as telas seguintes): segue o protótipo do canvas, que usa um tema claro e calmo. As cores de gravidade continuam as mesmas.

## Padrão de nomes

- **Arquivos e pastas:** letras minúsculas, sem acento e sem espaço. Use hífen para separar palavras: `logo-escuro.jpg`, `criar-tabelas.sql`.
- **Classes e ids do CSS:** em português, separados por sublinhado, como já está no código: `botao_comecar`, `hero_texto`.
- **Banco de dados:** tabelas e colunas em minúsculas, sem acento e sem espaço, separadas por sublinhado. A chave de cada tabela é `id_` mais o nome da tabela (`id_repositorio`), e a chave estrangeira tem o mesmo nome da chave para onde aponta.
- **Comentários:** em português, explicando o porquê do trecho.

## Como trabalhar com o Git

Cada pessoa tem a sua branch: `branch-Samuel`, `branch-Aline`, `branch-Helena`, `branch-Breno` e `branch-Joe`. A `main` só recebe código revisado.

**Primeira vez, ou pasta de antes de 10/11/2026** (o histórico do GitHub mudou nesse dia; apague a pasta antiga e baixe de novo):

```bash
git clone https://github.com/Samuel-Dev-Jr/Projeto-Integrador.git
cd Projeto-Integrador
git checkout branch-SeuNome
```

**No dia a dia:**

```bash
# 1. Entrar na sua branch
git checkout branch-SeuNome

# 2. Trazer o que já entrou na main. Faça sempre antes de começar.
git pull origin main

# 3. Salvar e enviar o seu trabalho
git add .
git commit -m "login: mostra o aviso de senha errada na tela"
git push origin branch-SeuNome
```

4. No GitHub, abra um **Pull Request** da sua branch para a `main`.
5. Outra pessoa do grupo revisa e aprova. Só então ele entra na `main`.

A mensagem de commit começa pela parte que você mexeu (`login:`, `painel:`, `banco:`) e diz o que mudou.

## Combinados do time

1. Todo pull request passa por revisão de outra pessoa.
2. Quem abriu o PR precisa saber explicar cada linha. Código gerado por IA sem entendimento não entra.
3. Atualização curta no grupo duas vezes por semana.
4. Quem quiser trocar de tarefa, ou não quiser fazer alguma parte, combina no grupo.
5. Código congelado duas semanas antes da entrega.
