'use strict';

const request = require('supertest');
const createApp = require('../src/app');
const {
  sequelize,
  Categoria,
  Cliente,
  Produto,
  Pedido,
  Cancelamento,
  Reembolso,
} = require('../src/models');

let app;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  app = createApp();

  const cat1 = await Categoria.create({ nome: 'Eletrônicos' });
  const cat2 = await Categoria.create({ nome: 'Moda' });
  const cliente = await Cliente.create({ nome: 'João', email: 'joao@email.com' });
  const prod1 = await Produto.create({ nome: 'Notebook', preco: 1000, categoria_id: cat1.id });
  const prod2 = await Produto.create({ nome: 'Camiseta', preco: 100, categoria_id: cat2.id });

  // 10 pedidos: 8 concluídos, 1 cancelado, 1 reembolsado
  const base = { cliente_id: cliente.id, produto_id: prod1.id, categoria_id: cat1.id };
  const data = new Date('2024-01-15T10:00:00');

  for (let i = 0; i < 8; i++) {
    await Pedido.create({ ...base, valor: 1000, status: 'concluido', data_pedido: data });
  }

  const cancelado = await Pedido.create({
    ...base,
    produto_id: prod1.id,
    valor: 1000,
    status: 'cancelado',
    data_pedido: data,
  });
  await Cancelamento.create({
    pedido_id: cancelado.id,
    motivo: 'Produto indisponível',
    data_cancelamento: data,
    valor_pedido: 1000,
  });

  const reembolsado = await Pedido.create({
    cliente_id: cliente.id,
    produto_id: prod2.id,
    categoria_id: cat2.id,
    valor: 100,
    status: 'reembolsado',
    data_pedido: data,
  });
  await Reembolso.create({
    pedido_id: reembolsado.id,
    motivo: 'Produto com defeito',
    data_reembolso: data,
    valor_reembolso: 100,
  });
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /api/cancelamentos-resumo', () => {
  it('calcula taxas e perdas corretamente', async () => {
    const res = await request(app).get('/api/cancelamentos-resumo');
    expect(res.status).toBe(200);
    expect(res.body.totalPedidos).toBe(10);
    expect(res.body.pedidosCancelados).toBe(1);
    expect(res.body.pedidosReembolsados).toBe(1);
    expect(res.body.taxaCancelamento).toBe(10);
    expect(res.body.taxaReembolso).toBe(10);
    expect(res.body.valorReembolsado).toBe(100);
    expect(res.body.perdaFinanceira).toBe(100);
    expect(res.body.indicadores.cancelamento).toBe('vermelho');
  });

  it('classifica indicador verde quando não há cancelamentos no período', async () => {
    // Período futuro sem pedidos => taxa 0% => indicador verde
    const res = await request(app).get(
      '/api/cancelamentos-resumo?dataInicio=2100-01-01&dataFim=2100-12-31'
    );
    expect(res.status).toBe(200);
    expect(res.body.totalPedidos).toBe(0);
    expect(res.body.taxaCancelamento).toBe(0);
    expect(res.body.indicadores.cancelamento).toBe('verde');
  });
});

describe('GET /api/cancelamentos/evolucao', () => {
  it('retorna evolução mensal', async () => {
    const res = await request(app).get('/api/cancelamentos/evolucao');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const jan = res.body.find((r) => r.mes === 'Jan');
    expect(jan).toBeDefined();
    expect(jan.cancelamentos).toBe(1);
    expect(jan.reembolsos).toBe(1);
  });
});

describe('GET /api/cancelamentos/motivos', () => {
  it('retorna motivos agrupados', async () => {
    const res = await request(app).get('/api/cancelamentos/motivos');
    expect(res.status).toBe(200);
    expect(res.body[0]).toEqual({ motivo: 'Produto indisponível', quantidade: 1 });
  });
});

describe('GET /api/cancelamentos/detalhes', () => {
  it('retorna linhas paginadas com cancelados e reembolsados', async () => {
    const res = await request(app).get('/api/cancelamentos/detalhes?page=1&pageSize=10');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.itens.length).toBe(2);
  });

  it('aplica busca textual', async () => {
    const res = await request(app).get('/api/cancelamentos/detalhes?search=Camiseta');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.itens[0].produto).toBe('Camiseta');
  });
});

describe('GET /api/cancelamentos/ranking-produtos', () => {
  it('retorna ranking de produtos cancelados', async () => {
    const res = await request(app).get('/api/cancelamentos/ranking-produtos');
    expect(res.status).toBe(200);
    expect(res.body[0].produto).toBe('Notebook');
    expect(res.body[0].quantidade).toBe(1);
  });
});

describe('GET /api/reembolsos/ranking-categorias', () => {
  it('retorna ranking de categorias reembolsadas', async () => {
    const res = await request(app).get('/api/reembolsos/ranking-categorias');
    expect(res.status).toBe(200);
    expect(res.body[0].categoria).toBe('Moda');
    expect(res.body[0].valor).toBe(100);
  });
});

describe('GET /api/cancelamentos/alertas', () => {
  it('dispara alerta quando taxa acima do limite', async () => {
    const res = await request(app).get('/api/cancelamentos/alertas?limite=5');
    expect(res.status).toBe(200);
    expect(res.body.totalAlertas).toBe(2);
  });

  it('não dispara alerta quando limite alto', async () => {
    const res = await request(app).get('/api/cancelamentos/alertas?limite=50');
    expect(res.status).toBe(200);
    expect(res.body.totalAlertas).toBe(0);
  });
});

describe('GET /api/cancelamentos/comparacao', () => {
  it('compara dois períodos', async () => {
    const res = await request(app).get(
      '/api/cancelamentos/comparacao?aInicio=2024-01-01&aFim=2024-01-31&bInicio=2024-02-01&bFim=2024-02-28'
    );
    expect(res.status).toBe(200);
    expect(res.body.periodoA.totalPedidos).toBe(10);
    expect(res.body.periodoB.totalPedidos).toBe(0);
  });
});

describe('validação de filtros', () => {
  it('rejeita data inválida', async () => {
    const res = await request(app).get('/api/cancelamentos-resumo?dataInicio=15-01-2024');
    expect(res.status).toBe(400);
  });

  it('rejeita status inválido', async () => {
    const res = await request(app).get('/api/cancelamentos-resumo?status=foobar');
    expect(res.status).toBe(400);
  });
});

describe('exportações', () => {
  it('exporta Excel', async () => {
    const res = await request(app).get('/api/cancelamentos/export/excel');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('spreadsheetml');
  });

  it('exporta PDF', async () => {
    const res = await request(app).get('/api/cancelamentos/export/pdf');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('pdf');
  });
});
