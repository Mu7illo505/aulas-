'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Reembolso = sequelize.define(
  'reembolso',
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
    valor_reembolso: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    motivo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    data_reembolso: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'reembolso',
    timestamps: false,
  }
);

module.exports = Reembolso;
