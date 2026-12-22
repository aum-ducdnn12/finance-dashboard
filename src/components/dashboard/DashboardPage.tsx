import { useTickerStore, useSelectedCompanyStore, IBM_SYMBOL } from '@/store';
import { useQuotes } from '@/hooks/useQuotes';
import { useChartData } from '@/hooks/useChartData';
import { useTimeWindow } from '@/hooks/useTimeWindow';
import { TimeWindowTabs } from './TimeWindowTabs';
import { TickerGrid } from './TickerGrid';
import { CompetitorSelector } from './CompetitorSelector';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { PriceLineChart } from '@/components/charts/PriceLineChart';
import { ChangeBarChart } from '@/components/charts/ChangeBarChart';
import { SelectedCompanyPanel } from './SelectedCompanyPanel';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import styles from './DashboardPage.module.css';

/**
 * Top-level dashboard orchestrator.
 * Owns all data-fetching hooks and passes results down as props.
 * No child component below this level should fire its own network requests.
 */
export function DashboardPage() {
  const allSymbols = useTickerStore((s) => s.allSymbols());
  const { activeWindow } = useTimeWindow();

  const quoteResults = useQuotes(allSymbols);
  const chartResults = useChartData(allSymbols, activeWindow);

  const isAnyQuoteLoading = quoteResults.some((r) => r.isLoading);
  const chartSeries = chartResults
    .filter((r) => r.isSuccess && r.data != null)
    .map((r) => r.data!);

  const quoteData = quoteResults
    .filter((r) => r.isSuccess && r.data != null)
    .map((r) => r.data!);

  // Selected-company comparison: independent of the tracked symbols above.
  const { selectedSymbol, selectCompany, clearSelection } = useSelectedCompanyStore();
  const [selectedResult] = useChartData(selectedSymbol ? [selectedSymbol] : [], activeWindow);
  const ibmSeries = chartSeries.find((s) => s.symbol === IBM_SYMBOL);
  const comparisonSeries = [
    ...(selectedResult?.data ? [selectedResult.data] : []),
    ...(selectedSymbol !== IBM_SYMBOL && ibmSeries ? [ibmSeries] : []),
  ];

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <TimeWindowTabs />
        <CompetitorSelector />
      </div>

      {/* Snapshot quote cards */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Live Quotes</h2>
        <TickerGrid quotes={quoteData} isLoading={isAnyQuoteLoading} />
      </section>

      {/* Price trend chart */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Price Trend</h2>
        <ErrorBoundary>
          <ChartContainer
            isLoading={chartResults.some((r) => r.isLoading)}
            isError={chartResults.every((r) => r.isError)}
            errorMessage="Unable to load chart data. The proxy may be unavailable."
          >
            <PriceLineChart series={chartSeries} window={activeWindow} />
          </ChartContainer>
        </ErrorBoundary>
      </section>

      {/* Percentage change chart (quarter view only) */}
      {activeWindow === 'quarter' && quoteData.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Period % Change</h2>
          <ErrorBoundary>
            <ChartContainer
              isLoading={isAnyQuoteLoading}
              isError={quoteResults.every((r) => r.isError)}
              errorMessage="Unable to load change data."
            >
              <ChangeBarChart quotes={quoteData} />
            </ChartContainer>
          </ErrorBoundary>
        </section>
      )}

      {/* User-selected company vs IBM (% change) */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Selected Company vs IBM</h2>
        <SelectedCompanyPanel
          selectedSymbol={selectedSymbol}
          series={comparisonSeries}
          isLoading={selectedResult?.isLoading ?? false}
          error={selectedResult?.error ?? null}
          window={activeWindow}
          onSelect={selectCompany}
          onClear={clearSelection}
        />
      </section>
    </div>
  );
}
