'use strict';

require('dotenv').config();
const {
  sequelize,
  Categoria,
  Cliente,
  Produto,
  Pedido,
  Cancelamento,
  Reembolso,
} = require('./models');

const CATEGORIAS = ['Eletrônicos', 'Moda', 'Casa & Decoração', 'Esporte', 'Beleza'];

const MOTIVOS_CANCELAMENTO = [
  'Produto indisponível',
  'Entrega atrasada',
  'Desistência do cliente',
  'Erro no pedido',
  'Pagamento recusado',
];

const MOTIVOS_REEMBOLSO = [
  'Produto com defeito',
  'Arrependimento de compra',
  'Produto errado',
  'Entrega não realizada',
];

function aleatorio(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function inteiro(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function dataAleatoriaUltimos12Meses() {
  const agora = new Date();
  const mesesAtras = inteiro(0, 11);
  const d = new Date(agora.getFullYear(), agora.getMonth() - mesesAtras, inteiro(1, 28), inteiro(0, 23), inteiro(0, 59));
  return d;
}

async function seed() {
  await sequelize.sync({ force: true });

  // Categorias
  const categorias = await Categoria.bulkCreate(CATEGORIAS.map((nome) => ({ nome })));

  // Clientes
  const clientesData = [];
  for (let i = 1; i <= 60; i++) {
    clientesData.push({ nome: `Cliente ${i}`, email: `cliente${i}@email.com` });
  }
  const clientes = await Cliente.bulkCreate(clientesData);

  // Produtos
  const produtosData = [];
  for (let i = 1; i <= 40; i++) {
    const cat = aleatorio(categorias);
    produtosData.push({
      nome: `Produto ${i}`,
      preco: inteiro(50, 2000) + 0.99,
      categoria_id: cat.id,
    });
  }
  const produtos = await Produto.bulkCreate(produtosData);

  // Pedidos
  const TOTAL = 1500;
  const N_CANCELADOS = 120;
  const N_REEMBOLSADOS = 85;

  const pedidosData = [];
  for (let i = 0; i < TOTAL; i++) {
    const produto = aleatorio(produtos);
    const cliente = aleatorio(clientes);
    pedidosData.push({
      cliente_id: cliente.id,
      produto_id: produto.id,
      categoria_id: produto.categoria_id,
      valor: Number(produto.preco),
      status: 'concluido',
      data_pedido: dataAleatoriaUltimos12Meses(),
    });
  }

  // Marca os primeiros N como cancelados / reembolsados
  for (let i = 0; i < N_CANCELADOS; i++) {
    pedidosData[i].status = 'cancelado';
  }
  for (let i = N_CANCELADOS; i < N_CANCELADOS + N_REEMBOLSADOS; i++) {
    pedidosData[i].status = 'reembolsado';
  }

  const pedidos = await Pedido.bulkCreate(pedidosData, { returning: true });

  // Cancelamentos e Reembolsos
  const cancelamentos = [];
  const reembolsos = [];
  for (const p of pedidos) {
    if (p.status === 'cancelado') {
      cancelamentos.push({
        pedido_id: p.id,
        motivo: aleatorio(MOTIVOS_CANCELAMENTO),
        data_cancelamento: p.data_pedido,
        valor_pedido: p.valor,
      });
    } else if (p.status === 'reembolsado') {
      reembolsos.push({
        pedido_id: p.id,
        motivo: aleatorio(MOTIVOS_REEMBOLSO),
        data_reembolso: p.data_pedido,
        valor_reembolso: p.valor,
      });
    }
  }

  await Cancelamento.bulkCreate(cancelamentos);
  await Reembolso.bulkCreate(reembolsos);

  console.log('Seed concluído:');
  console.log(`  ${categorias.length} categorias`);
  console.log(`  ${clientes.length} clientes`);
  console.log(`  ${produtos.length} produtos`);
  console.log(`  ${pedidos.length} pedidos`);
  console.log(`  ${cancelamentos.length} cancelamentos`);
  console.log(`  ${reembolsos.length} reembolsos`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
