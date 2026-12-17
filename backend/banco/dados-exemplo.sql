-- =====================================================================
-- SpyCode - dados-exemplo.sql
-- Dados de exemplo para testar as telas e as consultas (todos fictícios).
-- Rode logo depois do criar-tabelas.sql, que deixa as tabelas vazias.
-- =====================================================================

USE spycode;

-- 1. desenvolvedor
-- senha_hash e token_github são apenas textos de exemplo, não são
-- hashes nem tokens de verdade.
INSERT INTO desenvolvedor (id_desenvolvedor, nome, email, login, senha_hash, token_github, data_cadastro) VALUES
(1, 'Rafael Almeida',  'rafael.almeida@exemplo.com',  'rafael',  '$2b$10$exemploDeHashFicticioRafael000000000000000000000000000', 'enc:v1:token-ficticio-rafael', '2026-10-05'),
(2, 'Marina Costa',    'marina.costa@exemplo.com',    'marina',  '$2b$10$exemploDeHashFicticioMarina000000000000000000000000000', 'enc:v1:token-ficticio-marina', '2026-10-08'),
(3, 'Lucas Ferreira',  'lucas.ferreira@exemplo.com',  'lucas',   '$2b$10$exemploDeHashFicticioLucas0000000000000000000000000000', NULL,                         '2026-10-12');

-- 2. repositorio
INSERT INTO repositorio (id_repositorio, url, repositorio_dono, repositorio_nome, visibilidade, branch_padrao) VALUES
(1, 'https://github.com/rafael/app-de-tarefas',       'rafael', 'app-de-tarefas',       'publico', 'main'),
(2, 'https://github.com/rafael/api-da-loja',          'rafael', 'api-da-loja',          'privado', 'main'),
(3, 'https://github.com/marina/blog-pessoal',         'marina', 'blog-pessoal',         'publico', 'master'),
(4, 'https://github.com/lucas/chat-em-tempo-real',    'lucas',  'chat-em-tempo-real',   'publico', 'main'),
(5, 'https://github.com/marina/lista-de-compras',     'marina', 'lista-de-compras',     'publico', 'main');

-- 3. conexao (N:N entre desenvolvedor e repositorio)
-- A ordem das colunas segue o create: id_repositorio, id_desenvolvedor.
INSERT INTO conexao (id_repositorio, id_desenvolvedor, data_conexao, permissao_github) VALUES
(1, 1, '2026-10-06', 'leitura'),
(2, 1, '2026-10-06', 'leitura'),
(1, 2, '2026-10-09', 'leitura'),   -- a Marina também conectou o repositório do Rafael
(3, 2, '2026-10-09', 'leitura'),
(5, 2, '2026-10-10', 'leitura'),
(4, 3, '2026-10-13', 'leitura');

-- 4. escaneamento
-- status: na_fila, analisando, concluido ou erro
INSERT INTO escaneamento (id_escaneamento, id_repositorio, id_desenvolvedor, commit_hash, status, data_inicio, data_fim) VALUES
(1, 1, 1, '9f3c2a1b7d8e4f60a1b2c3d4e5f60718293a4b5c', 'concluido', '2026-10-20 14:00:00', '2026-10-20 14:02:10'),
(2, 1, 1, '4b7e1d9c0a2f3e5d6c7b8a9f0e1d2c3b4a5f6e7d', 'concluido', '2026-10-22 19:30:00', '2026-10-22 19:31:25'),
(3, 2, 1, '7a8b9c0d1e2f30415263748596a7b8c9d0e1f2a3', 'erro',      '2026-10-23 10:15:00', '2026-10-23 10:15:40'),
(4, 3, 2, 'c1d2e3f405162738495a6b7c8d9e0f1a2b3c4d5e', 'concluido', '2026-10-24 09:00:00', '2026-10-24 09:01:50'),
(5, 4, 3, 'e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718', 'analisando', '2026-11-23 20:00:00', NULL),
(6, 5, 2, NULL,                                       'na_fila',    '2026-11-23 20:05:00', NULL);

-- 5. achado
-- severidade: critica, alta, media ou baixa
-- Segredos aparecem sempre mascarados na evidência.
INSERT INTO achado (id_achado, id_escaneamento, tipo, severidade, arquivo, titulo, evidencia, explicacao, correcao) VALUES
-- Escaneamento 1 (app-de-tarefas, primeira análise): health 61%
(1, 1, 'segredo-exposto', 'critica', '.env',
 'Token pessoal do GitHub exposto no repositório',
 'GITHUB_TOKEN=ghp_****************************a1b2',
 'O arquivo .env foi enviado ao GitHub e qualquer pessoa pode copiar esse token.',
 'Revogue o token no GitHub, gere outro, guarde em variável de ambiente e adicione .env ao .gitignore.'),
