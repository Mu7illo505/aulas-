import { api, limparParams } from './client';

export const cancelamentosApi = {
  resumo: (filtros) =>
    api.get('/cancelamentos-resumo', { params: limparParams(filtros) }).then((r) => r.data),

  evolucao: (filtros) =>
    api.get('/cancelamentos/evolucao', { params: limparParams(filtros) }).then((r) => r.data),

  motivos: (filtros) =>
    api.get('/cancelamentos/motivos', { params: limparParams(filtros) }).then((r) => r.data),

  detalhes: (filtros) =>
    api.get('/cancelamentos/detalhes', { params: limparParams(filtros) }).then((r) => r.data),

  rankingProdutos: (filtros) =>
    api
      .get('/cancelamentos/ranking-produtos', { params: limparParams(filtros) })
      .then((r) => r.data),

  rankingCategorias: (filtros) =>
    api
      .get('/reembolsos/ranking-categorias', { params: limparParams(filtros) })
      .then((r) => r.data),

  alertas: (filtros) =>
    api.get('/cancelamentos/alertas', { params: limparParams(filtros) }).then((r) => r.data),

  comparacao: (params) =>
    api.get('/cancelamentos/comparacao', { params: limparParams(params) }).then((r) => r.data),

  urlExportExcel: (filtros) => {
    const qs = new URLSearchParams(limparParams(filtros)).toString();
    return `${api.defaults.baseURL}/cancelamentos/export/excel?${qs}`;
  },

  urlExportPDF: (filtros) => {
    const qs = new URLSearchParams(limparParams(filtros)).toString();
    return `${api.defaults.baseURL}/cancelamentos/export/pdf?${qs}`;
  },
};
