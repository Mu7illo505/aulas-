'use strict';

const { Categoria, Produto, Cliente } = require('../models');

const catalogoController = {
  async categorias(_req, res, next) {
    try {
      const rows = await Categoria.findAll({ attributes: ['id', 'nome'], order: [['nome', 'ASC']] });
      res.json(rows);
    } catch (err) {
      next(err);
    }
  },

  async produtos(_req, res, next) {
    try {
      const rows = await Produto.findAll({
        attributes: ['id', 'nome', 'categoria_id'],
        order: [['nome', 'ASC']],
      });
      res.json(rows);
    } catch (err) {
      next(err);
    }
  },

  async clientes(_req, res, next) {
    try {
      const rows = await Cliente.findAll({ attributes: ['id', 'nome'], order: [['nome', 'ASC']] });
      res.json(rows);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = catalogoController;
