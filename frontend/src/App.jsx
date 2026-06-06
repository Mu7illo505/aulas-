import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { cancelamentosApi } from './api/cancelamentos';
import { formatBRL, formatPercent, corIndicador } from './utils/format';
import Card from './components/Card';
import Filtros from './components/Filtros';
import EvolucaoChart from './components/EvolucaoChart';
import MotivosChart from './components/MotivosChart';
import DetalhesTable from './components/DetalhesTable';
import Rankings from './components/Rankings';
import Alertas from './components/Alertas';
import styles from './App.module.css';

export default function App() {
  const [filtros, setFiltros] = useState({});

  const resumoQ = useQuery({
    queryKey: ['resumo', filtros],
    queryFn: () => cancelamentosApi.resumo(filtros),
  });
  const evolucaoQ = useQuery({
    queryKey: ['evolucao', filtros],
    queryFn: () => cancelamentosApi.evolucao(filtros),
  });
  const motivosQ = useQuery({
    queryKey: ['motivos', filtros],
    queryFn: () => cancelamentosApi.motivos(filtros),
  });

  const resumo = resumoQ.data;
  const ind = resumo?.indicadores || {};

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1>Cancelamentos & Reembolsos</h1>
          <p>Monitoramento de perdas financeiras e problemas operacionais</p>
        </div>
        <div className={styles.exportar}>
          <a href={cancelamentosApi.urlExportExcel(filtros)}>Exportar Excel</a>
          <a href={cancelamentosApi.urlExportPDF(filtros)}>Exportar PDF</a>
        </div>
      </header>

      <Filtros onAplicar={setFiltros} />

      {resumoQ.isError && (
        <div className={styles.estado}>Erro ao carregar os dados. A API está rodando?</div>
      )}

      <section className={styles.cards}>
        <Card
          titulo="Taxa de Cancelamento"
          valor={resumo ? formatPercent(resumo.taxaCancelamento) : '—'}
          legenda={resumo ? `${resumo.pedidosCancelados} de ${resumo.totalPedidos} pedidos` : ''}
          cor={corIndicador(ind.cancelamento)}
        />
        <Card
          titulo="Taxa de Reembolso"
          valor={resumo ? formatPercent(resumo.taxaReembolso) : '—'}
          legenda={resumo ? `${resumo.pedidosReembolsados} de ${resumo.totalPedidos} pedidos` : ''}
          cor={corIndicador(ind.reembolso)}
        />
        <Card
          titulo="Valor Reembolsado"
          valor={resumo ? formatBRL(resumo.valorReembolsado) : '—'}
          legenda="Total devolvido aos clientes"
          cor="var(--amarelo)"
        />
        <Card
          titulo="Perda Financeira"
          valor={resumo ? formatBRL(resumo.perdaFinanceira) : '—'}
          legenda="Valor total reembolsado"
          cor="var(--vermelho)"
        />
      </section>

      <section className={styles.graficos}>
        <div className={styles.painel}>
          <h3>Evolução mensal</h3>
          <EvolucaoChart dados={evolucaoQ.data || []} />
        </div>
        <div className={styles.painel}>
          <h3>Motivos de cancelamento</h3>
          <MotivosChart dados={motivosQ.data || []} />
        </div>
      </section>

      <Alertas filtros={filtros} />

      <Rankings filtros={filtros} />

      <DetalhesTable filtros={filtros} />
    </div>
  );
}