(2, 1, 'rota-sem-autenticacao', 'alta', 'src/routes/tarefas.js',
 'Rota DELETE /tarefas/:id sem autenticação',
 'router.delete(''/tarefas/:id'', removerTarefa)',
 'Qualquer pessoa na internet pode apagar tarefas.',
 'Coloque o middleware de autenticação antes da função da rota.'),
(3, 1, 'dependencia-vulneravel', 'media', 'package.json',
 'Biblioteca jsonwebtoken com falha conhecida',
 'jsonwebtoken@8.5.0',
 'Essa versão tem falha registrada no OSV.dev que permite burlar a verificação do token.',
 'Atualize para a versão corrigida com npm install jsonwebtoken@latest.'),

-- Escaneamento 2 (app-de-tarefas, depois das correções): health 99%
(4, 2, 'configuracao-insegura', 'baixa', 'src/servidor.js',
 'Falta o helmet nos cabeçalhos HTTP',
 'const app = express()',
 'Sem o helmet, o servidor não envia cabeçalhos que dificultam ataques comuns.',
 'Instale o helmet e use app.use(helmet()).'),

-- Escaneamento 4 (blog-pessoal): health 95%
(5, 4, 'configuracao-insegura', 'media', 'src/app.js',
 'CORS aberto para qualquer origem',
 'app.use(cors())',
 'Qualquer site pode chamar a API pelo navegador da pessoa.',
 'Libere só as origens do seu site, por exemplo cors({ origin: ''https://meublog.com'' }).'),
(6, 4, 'configuracao-insegura', 'baixa', 'src/app.js',
 'Sem limite de pedidos por IP',
 'app.use(express.json())',
 'Sem limite, alguém pode sobrecarregar a API ou tentar senhas em sequência.',
 'Use o express-rate-limit para limitar os pedidos por minuto.');

-- 6. log_analise
INSERT INTO log_analise (id_log, id_escaneamento, nivel, mensagem, data_hora) VALUES
(1,  1, 'info',  'Escaneamento iniciado.',                                    '2026-10-20 14:00:00'),
(2,  1, 'info',  'Código baixado para a pasta temporária.',                   '2026-10-20 14:00:20'),
(3,  1, 'info',  'Motor de segredos concluído: 1 achado.',                    '2026-10-20 14:01:00'),
(4,  1, 'info',  'Motor de rotas concluído: 1 achado.',                       '2026-10-20 14:01:30'),
(5,  1, 'info',  'Motor de dependências concluído: 1 achado.',                '2026-10-20 14:02:00'),
(6,  1, 'info',  'Pasta temporária apagada. Escaneamento concluído.',         '2026-10-20 14:02:10'),
(7,  2, 'info',  'Escaneamento iniciado.',                                    '2026-10-22 19:30:00'),
(8,  2, 'info',  'Motores concluídos: 1 achado.',                             '2026-10-22 19:31:15'),
(9,  2, 'info',  'Pasta temporária apagada. Escaneamento concluído.',         '2026-10-22 19:31:25'),
(10, 3, 'info',  'Escaneamento iniciado.',                                    '2026-10-23 10:15:00'),
(11, 3, 'erro',  'Falha ao baixar o código: token do GitHub sem permissão.',  '2026-10-23 10:15:30'),
(12, 3, 'info',  'Pasta temporária apagada após o erro.',                     '2026-10-23 10:15:40'),
(13, 4, 'info',  'Escaneamento iniciado.',                                    '2026-10-24 09:00:00'),
(14, 4, 'aviso', 'Link simbólico ignorado: docs/atalho.',                     '2026-10-24 09:00:30'),
(15, 4, 'info',  'Pasta temporária apagada. Escaneamento concluído.',         '2026-10-24 09:01:50'),
(16, 5, 'info',  'Escaneamento iniciado.',                                    '2026-11-23 20:00:00'),
(17, 6, 'info',  'Pedido colocado na fila.',                                  '2026-11-23 20:05:00');

-- 7. relatorio (no máximo um por escaneamento; o relatório é um arquivo .md)
INSERT INTO relatorio (id_relatorio, id_escaneamento, nome_arquivo, caminho_arquivo, data_geracao) VALUES
(1, 1, 'dossie_app-de-tarefas_20261020.md', 'relatorios/1/dossie_app-de-tarefas_20261020.md', '2026-10-20 14:02:10'),
(2, 2, 'dossie_app-de-tarefas_20261022.md', 'relatorios/2/dossie_app-de-tarefas_20261022.md', '2026-10-22 19:31:25'),
(3, 4, 'dossie_blog-pessoal_20261024.md',   'relatorios/4/dossie_blog-pessoal_20261024.md',   '2026-10-24 09:01:50');
