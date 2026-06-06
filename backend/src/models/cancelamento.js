'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Cancelamento = sequelize.define(
  'cancelamento',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    pedido_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    motivo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    data_cancelamento: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    valor_pedido: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    tableName: 'cancelamento',
    timestamps: false,
  }
);

module.exports = Cancelamento;
