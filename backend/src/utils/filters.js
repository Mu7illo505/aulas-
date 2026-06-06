'use strict';

const { Op } = require('sequelize');

/**
 * Constrói uma cláusula `where` para o model Pedido a partir dos filtros
 * recebidos via query string.
 *
 * Filtros suportados: periodo (dataInicio/dataFim), mes, ano, categoria,
 * produto, cliente e status.
 */
function buildPedidoWhere(query = {}) {
  const where = {};
  const dataPedido = {};

  const { dataInicio, dataFim, ano, mes, categoriaId, produtoId, clienteId, status } = query;

  if (dataInicio) {
    dataPedido[Op.gte] = new Date(`${dataInicio}T00:00:00`);
  }
  if (dataFim) {
    dataPedido[Op.lte] = new Date(`${dataFim}T23:59:59`);
  }

  // Filtro por ano/mês (quando não há intervalo explícito de datas)
  if (ano && !dataInicio && !dataFim) {
    const anoNum = Number(ano);
    if (mes) {
      const mesNum = Number(mes); // 1-12
      const inicio = new Date(anoNum, mesNum - 1, 1, 0, 0, 0);
      const fim = new Date(anoNum, mesNum, 0, 23, 59, 59);
      dataPedido[Op.gte] = inicio;
      dataPedido[Op.lte] = fim;
    } else {
      dataPedido[Op.gte] = new Date(anoNum, 0, 1, 0, 0, 0);
      dataPedido[Op.lte] = new Date(anoNum, 11, 31, 23, 59, 59);
    }
  }

  if (Object.getOwnPropertySymbols(dataPedido).length > 0) {
    where.data_pedido = dataPedido;
  }

  if (categoriaId) where.categoria_id = Number(categoriaId);
  if (produtoId) where.produto_id = Number(produtoId);
  if (clienteId) where.cliente_id = Number(clienteId);
  if (status) where.status = status;

  return where;
}

module.exports = { buildPedidoWhere };
