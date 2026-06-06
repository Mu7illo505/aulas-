import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { cancelamentosApi } from '../api/cancelamentos';
import { formatBRL, formatData } from '../utils/format';
import styles from './DetalhesTable.module.css';

const COLUNAS = [
  ['pedido', 'Pedido'],
  ['cliente', 'Cliente'],
  ['produto', 'Produto'],
  ['motivo', 'Motivo'],
  ['status', 'Status'],
  ['valor', 'Valor'],
  ['data', 'Data'],
];

export default function DetalhesTable({ filtros }) {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('data');
  const [sortDir, setSortDir] = useState('desc');
  const [search, setSearch] = useState('');
  const pageSize = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['detalhes', filtros, page, sortBy, sortDir, search],
    queryFn: () =>
      cancelamentosApi.detalhes({ ...filtros, page, pageSize, sortBy, sortDir, search }),
    placeholderData: keepPreviousData,
  });

  const ordenar = (campo) => {
    if (sortBy === campo) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(campo);
      setSortDir('asc');
    }
    setPage(1);
  };

  const itens = data?.itens || [];

  return (
    <div className={styles.wrapper}>
      <div className={styles.topo}>
        <h3 style={{ margin: 0 }}>Detalhamento</h3>
        <input
          className={styles.busca}
          placeholder="Buscar por cliente, produto, motivo..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <table>
        <thead>
          <tr>
            {COLUNAS.map(([campo, label]) => (
              <th key={campo} onClick={() => ordenar(campo)}>
                {label}
                {sortBy === campo ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {itens.map((l) => (
            <tr key={l.pedidoId}>
              <td>#{l.pedidoId}</td>
              <td>{l.cliente || '-'}</td>
              <td>{l.produto || '-'}</td>
              <td>{l.motivo || '-'}</td>
              <td>
                <span className={`${styles.badge} ${styles[l.status] || ''}`}>{l.status}</span>
              </td>
              <td>{formatBRL(l.valor)}</td>
              <td>{formatData(l.data)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {!isLoading && itens.length === 0 && (
        <div className={styles.vazio}>Nenhum registro encontrado.</div>
      )}

      <div className={styles.paginacao}>
        <span>
          {data?.total || 0} registro(s) — página {data?.page || 1} de {data?.totalPaginas || 1}
        </span>
        <div>
          <button disabled={(data?.page || 1) <= 1} onClick={() => setPage((p) => p - 1)}>
            Anterior
          </button>{' '}
          <button
            disabled={(data?.page || 1) >= (data?.totalPaginas || 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
