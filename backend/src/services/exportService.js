'use strict';

const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

function formatBRL(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number(valor || 0)
  );
}

function formatData(data) {
  if (!data) return '-';
  const d = new Date(data);
  return d.toLocaleDateString('pt-BR');
}

const exportService = {
  /**
   * Gera um buffer .xlsx com o resumo e a listagem detalhada.
   */
  async gerarExcel(resumo, detalhes) {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Painel de Cancelamentos e Reembolsos';
    wb.created = new Date();

    const resumoSheet = wb.addWorksheet('Resumo');
    resumoSheet.columns = [
      { header: 'Indicador', key: 'indicador', width: 30 },
      { header: 'Valor', key: 'valor', width: 20 },
    ];
    resumoSheet.addRows([
      { indicador: 'Total de Pedidos', valor: resumo.totalPedidos },
      { indicador: 'Pedidos Cancelados', valor: resumo.pedidosCancelados },
      { indicador: 'Pedidos Reembolsados', valor: resumo.pedidosReembolsados },
      { indicador: 'Taxa de Cancelamento (%)', valor: resumo.taxaCancelamento },
      { indicador: 'Taxa de Reembolso (%)', valor: resumo.taxaReembolso },
      { indicador: 'Valor Reembolsado', valor: formatBRL(resumo.valorReembolsado) },
      { indicador: 'Faturamento Bruto', valor: formatBRL(resumo.faturamentoBruto) },
      { indicador: 'Perda Financeira', valor: formatBRL(resumo.perdaFinanceira) },
    ]);
    resumoSheet.getRow(1).font = { bold: true };

    const sheet = wb.addWorksheet('Detalhes');
    sheet.columns = [
      { header: 'Pedido', key: 'pedidoId', width: 10 },
      { header: 'Cliente', key: 'cliente', width: 25 },
      { header: 'Produto', key: 'produto', width: 25 },
      { header: 'Categoria', key: 'categoria', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Motivo', key: 'motivo', width: 30 },
      { header: 'Valor', key: 'valor', width: 15 },
      { header: 'Data', key: 'data', width: 15 },
    ];
    sheet.getRow(1).font = { bold: true };
    for (const item of detalhes.itens) {
      sheet.addRow({
        pedidoId: item.pedidoId,
        cliente: item.cliente,
        produto: item.produto,
        categoria: item.categoria,
        status: item.status,
        motivo: item.motivo,
        valor: formatBRL(item.valor),
        data: formatData(item.data),
      });
    }

    return wb.xlsx.writeBuffer();
  },

  /**
   * Gera um buffer PDF com o resumo e a listagem detalhada.
   */
  gerarPDF(resumo, detalhes) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(18).text('Relatório de Cancelamentos e Reembolsos', { align: 'center' });
      doc.moveDown();

      doc.fontSize(13).text('Resumo', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10);
      const linhasResumo = [
        ['Total de Pedidos', resumo.totalPedidos],
        ['Pedidos Cancelados', resumo.pedidosCancelados],
        ['Pedidos Reembolsados', resumo.pedidosReembolsados],
        ['Taxa de Cancelamento', `${resumo.taxaCancelamento}%`],
        ['Taxa de Reembolso', `${resumo.taxaReembolso}%`],
        ['Valor Reembolsado', formatBRL(resumo.valorReembolsado)],
        ['Faturamento Bruto', formatBRL(resumo.faturamentoBruto)],
        ['Perda Financeira', formatBRL(resumo.perdaFinanceira)],
      ];
      for (const [k, v] of linhasResumo) {
        doc.text(`${k}: ${v}`);
      }

      doc.moveDown();
      doc.fontSize(13).text('Detalhes', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(9);

      for (const item of detalhes.itens) {
        doc.text(
          `#${item.pedidoId} | ${item.cliente || '-'} | ${item.produto || '-'} | ` +
            `${item.status} | ${item.motivo || '-'} | ${formatBRL(item.valor)} | ${formatData(item.data)}`
        );
      }

      doc.end();
    });
  },
};

module.exports = exportService;
