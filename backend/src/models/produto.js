'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Produto = sequelize.define(
  'produto',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    preco: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    categoria_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: 'produto',
    timestamps: false,
  }
);

module.exports = Produto;
