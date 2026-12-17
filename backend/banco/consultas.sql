-- =====================================================================
-- SpyCode - consultas.sql
-- As buscas que as telas usam. Rode depois do criar-tabelas.sql e do
-- dados-exemplo.sql. Usa WITH e ROW_NUMBER: MySQL 8.0 ou mais novo,
-- ou o MariaDB 10.4 do XAMPP.
-- O health e a duração não são colunas: são calculados aqui, como no
-- modelo conceitual (atributos derivados).
-- Health = 100 - 25 por crítico - 10 por alto - 4 por médio - 1 por baixo,
-- sem passar de zero (em porcentagem).
-- =====================================================================

USE spycode;

-- ---------------------------------------------------------------------
-- 1. Todos os desenvolvedores (sem mostrar o hash da senha nem o token)
-- ---------------------------------------------------------------------
SELECT id_desenvolvedor, nome, email, login, data_cadastro
FROM desenvolvedor
ORDER BY nome;

-- ---------------------------------------------------------------------
-- 2. Painel: repositórios conectados por cada desenvolvedor
-- ---------------------------------------------------------------------
SELECT d.nome                                   AS desenvolvedor,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       r.visibilidade,
       c.permissao_github,
       c.data_conexao
FROM conexao c
JOIN desenvolvedor d ON d.id_desenvolvedor = c.id_desenvolvedor
JOIN repositorio  r ON r.id_repositorio   = c.id_repositorio
ORDER BY d.nome, r.repositorio_nome;

-- ---------------------------------------------------------------------
-- 3. Repositórios do Rafael (id 1) - troque o número para outra pessoa
-- ---------------------------------------------------------------------
SELECT r.id_repositorio,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       r.visibilidade,
       r.branch_padrao
FROM repositorio r
JOIN conexao c ON c.id_repositorio = r.id_repositorio
WHERE c.id_desenvolvedor = 1
ORDER BY r.repositorio_nome;

-- ---------------------------------------------------------------------
-- 4. Escaneamentos com repositório, quem pediu e duração em segundos
--    (a duração é NULL enquanto o escaneamento não terminou)
-- ---------------------------------------------------------------------
SELECT e.id_escaneamento,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       d.nome AS solicitante,
       e.status,
       e.data_inicio,
       e.data_fim,
       TIMESTAMPDIFF(SECOND, e.data_inicio, e.data_fim) AS duracao_segundos
FROM escaneamento e
JOIN repositorio  r ON r.id_repositorio   = e.id_repositorio
JOIN desenvolvedor d ON d.id_desenvolvedor = e.id_desenvolvedor
ORDER BY e.data_inicio DESC;

-- ---------------------------------------------------------------------
-- 5. Dossiê: achados de um escaneamento (id 1), do mais grave ao menos
-- ---------------------------------------------------------------------
SELECT a.id_achado,
       a.severidade,
       a.tipo,
       a.titulo,
       a.arquivo,
       a.evidencia,
       a.explicacao,
       a.correcao
FROM achado a
WHERE a.id_escaneamento = 1
ORDER BY FIELD(a.severidade, 'critica', 'alta', 'media', 'baixa'), a.id_achado;

-- ---------------------------------------------------------------------
-- 6. Quantos achados de cada gravidade em cada escaneamento
--    (escaneamentos sem achados aparecem com zeros)
-- ---------------------------------------------------------------------
SELECT e.id_escaneamento,
       COALESCE(SUM(a.severidade = 'critica'), 0) AS criticos,
       COALESCE(SUM(a.severidade = 'alta'),    0) AS altos,
       COALESCE(SUM(a.severidade = 'media'),   0) AS medios,
       COALESCE(SUM(a.severidade = 'baixa'),   0) AS baixos,
       COUNT(a.id_achado)                         AS total
FROM escaneamento e
LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
GROUP BY e.id_escaneamento
ORDER BY e.id_escaneamento;

-- ---------------------------------------------------------------------
-- 7. Health de cada escaneamento concluído
--    O escaneamento 1 dá 100 - 25 - 10 - 4 = 61
-- ---------------------------------------------------------------------
SELECT e.id_escaneamento,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       e.data_inicio,
       GREATEST(0, 100
           - 25 * COALESCE(SUM(a.severidade = 'critica'), 0)
           - 10 * COALESCE(SUM(a.severidade = 'alta'),    0)
           -  4 * COALESCE(SUM(a.severidade = 'media'),   0)
           -  1 * COALESCE(SUM(a.severidade = 'baixa'),   0)
       ) AS health
FROM escaneamento e
JOIN repositorio r ON r.id_repositorio = e.id_repositorio
LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
WHERE e.status = 'concluido'
GROUP BY e.id_escaneamento, r.repositorio_dono, r.repositorio_nome, e.data_inicio
ORDER BY e.data_inicio DESC;

