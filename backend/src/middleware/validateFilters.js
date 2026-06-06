'use strict';

const { Pedido } = require('../models');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida (de forma leniente) os filtros recebidos via query string.
 * Filtros inválidos resultam em erro 400 com mensagem clara.
 */
function validarFiltros(req, _res, next) {
  const { dataInicio, dataFim, mes, ano, status } = req.query;
  const erros = [];

  if (dataInicio && !DATE_RE.test(dataInicio)) {
    erros.push('dataInicio deve estar no formato YYYY-MM-DD');
  }
  if (dataFim && !DATE_RE.test(dataFim)) {
    erros.push('dataFim deve estar no formato YYYY-MM-DD');
  }
  if (mes && (Number(mes) < 1 || Number(mes) > 12)) {
    erros.push('mes deve estar entre 1 e 12');
  }
  if (ano && (Number(ano) < 1900 || Number(ano) > 3000)) {
    erros.push('ano inválido');
  }
  if (status && !Pedido.STATUS.includes(status)) {
    erros.push(`status deve ser um de: ${Pedido.STATUS.join(', ')}`);
  }

  if (erros.length > 0) {
    return next({ status: 400, message: 'Filtros inválidos', detalhes: erros });
  }

  return next();
}

module.exports = { validarFiltros };
