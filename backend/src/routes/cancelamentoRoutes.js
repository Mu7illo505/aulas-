'use strict';

const express = require('express');
const controller = require('../controllers/cancelamentoController');
const catalogo = require('../controllers/catalogoController');
const { validarFiltros } = require('../middleware/validateFilters');

const router = express.Router();

// Catálogo (popula os filtros do frontend)
router.get('/catalogo/categorias', catalogo.categorias);
router.get('/catalogo/produtos', catalogo.produtos);
router.get('/catalogo/clientes', catalogo.clientes);

// Dashboard / resumo
router.get('/cancelamentos-resumo', validarFiltros, controller.resumo);

// Gráficos
router.get('/cancelamentos/evolucao', validarFiltros, controller.evolucao);
router.get('/cancelamentos/motivos', validarFiltros, controller.motivos);

// Tabela detalhada
router.get('/cancelamentos/detalhes', validarFiltros, controller.detalhes);

// Rankings
router.get('/cancelamentos/ranking-produtos', validarFiltros, controller.rankingProdutos);
router.get('/reembolsos/ranking-categorias', validarFiltros, controller.rankingCategorias);

// Comparação entre períodos
router.get('/cancelamentos/comparacao', controller.comparacao);

// Alertas
router.get('/cancelamentos/alertas', validarFiltros, controller.alertas);

// Exportações
router.get('/cancelamentos/export/excel', validarFiltros, controller.exportExcel);
router.get('/cancelamentos/export/pdf', validarFiltros, controller.exportPDF);

module.exports = router;
