import { api } from './client';

export const catalogoApi = {
  categorias: () => api.get('/catalogo/categorias').then((r) => r.data),
  produtos: () => api.get('/catalogo/produtos').then((r) => r.data),
  clientes: () => api.get('/catalogo/clientes').then((r) => r.data),
};
