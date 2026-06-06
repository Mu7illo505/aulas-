import styles from './Card.module.css';

export default function Card({ titulo, valor, legenda, cor }) {
  return (
    <div className={styles.card} style={cor ? { borderLeftColor: cor } : undefined}>
      <span className={styles.titulo}>{titulo}</span>
      <span className={styles.valor} style={cor ? { color: cor } : undefined}>
        {valor}
      </span>
      {legenda && <span className={styles.legenda}>{legenda}</span>}
    </div>
  );
}
