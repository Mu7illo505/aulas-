-- Schema MySQL para o módulo de Cancelamentos e Reembolsos.
-- Os models Sequelize criam estas tabelas automaticamente via sync(),
-- mas este arquivo documenta o DDL equivalente.

CREATE TABLE IF NOT EXISTS categoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS cliente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS produto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    preco DECIMAL(10,2) NOT NULL DEFAULT 0,
    categoria_id INT,
    FOREIGN KEY (categoria_id) REFERENCES categoria(id)
);

CREATE TABLE IF NOT EXISTS pedido (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT,
    produto_id INT,
    categoria_id INT,
    valor DECIMAL(10,2) NOT NULL DEFAULT 0,
    status ENUM('pendente','concluido','cancelado','reembolsado') NOT NULL DEFAULT 'pendente',
    data_pedido DATETIME NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES cliente(id),
    FOREIGN KEY (produto_id) REFERENCES produto(id),
    FOREIGN KEY (categoria_id) REFERENCES categoria(id)
);

CREATE TABLE IF NOT EXISTS cancelamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    motivo VARCHAR(255),
    data_cancelamento DATETIME,
    valor_pedido DECIMAL(10,2),
    FOREIGN KEY (pedido_id) REFERENCES pedido(id)
);

CREATE TABLE IF NOT EXISTS reembolso (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    valor_reembolso DECIMAL(10,2),
    motivo VARCHAR(255),
    data_reembolso DATETIME,
    FOREIGN KEY (pedido_id) REFERENCES pedido(id)
);
