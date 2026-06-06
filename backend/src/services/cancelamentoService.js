'use strict';

const repo = require('../repositories/cancelamentoRepository');
const { buildPedidoWhere } = require('../utils/filters');

function arred(n, casas = 2) {
  return Number(Number(n).toFixed(casas));
}

function classificarTaxa(taxa) {
  // Indicadores visuais: verde < 3%, amarelo 3-8%, vermelho > 8%
  if (taxa < 3) return 'verde';
  if (taxa <= 8) return 'amarelo';
  return 'vermelho';
}

const cancelamentoService = {
  classificarTaxa,

  async resumo(query) {
    const where = buildPedidoWhere(query);

    const [totalPedidos, pedidosCancelados, pedidosReembolsados, valorReembolsado, faturamentoBruto] =
      await Promise.all([
        repo.contarPedidos(where),
        repo.contarPorStatus(where, 'cancelado'),
        repo.contarPorStatus(where, 'reembolsado'),
        repo.somarReembolsos(where),
        repo.somarValor(where),
      ]);

    const taxaCancelamento = totalPedidos > 0 ? (pedidosCancelados / totalPedidos) * 100 : 0;
    const taxaReembolso = totalPedidos > 0 ? (pedidosReembolsados / totalPedidos) * 100 : 0;
    const perdaFinanceira = valorReembolsado;

    return {
      totalPedidos,
      pedidosCancelados,
      pedidosReembolsados,
      taxaCancelamento: arred(taxaCancelamento),
      taxaReembolso: arred(taxaReembolso),
      valorReembolsado: arred(valorReembolsado),
      faturamentoBruto: arred(faturamentoBruto),
      perdaFinanceira: arred(perdaFinanceira),
      indicadores: {
        cancelamento: classificarTaxa(taxaCancelamento),
        reembolso: classificarTaxa(taxaReembolso),
      },
    };
  },

  async evolucao(query) {
    const where = buildPedidoWhere(query);
    return repo.evolucaoMensal(where);
  },

  async motivos(query) {
    const where = buildPedidoWhere(query);
    return repo.motivosCancelamento(where);
  },

  async detalhes(query) {
    const where = buildPedidoWhere(query);
    return repo.detalhes(where, {
      page: query.page,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      sortDir: query.sortDir,
      search: query.search,
    });
  },

  async rankingProdutos(query) {
    const where = buildPedidoWhere(query);
    return repo.rankingProdutosCancelamento(where, Number(query.limit) || 10);
  },

  async rankingCategorias(query) {
    const where = buildPedidoWhere(query);
    return repo.rankingCategoriasReembolso(where, Number(query.limit) || 10);
  },

  /**
   * Comparação entre dois períodos (A e B).
   * Espera periodoA = {dataInicio, dataFim} e periodoB = {dataInicio, dataFim}
   * passados como query: aInicio, aFim, bInicio, bFim.
   */
  async comparacao(query) {
    const queryA = { ...query, dataInicio: query.aInicio, dataFim: query.aFim };
    const queryB = { ...query, dataInicio: query.bInicio, dataFim: query.bFim };

    const [resumoA, resumoB] = await Promise.all([this.resumo(queryA), this.resumo(queryB)]);

    const variacao = (a, b) => {
      if (a === 0) return b === 0 ? 0 : 100;
      return arred(((b - a) / a) * 100);
    };

    return {
      periodoA: { dataInicio: query.aInicio || null, dataFim: query.aFim || null, ...resumoA },
      periodoB: { dataInicio: query.bInicio || null, dataFim: query.bFim || null, ...resumoB },
      variacao: {
        taxaCancelamento: variacao(resumoA.taxaCancelamento, resumoB.taxaCancelamento),
        taxaReembolso: variacao(resumoA.taxaReembolso, resumoB.taxaReembolso),
        valorReembolsado: variacao(resumoA.valorReembolsado, resumoB.valorReembolsado),
        perdaFinanceira: variacao(resumoA.perdaFinanceira, resumoB.perdaFinanceira),
      },
    };
  },

  /**
   * Alertas quando a taxa ultrapassa um limite configurável.
   */
  async alertas(query) {
    const limite = Number(query.limite || process.env.ALERTA_LIMITE_TAXA || 8);
    const resumo = await this.resumo(query);

    const alertas = [];
    if (resumo.taxaCancelamento > limite) {
      alertas.push({
        tipo: 'cancelamento',
        mensagem: `Taxa de cancelamento (${resumo.taxaCancelamento}%) acima do limite de ${limite}%`,
        taxa: resumo.taxaCancelamento,
        limite,
        nivel: classificarTaxa(resumo.taxaCancelamento),
      });
    }
    if (resumo.taxaReembolso > limite) {
      alertas.push({
        tipo: 'reembolso',
        mensagem: `Taxa de reembolso (${resumo.taxaReembolso}%) acima do limite de ${limite}%`,
        taxa: resumo.taxaReembolso,
        limite,
        nivel: classificarTaxa(resumo.taxaReembolso),
      });
    }

    return { limite, totalAlertas: alertas.length, alertas };
  },
};

module.exports = cancelamentoService;