-- ---------------------------------------------------------------------
-- 8. Histórico de um repositório (id 1): o health ao longo do tempo,
--    com a diferença em relação ao escaneamento anterior
-- ---------------------------------------------------------------------
WITH health_por_escaneamento AS (
    SELECT e.id_escaneamento,
           e.id_repositorio,
           e.data_inicio,
           GREATEST(0, 100
               - 25 * COALESCE(SUM(a.severidade = 'critica'), 0)
               - 10 * COALESCE(SUM(a.severidade = 'alta'),    0)
               -  4 * COALESCE(SUM(a.severidade = 'media'),   0)
               -  1 * COALESCE(SUM(a.severidade = 'baixa'),   0)
           ) AS health
    FROM escaneamento e
    LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
    WHERE e.status = 'concluido'
    GROUP BY e.id_escaneamento, e.id_repositorio, e.data_inicio
)
SELECT id_escaneamento,
       data_inicio,
       health,
       health - LAG(health) OVER (ORDER BY data_inicio) AS variacao
FROM health_por_escaneamento
WHERE id_repositorio = 1
ORDER BY data_inicio;

-- ---------------------------------------------------------------------
-- 9. Painel: último health de cada repositório de um desenvolvedor (id 1)
-- ---------------------------------------------------------------------
WITH health_por_escaneamento AS (
    SELECT e.id_escaneamento,
           e.id_repositorio,
           e.data_inicio,
           GREATEST(0, 100
               - 25 * COALESCE(SUM(a.severidade = 'critica'), 0)
               - 10 * COALESCE(SUM(a.severidade = 'alta'),    0)
               -  4 * COALESCE(SUM(a.severidade = 'media'),   0)
               -  1 * COALESCE(SUM(a.severidade = 'baixa'),   0)
           ) AS health
    FROM escaneamento e
    LEFT JOIN achado a ON a.id_escaneamento = e.id_escaneamento
    WHERE e.status = 'concluido'
    GROUP BY e.id_escaneamento, e.id_repositorio, e.data_inicio
),
ultimas AS (
    SELECT n.*,
           ROW_NUMBER() OVER (PARTITION BY n.id_repositorio ORDER BY n.data_inicio DESC) AS posicao
    FROM health_por_escaneamento n
)
SELECT CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       u.health      AS ultimo_health,
       u.data_inicio AS ultimo_escaneamento
FROM conexao c
JOIN repositorio r ON r.id_repositorio = c.id_repositorio
LEFT JOIN ultimas u ON u.id_repositorio = r.id_repositorio AND u.posicao = 1
WHERE c.id_desenvolvedor = 1
ORDER BY r.repositorio_nome;

-- ---------------------------------------------------------------------
-- 10. Tipos de achado mais comuns
-- ---------------------------------------------------------------------
SELECT tipo,
       COUNT(*) AS quantidade
FROM achado
GROUP BY tipo
ORDER BY quantidade DESC, tipo;

-- ---------------------------------------------------------------------
-- 11. Escaneamentos que deram erro, com a mensagem do log
-- ---------------------------------------------------------------------
SELECT e.id_escaneamento,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       l.data_hora,
       l.mensagem
FROM escaneamento e
JOIN repositorio  r ON r.id_repositorio   = e.id_repositorio
JOIN log_analise  l ON l.id_escaneamento  = e.id_escaneamento
WHERE e.status = 'erro'
  AND l.nivel  = 'erro'
ORDER BY l.data_hora;

-- ---------------------------------------------------------------------
-- 12. Log completo de um escaneamento (id 1), em ordem de horário
-- ---------------------------------------------------------------------
SELECT data_hora, nivel, mensagem
FROM log_analise
WHERE id_escaneamento = 1
ORDER BY data_hora, id_log;

-- ---------------------------------------------------------------------
-- 13. Relatórios gerados, com o repositório de origem
-- ---------------------------------------------------------------------
SELECT rel.id_relatorio,
       rel.nome_arquivo,
       rel.caminho_arquivo,
       rel.data_geracao,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio
FROM relatorio rel
JOIN escaneamento e ON e.id_escaneamento = rel.id_escaneamento
JOIN repositorio  r ON r.id_repositorio  = e.id_repositorio
ORDER BY rel.data_geracao DESC;

-- ---------------------------------------------------------------------
-- 14. Repositórios que nunca foram escaneados
-- ---------------------------------------------------------------------
SELECT CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       r.visibilidade
FROM repositorio r
LEFT JOIN escaneamento e ON e.id_repositorio = r.id_repositorio
WHERE e.id_escaneamento IS NULL;

-- ---------------------------------------------------------------------
-- 15. Escaneamentos ainda em andamento (na fila ou analisando)
-- ---------------------------------------------------------------------
SELECT e.id_escaneamento,
       CONCAT(r.repositorio_dono, '/', r.repositorio_nome) AS repositorio,
       e.status,
       e.data_inicio
FROM escaneamento e
JOIN repositorio r ON r.id_repositorio = e.id_repositorio
WHERE e.status IN ('na_fila', 'analisando')
ORDER BY e.data_inicio;
