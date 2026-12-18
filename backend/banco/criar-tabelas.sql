-- =====================================================================
-- SpyCode - criar-tabelas.sql
-- Cria o banco spycode e as 7 tabelas da modelagem.
-- Pode ser rodado várias vezes: as tabelas são apagadas e recriadas
-- (cuidado: isso apaga os dados que já estiverem nelas).
--
-- Ordem: 1. criar-tabelas.sql  2. dados-exemplo.sql  3. consultas.sql
--
-- Como rodar (ou pelo phpMyAdmin do XAMPP, na aba Importar):
--   mysql --default-character-set=utf8mb4 -u SEU_USUARIO -p < criar-tabelas.sql
-- Requer MySQL 8.0.16 ou mais novo, ou o MariaDB 10.4 do XAMPP.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS spycode
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE spycode;

-- ---------------------------------------------------------------------
-- Limpeza: apaga as tabelas na ordem inversa das chaves estrangeiras
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS relatorio;
DROP TABLE IF EXISTS log_analise;
DROP TABLE IF EXISTS achado;
DROP TABLE IF EXISTS escaneamento;
DROP TABLE IF EXISTS conexao;
DROP TABLE IF EXISTS repositorio;
DROP TABLE IF EXISTS desenvolvedor;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

-- 1. desenvolvedor
-- A senha não fica aqui: quem guarda e confere a senha é o Firebase.
-- login (o usuário no GitHub) e token_github ficam vazios até a pessoa
-- conectar o GitHub.
CREATE TABLE desenvolvedor (
    id_desenvolvedor INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    login VARCHAR(80) NULL UNIQUE,
    token_github VARCHAR(255) NULL,
    data_cadastro DATE NOT NULL DEFAULT (CURRENT_DATE)
);

-- 2. repositorio
CREATE TABLE repositorio (
    id_repositorio INT AUTO_INCREMENT PRIMARY KEY,
    url VARCHAR(255) NOT NULL UNIQUE,
    repositorio_dono VARCHAR(120) NOT NULL,
    repositorio_nome VARCHAR(120) NOT NULL,
    visibilidade VARCHAR(30) NOT NULL,
    branch_padrao VARCHAR(100) NOT NULL DEFAULT 'main'
);

-- 3. conexao (N:N entre desenvolvedor e repositorio)
CREATE TABLE conexao (
    id_repositorio INT NOT NULL,
    id_desenvolvedor INT NOT NULL,
    data_conexao DATE NOT NULL DEFAULT (CURRENT_DATE),
    permissao_github VARCHAR(50) NOT NULL,
    PRIMARY KEY (id_repositorio, id_desenvolvedor),
    CONSTRAINT fk_conexao_repositorio
        FOREIGN KEY (id_repositorio) REFERENCES repositorio(id_repositorio)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_conexao_desenvolvedor
        FOREIGN KEY (id_desenvolvedor) REFERENCES desenvolvedor(id_desenvolvedor)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. escaneamento
CREATE TABLE escaneamento (
    id_escaneamento INT AUTO_INCREMENT PRIMARY KEY,
    id_repositorio INT NOT NULL,
    id_desenvolvedor INT NOT NULL,
    commit_hash VARCHAR(64) NULL,
    status VARCHAR(40) NOT NULL,
    data_inicio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_fim DATETIME NULL,
    CONSTRAINT ck_escaneamento_status
        CHECK (status IN ('na_fila', 'analisando', 'concluido', 'erro')),
    CONSTRAINT ck_escaneamento_datas
        CHECK (data_fim IS NULL OR data_fim >= data_inicio),
    CONSTRAINT fk_escaneamento_repositorio
        FOREIGN KEY (id_repositorio) REFERENCES repositorio(id_repositorio)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_escaneamento_desenvolvedor
        FOREIGN KEY (id_desenvolvedor) REFERENCES desenvolvedor(id_desenvolvedor)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- 5. achado
CREATE TABLE achado (
    id_achado INT AUTO_INCREMENT PRIMARY KEY,
    id_escaneamento INT NOT NULL,
    tipo VARCHAR(80) NOT NULL,
    severidade VARCHAR(30) NOT NULL,
    arquivo VARCHAR(255) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    evidencia TEXT NULL,
    explicacao TEXT NULL,
    correcao TEXT NULL,
    CONSTRAINT ck_achado_severidade
        CHECK (severidade IN ('critica', 'alta', 'media', 'baixa')),
    CONSTRAINT fk_achado_escaneamento
        FOREIGN KEY (id_escaneamento) REFERENCES escaneamento(id_escaneamento)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- 6. log_analise
CREATE TABLE log_analise (
    id_log INT AUTO_INCREMENT PRIMARY KEY,
    id_escaneamento INT NOT NULL,
    nivel VARCHAR(30) NOT NULL,
    mensagem TEXT NOT NULL,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_escaneamento
        FOREIGN KEY (id_escaneamento) REFERENCES escaneamento(id_escaneamento)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- 7. relatorio
CREATE TABLE relatorio (
    id_relatorio INT AUTO_INCREMENT PRIMARY KEY,
    id_escaneamento INT NOT NULL UNIQUE,
    nome_arquivo VARCHAR(180) NOT NULL,
    caminho_arquivo VARCHAR(255) NOT NULL,
    data_geracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_relatorio_escaneamento
        FOREIGN KEY (id_escaneamento) REFERENCES escaneamento(id_escaneamento)
        ON DELETE CASCADE ON UPDATE CASCADE
);
