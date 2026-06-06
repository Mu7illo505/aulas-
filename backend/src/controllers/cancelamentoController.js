'use strict';

const service = require('../services/cancelamentoService');
const exportService = require('../services/exportService');

const cancelamentoController = {
  async resumo(req, res, next) {
    try {
      res.json(await service.resumo(req.query));
    } catch (err) {
      next(err);
    }
  },

  async evolucao(req, res, next) {
    try {
      res.json(await service.evolucao(req.query));
    } catch (err) {
      next(err);
    }
  },

  async motivos(req, res, next) {
    try {
      res.json(await service.motivos(req.query));
    } catch (err) {
      next(err);
    }
  },

  async detalhes(req, res, next) {
    try {
      res.json(await service.detalhes(req.query));
    } catch (err) {
      next(err);
    }
  },

  async rankingProdutos(req, res, next) {
    try {
      res.json(await service.rankingProdutos(req.query));
    } catch (err) {
      next(err);
    }
  },

  async rankingCategorias(req, res, next) {
    try {
      res.json(await service.rankingCategorias(req.query));
    } catch (err) {
      next(err);
    }
  },

  async comparacao(req, res, next) {
    try {
      res.json(await service.comparacao(req.query));
    } catch (err) {
      next(err);
    }
  },

  async alertas(req, res, next) {
    try {
      res.json(await service.alertas(req.query));
    } catch (err) {
      next(err);
    }
  },

  async exportExcel(req, res, next) {
    try {
      const [resumo, detalhes] = await Promise.all([
        service.resumo(req.query),
        service.detalhes({ ...req.query, page: 1, pageSize: 100000 }),
      ]);
      const buffer = await exportService.gerarExcel(resumo, detalhes);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', 'attachment; filename="cancelamentos.xlsx"');
      res.send(Buffer.from(buffer));
    } catch (err) {
      next(err);
    }
  },

  async exportPDF(req, res, next) {
    try {
      const [resumo, detalhes] = await Promise.all([
        service.resumo(req.query),
        service.detalhes({ ...req.query, page: 1, pageSize: 100000 }),
      ]);
      const buffer = await exportService.gerarPDF(resumo, detalhes);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="cancelamentos.pdf"');
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = cancelamentoController;
