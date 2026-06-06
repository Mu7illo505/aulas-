import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { cancelamentosApi } from '../api/cancelamentos';
import { corIndicador } from '../utils/format';
import styles from './Alertas.module.css';

export default function Alertas({ filtros }) {
  const [limite, setLimite] = useState(8);

  const { data } = useQuery({
    queryKey: ['alertas', filtros, limite],
    queryFn: () => cancelamentosApi.alertas({ ...filtros, limite }),
  });

  const alertas = data?.alertas || [];

  return (
    <div className={styles.wrapper}>
      <div className={styles.topo}>
        <h3 style={{ margin: 0 }}>Alertas</h3>
        <label className={styles.limite}>
          Limite da taxa (%):
          <input
            type="number"
            min="0"
            value={limite}
            onChange={(e) => setLimite(Number(e.target.value))}
          />
        </label>
      </div>

      {alertas.length === 0 ? (
        <div className={styles.ok}>Nenhuma taxa acima do limite de {limite}%.</div>
      ) : (
        <ul className={styles.lista}>
          {alertas.map((a) => (
            <li key={a.tipo} style={{ borderLeftColor: corIndicador(a.nivel) }}>
              {a.mensagem}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
