# Plano de trabalho

Quem faz o quê agora e por onde começar. O trabalho é dividido aos poucos: cada momento tem uma parte para cada pessoa, e o próximo só começa depois que o grupo confere o anterior.

> No primeiro momento ninguém precisa ter pressa: façam conforme o tempo de vocês. Quem não quiser fazer alguma parte, ou quiser trocar de tarefa, é só combinar no grupo. Qualquer dúvida, chamem o Samuel.

## Antes de começar (todo mundo)

Baixe o projeto de novo, para pegar a versão mais nova. Se você já tem a pasta de antes de 10/11/2026, apague e baixe outra vez, porque o histórico do GitHub mudou nesse dia:

```bash
git clone https://github.com/Samuel-Dev-Jr/Projeto-Integrador.git
cd Projeto-Integrador
git checkout branch-SeuNome
git pull origin main
```

Depois, abra a pasta **Projeto-Integrador** no VS Code. Todos os caminhos deste documento partem dela.

## Primeiro momento

| Quem | O que faz |
| --- | --- |
| Aline e Helena | Terminam a tela de login |
| Samuel | Monta a tela do Painel, a que aparece depois do login |
| Breno | Cria o banco de dados e as 7 tabelas da modelagem |
| Joe | Cria os dados de exemplo e as buscas do banco |

Breno e Joe podem fazer essa fase juntos.

### Aline e Helena: terminar a tela de login

- [x] Deixar a tela centralizada e cabendo inteira no notebook e no celular, com as cores e fontes do site. (Feito pela Aline.)
- [ ] No Firebase, ligar as três formas de entrar: Google, GitHub e e-mail com senha. Hoje elas só simulam.
- [ ] Para entrar com GitHub, criar o cadastro do SpyCode no próprio GitHub (chamado OAuth App) e colar as chaves no Firebase. O Samuel faz essa parte com vocês.
- [ ] No Firebase, autorizar o endereço do Live Server (`127.0.0.1`).
- [ ] Fazer funcionar o "Criar conta" e o "Esqueci minha senha". (O código já foi feito pela Aline; falta testar com o e-mail e senha ligado no Firebase. O "Criar conta" manda um link para confirmar o e-mail.)
- [x] Trocar as janelinhas de alerta por avisos na própria tela, como "E-mail ou senha incorretos". (Feito pela Aline.)
- [ ] Depois de entrar, levar a pessoa para o Painel. É só ligar a tela nova; o Samuel faz com vocês.
- [ ] Testar as três formas de entrar, a senha errada e o campo vazio, como o professor passou nas últimas aulas.

**Por onde começar**

- Os arquivos já existem:
  - `frontend/login.html`: a tela
  - `frontend/css/login.css`: o visual
  - `frontend/js/login.js`: o que cada botão faz
- No Firebase: entre em [console.firebase.google.com](https://console.firebase.google.com) e abra o projeto **spycode-saneni**.
  - Em **Authentication → Sign-in method**, ligue Google, GitHub e E-mail/senha.
  - Em **Authentication → Settings → Authorized domains**, adicione `127.0.0.1`.
- "Criar conta" e "Esqueci minha senha": o Firebase já tem as duas funções prontas, é só chamar no `login.js`.
  - `createUserWithEmailAndPassword` cria a conta.
  - `sendPasswordResetEmail` manda o e-mail de troca de senha.
- Avisos na tela: coloque um `<p>` vazio embaixo do formulário no `login.html` e escreva a mensagem nele pelo `login.js`, no lugar do `alert()`.
- O login não precisa de arquivo `.env`. A configuração do Firebase que está no `login.js` pode ficar ali, porque ela é feita para ser vista no navegador.
- No fim do `<head>` do `login.html` há duas linhas da animação de entrada (o `<style>` e o link do `css/login-entrada.css`). Elas ficam.

### Samuel: a tela do Painel

- [ ] Montar a tela do Painel com dados de exemplo, seguindo o protótipo (canvas **SpyCode: telas da área logada**, página **Painel e Repositórios**).

**Arquivos:** `frontend/dashboard.html`, `frontend/css/dashboard.css` e `frontend/js/dashboard.js`. O `login.js` já manda a pessoa para `dashboard.html` depois de entrar.

> **Banco pronto:** a Aline já entregou os três arquivos do banco em `backend/banco/` (MySQL), testados no XAMPP. Combinem no grupo o que Breno e Joe fazem agora.

### Breno: o banco de dados

- [ ] Criar o banco de dados.
- [ ] Criar as 7 tabelas da modelagem, com as chaves que ligam uma tabela à outra.

### Joe: dados de exemplo e buscas

- [ ] Criar dados de exemplo para testar: alguns desenvolvedores, repositórios, escaneamentos, achados e relatórios.
- [ ] Escrever as buscas de que as telas vão precisar, por exemplo:
  - "os repositórios de um desenvolvedor";
  - "os achados de um escaneamento";
  - "o último escaneamento de cada repositório".

### Por onde começar (Breno e Joe)

- Criem a pasta `backend/banco/` na raiz do projeto, ao lado da `frontend/`. Dentro dela vão três arquivos:

  | Arquivo | Quem faz | O que tem |
  | --- | --- | --- |
  | `criar-tabelas.sql` | Breno | Cria o banco `spycode` e as 7 tabelas |
  | `dados-exemplo.sql` | Joe | Os dados de teste |
  | `consultas.sql` | Joe | As buscas |

- As tabelas são criadas nesta ordem, porque uma depende da outra: `desenvolvedor`, `repositorio`, `conexao`, `escaneamento`, `achado`, `log_analise`, `relatorio`.
- O modelo das 7 tabelas está no PDF da modelagem que o grupo entregou ([docs/modelagem/spycode-modelagem-de-dados.pdf](modelagem/spycode-modelagem-de-dados.pdf)) e na [parte 6 do planejamento](planejamento.md#6-banco-de-dados).
- Se o programa do banco reclamar de um `VARCHAR` sem tamanho, use `VARCHAR(255)`.
- Rodem os arquivos no programa de banco de dados que o professor usa nas aulas: primeiro o do Breno, depois os do Joe.
- O Joe não precisa esperar o Breno terminar: os nomes das tabelas e das colunas já estão na modelagem.

**Senha do banco (`.env`):** neste momento não precisa, porque os arquivos `.sql` rodam direto no programa do banco. Quando o servidor for se ligar ao banco, no próximo momento, a senha vai num arquivo `backend/.env`, que nunca vai para o GitHub. Junto dele vai um `backend/.env.example` sem os valores, para todo mundo saber o que preencher:

```
DB_HOST=localhost
DB_USUARIO=
DB_SENHA=
DB_NOME=spycode
```

O nome precisa ser exatamente `.env.example`: o `.gitignore` do projeto bloqueia qualquer outro arquivo que comece com `.env`.

### Para conferir no fim do primeiro momento

- O login funciona pelas três formas, cria conta, recupera a senha e leva para o Painel.
- O Painel abre com os dados de exemplo.
- O banco tem as 7 tabelas, os dados de exemplo entram sem erro e as buscas trazem as respostas certas.

Depois da conferência, o grupo divide o próximo momento.

## Próximos momentos

Ainda vão ser divididos. Pela ordem do [planejamento](planejamento.md#12-etapas), o que vem depois é:

1. O servidor ligado ao banco e ao login. Já dividido em 5 partes: [tarefas-backend.md](tarefas-backend.md).
2. A tela de Repositórios, com o health de cada projeto, buscando os dados do GitHub.
3. O escaneamento, com os três motores.
4. As telas de Análise em andamento e do Dossiê ligadas ao servidor.
