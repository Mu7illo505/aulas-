'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const STATUS = ['pendente', 'concluido', 'cancelado', 'reembolsado'];

const Pedido = sequelize.define(
  'pedido',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    cliente_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    produto_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    categoria_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    valor: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM(...STATUS),
      allowNull: false,
      defaultValue: 'pendente',
    },
    data_pedido: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'pedido',
    timestamps: false,
  }
);

Pedido.STATUS = STATUS;

module.exports = Pedido;
