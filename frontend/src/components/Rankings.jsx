import { useQuery } from '@tanstack/react-query';
import { cancelamentosApi } from '../api/cancelamentos';
import { formatBRL } from '../utils/format';
import styles from './Rankings.module.css';

export default function Rankings({ filtros }) {
  const { data: produtos = [] } = useQuery({
    queryKey: ['ranking-produtos', filtros],
    queryFn: () => cancelamentosApi.rankingProdutos({ ...filtros, limit: 5 }),
  });
  const { data: categorias = [] } = useQuery({
    queryKey: ['ranking-categorias', filtros],
    queryFn: () => cancelamentosApi.rankingCategorias({ ...filtros, limit: 5 }),
  });

  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <h3>Produtos com mais cancelamentos</h3>
        <ol className={styles.lista}>
          {produtos.map((p) => (
            <li key={p.produto}>
              <span>{p.produto}</span>
              <strong>{p.quantidade}</strong>
            </li>
          ))}
          {produtos.length === 0 && <span className={styles.vazio}>Sem dados</span>}
        </ol>
      </div>

      <div className={styles.card}>
        <h3>Categorias com mais reembolsos</h3>
        <ol className={styles.lista}>
          {categorias.map((c) => (
            <li key={c.categoria}>
              <span>{c.categoria}</span>
              <strong>
                {c.quantidade} <em>({formatBRL(c.valor)})</em>
              </strong>
            </li>
          ))}
          {categorias.length === 0 && <span className={styles.vazio}>Sem dados</span>}
        </ol>
      </div>
    </div>
  );
}
