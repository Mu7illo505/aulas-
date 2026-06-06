'use strict';

const { sequelize, Sequelize } = require('../config/database');

const Categoria = require('./categoria');
const Cliente = require('./cliente');
const Produto = require('./produto');
const Pedido = require('./pedido');
const Cancelamento = require('./cancelamento');
const Reembolso = require('./reembolso');

// Associações
Categoria.hasMany(Produto, { foreignKey: 'categoria_id', as: 'produtos' });
Produto.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

Cliente.hasMany(Pedido, { foreignKey: 'cliente_id', as: 'pedidos' });
Pedido.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

Produto.hasMany(Pedido, { foreignKey: 'produto_id', as: 'pedidos' });
Pedido.belongsTo(Produto, { foreignKey: 'produto_id', as: 'produto' });

Categoria.hasMany(Pedido, { foreignKey: 'categoria_id', as: 'pedidos' });
Pedido.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

Pedido.hasOne(Cancelamento, { foreignKey: 'pedido_id', as: 'cancelamento' });
Cancelamento.belongsTo(Pedido, { foreignKey: 'pedido_id', as: 'pedido' });

Pedido.hasOne(Reembolso, { foreignKey: 'pedido_id', as: 'reembolso' });
Reembolso.belongsTo(Pedido, { foreignKey: 'pedido_id', as: 'pedido' });

module.exports = {
  sequelize,
  Sequelize,
  Categoria,
  Cliente,
  Produto,
  Pedido,
  Cancelamento,
  Reembolso,
};
