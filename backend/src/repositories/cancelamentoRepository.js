'use strict';

const { Op, fn, col } = require('sequelize');
const { Pedido, Cancelamento, Reembolso, Cliente, Produto, Categoria } = require('../models');

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/**
 * Acesso a dados para indicadores de cancelamento e reembolso.
 * Recebe sempre um `where` já construído sobre o model Pedido.
 */
const cancelamentoRepository = {
  async contarPedidos(where) {
    return Pedido.count({ where });
  },

  async contarPorStatus(where, status) {
    return Pedido.count({ where: { ...where, status } });
  },

  async somarValor(where) {
    const total = await Pedido.sum('valor', { where });
    return Number(total || 0);
  },

  /**
   * Soma os valores reembolsados dos pedidos que atendem ao filtro.
   */
  async somarReembolsos(where) {
    const pedidos = await Pedido.findAll({
      where: { ...where, status: 'reembolsado' },
      attributes: ['id'],
      raw: true,
    });
    const ids = pedidos.map((p) => p.id);
    if (ids.length === 0) return 0;
    const total = await Reembolso.sum('valor_reembolso', {
      where: { pedido_id: { [Op.in]: ids } },
    });
    return Number(total || 0);
  },

  /**
   * Evolução mensal de cancelamentos e reembolsos (agregação em memória
   * para manter compatibilidade entre MySQL e SQLite).
   */
  async evolucaoMensal(where) {
    const pedidos = await Pedido.findAll({
      where: { ...where, status: { [Op.in]: ['cancelado', 'reembolsado'] } },
      attributes: ['status', 'data_pedido'],
      raw: true,
    });

    const acc = {};
    for (const p of pedidos) {
      const d = new Date(p.data_pedido);
      const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[chave]) {
        acc[chave] = {
          chave,
          mes: MESES[d.getMonth()],
          ano: d.getFullYear(),
          cancelamentos: 0,
          reembolsos: 0,
        };
      }
      if (p.status === 'cancelado') acc[chave].cancelamentos += 1;
      if (p.status === 'reembolsado') acc[chave].reembolsos += 1;
    }

    return Object.values(acc)
      .sort((a, b) => a.chave.localeCompare(b.chave))
      .map(({ mes, ano, cancelamentos, reembolsos }) => ({ mes, ano, cancelamentos, reembolsos }));
  },

  /**
   * Motivos de cancelamento agrupados por quantidade.
   */
  async motivosCancelamento(where) {
    const pedidos = await Pedido.findAll({
      where: { ...where, status: 'cancelado' },
      attributes: ['id'],
      raw: true,
    });
    const ids = pedidos.map((p) => p.id);
    if (ids.length === 0) return [];

    const rows = await Cancelamento.findAll({
      where: { pedido_id: { [Op.in]: ids } },
      attributes: ['motivo', [fn('COUNT', col('id')), 'quantidade']],
      group: ['motivo'],
      raw: true,
    });

    return rows
      .map((r) => ({
        motivo: r.motivo || 'Não informado',
        quantidade: Number(r.quantidade),
      }))
      .sort((a, b) => b.quantidade - a.quantidade);
  },

  /**
   * Listagem detalhada (tabela) com paginação, ordenação e busca textual.
   */
  async detalhes(where, { page = 1, pageSize = 10, sortBy = 'data', sortDir = 'desc', search = '' }) {
    const include = [
      { model: Cliente, as: 'cliente', attributes: ['id', 'nome'] },
      { model: Produto, as: 'produto', attributes: ['id', 'nome'] },
      { model: Categoria, as: 'categoria', attributes: ['id', 'nome'] },
      { model: Cancelamento, as: 'cancelamento', attributes: ['motivo', 'data_cancelamento'] },
      { model: Reembolso, as: 'reembolso', attributes: ['motivo', 'data_reembolso', 'valor_reembolso'] },
    ];

    const baseWhere = { ...where, status: { [Op.in]: ['cancelado', 'reembolsado'] } };

    const pedidos = await Pedido.findAll({ where: baseWhere, include });

    let linhas = pedidos.map((p) => {
      const cancel = p.cancelamento;
      const reemb = p.reembolso;
      const motivo = cancel?.motivo || reemb?.motivo || null;
      const data = cancel?.data_cancelamento || reemb?.data_reembolso || p.data_pedido;
      return {
        pedidoId: p.id,
        cliente: p.cliente ? p.cliente.nome : null,
        produto: p.produto ? p.produto.nome : null,
        categoria: p.categoria ? p.categoria.nome : null,
        status: p.status,
        motivo,
        valor: Number(p.valor),
        valorReembolso: reemb ? Number(reemb.valor_reembolso) : null,
        data,
      };
    });

    // Busca textual
    if (search) {
      const termo = String(search).toLowerCase();
      linhas = linhas.filter((l) =>
        [l.cliente, l.produto, l.categoria, l.motivo, l.status, String(l.pedidoId)]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(termo))
      );
    }

    // Ordenação
    const dir = sortDir === 'asc' ? 1 : -1;
    const campo = {
      pedido: 'pedidoId',
      cliente: 'cliente',
      produto: 'produto',
      motivo: 'motivo',
      valor: 'valor',
      data: 'data',
      status: 'status',
    }[sortBy] || 'data';

    linhas.sort((a, b) => {
      const va = a[campo];
      const vb = b[campo];
      if (va == null) return 1;
      if (vb == null) return -1;
      if (campo === 'valor') return (va - vb) * dir;
      if (campo === 'data') return (new Date(va) - new Date(vb)) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });

    const total = linhas.length;
    const p = Math.max(1, Number(page));
    const ps = Math.max(1, Number(pageSize));
    const inicio = (p - 1) * ps;
    const itens = linhas.slice(inicio, inicio + ps);

    return {
      itens,
      total,
      page: p,
      pageSize: ps,
      totalPaginas: Math.ceil(total / ps) || 1,
    };
  },

  /**
   * Ranking de produtos com mais cancelamentos.
   */
  async rankingProdutosCancelamento(where, limit = 10) {
    const pedidos = await Pedido.findAll({
      where: { ...where, status: 'cancelado' },
      include: [{ model: Produto, as: 'produto', attributes: ['id', 'nome'] }],
    });

    const acc = {};
    for (const p of pedidos) {
      const nome = p.produto ? p.produto.nome : 'Sem produto';
      acc[nome] = acc[nome] || { produto: nome, quantidade: 0 };
      acc[nome].quantidade += 1;
    }
    return Object.values(acc)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, limit);
  },

  /**
   * Ranking de categorias com mais reembolsos.
   */
  async rankingCategoriasReembolso(where, limit = 10) {
    const pedidos = await Pedido.findAll({
      where: { ...where, status: 'reembolsado' },
      include: [
        { model: Categoria, as: 'categoria', attributes: ['id', 'nome'] },
        { model: Reembolso, as: 'reembolso', attributes: ['valor_reembolso'] },
      ],
    });

    const acc = {};
    for (const p of pedidos) {
      const nome = p.categoria ? p.categoria.nome : 'Sem categoria';
      acc[nome] = acc[nome] || { categoria: nome, quantidade: 0, valor: 0 };
      acc[nome].quantidade += 1;
      acc[nome].valor += p.reembolso ? Number(p.reembolso.valor_reembolso) : 0;
    }
    return Object.values(acc)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, limit)
      .map((r) => ({ ...r, valor: Number(r.valor.toFixed(2)) }));
  },
};

module.exports = cancelamentoRepository;
