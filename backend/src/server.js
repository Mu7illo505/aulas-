'use strict';

require('dotenv').config();
const createApp = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    await sequelize.authenticate();
    // Sincroniza os models. Em produção, prefira migrations.
    await sequelize.sync();
    console.log('Banco de dados conectado.');

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`API rodando em http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Falha ao iniciar a API:', err);
    process.exit(1);
  }
}

start();
