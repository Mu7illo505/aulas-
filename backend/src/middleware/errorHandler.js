'use strict';

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const body = {
    erro: err.message || 'Erro interno do servidor',
  };
  if (err.detalhes) body.detalhes = err.detalhes;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json(body);
}

function notFound(_req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

module.exports = { errorHandler, notFound };
