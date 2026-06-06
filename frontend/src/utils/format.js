export function formatBRL(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number(valor || 0)
  );
}

export function formatPercent(valor) {
  return `${Number(valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%`;
}

export function formatData(data) {
  if (!data) return '-';
  return new Date(data).toLocaleDateString('pt-BR');
}

/** Mapeia o indicador (verde/amarelo/vermelho) para uma cor CSS. */
export function corIndicador(indicador) {
  return {
    verde: 'var(--verde)',
    amarelo: 'var(--amarelo)',
    vermelho: 'var(--vermelho)',
  }[indicador] || 'var(--text-muted)';
}
