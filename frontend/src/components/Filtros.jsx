import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogoApi } from '../api/catalogo';
import styles from './Filtros.module.css';

const STATUS = ['', 'pendente', 'concluido', 'cancelado', 'reembolsado'];

const MESES = [
  ['', 'Todos'],
  ['1', 'Janeiro'], ['2', 'Fevereiro'], ['3', 'Março'], ['4', 'Abril'],
  ['5', 'Maio'], ['6', 'Junho'], ['7', 'Julho'], ['8', 'Agosto'],
  ['9', 'Setembro'], ['10', 'Outubro'], ['11', 'Novembro'], ['12', 'Dezembro'],
];

const VAZIO = {
  dataInicio: '',
  dataFim: '',
  ano: '',
  mes: '',
  categoriaId: '',
  produtoId: '',
  clienteId: '',
  status: '',
};

export default function Filtros({ onAplicar }) {
  const [form, setForm] = useState(VAZIO);

  const { data: categorias = [] } = useQuery({
    queryKey: ['categorias'],
    queryFn: catalogoApi.categorias,
  });
  const { data: produtos = [] } = useQuery({ queryKey: ['produtos'], queryFn: catalogoApi.produtos });
  const { data: clientes = [] } = useQuery({ queryKey: ['clientes'], queryFn: catalogoApi.clientes });

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  return (
    <div className={styles.filtros}>
      <div className={styles.campo}>
        <label>Data início</label>
        <input type="date" value={form.dataInicio} onChange={set('dataInicio')} />
      </div>
      <div className={styles.campo}>
        <label>Data fim</label>
        <input type="date" value={form.dataFim} onChange={set('dataFim')} />
      </div>
      <div className={styles.campo}>
        <label>Ano</label>
        <input type="number" placeholder="Ex: 2025" value={form.ano} onChange={set('ano')} />
      </div>
      <div className={styles.campo}>
        <label>Mês</label>
        <select value={form.mes} onChange={set('mes')}>
          {MESES.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>
      <div className={styles.campo}>
        <label>Categoria</label>
        <select value={form.categoriaId} onChange={set('categoriaId')}>
          <option value="">Todas</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </div>
      <div className={styles.campo}>
        <label>Produto</label>
        <select value={form.produtoId} onChange={set('produtoId')}>
          <option value="">Todos</option>
          {produtos.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </div>
      <div className={styles.campo}>
        <label>Cliente</label>
        <select value={form.clienteId} onChange={set('clienteId')}>
          <option value="">Todos</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </div>
      <div className={styles.campo}>
        <label>Status</label>
        <select value={form.status} onChange={set('status')}>
          {STATUS.map((s) => (
            <option key={s} value={s}>{s === '' ? 'Todos' : s}</option>
          ))}
        </select>
      </div>
      <div className={styles.acoes}>
        <button className={styles.botao} onClick={() => onAplicar(form)}>
          Aplicar
        </button>
        <button
          className={styles.limpar}
          onClick={() => {
            setForm(VAZIO);
            onAplicar(VAZIO);
          }}
        >
          Limpar
        </button>
      </div>
    </div>
  );
}
