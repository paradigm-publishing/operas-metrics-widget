import { DataTableDisclosure, GraphEmptyMessage } from '@/components/common';
import { graphDefaults, useConfig } from '@/config';
import { useIntl } from '@/i18n';
import type {
  ChartConfiguration,
  ChartDatasetConfig,
  ChartTooltipContext,
  Dataset,
  LineGraph as ILineGraph
} from '@/types';
import { formatNumber, getWidgetStyle } from '@/utils';
import type { Chart } from 'chart.js';
import { mix, transparentize } from 'polished';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './line-graph.module.scss';
import { LineGraphLegend } from './line-graph-legend';
import { LineGraphTable } from './line-graph-table';
import { getSeriesStyles, textureMediaQuery, tooltipConfig } from './utils';

export interface LineGraphProps {
  id: string;
  labels: string[];
  datasets: Dataset[];
  graph: ILineGraph;
}

/** Upper bound when reading `--color-line-graph-x` variables. */
const MAX_LINE_GRAPH_COLORS = 24;

/** The fill for the `gradient` background: the colour fading to nothing. */
const createGradient = (ctx: CanvasRenderingContext2D, color: string) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, transparentize(0.6, color));
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  return gradient;
};

export const LineGraph = (props: LineGraphProps) => {
  const { id, labels, datasets, graph } = props;
  const { config } = useConfig();
  const { t } = useIntl();
  const totalLabel = t('graphs.line_graph.total_label');
  const keyboardHint = t('graphs.line_graph.keyboard_hint');
  const height = graph.options?.height || graphDefaults.line.height;

  // All the IDs we need to reference the graph
  const canvasId = `${id}-line-graph`;
  const tooltipId = `${id}-line-graph-tooltip`;

  // Read the `--color-line-graph-x` variables from the widget CSS, skipping
  // any that are missing or invalid. When there are more series than
  // colours, the colours are reused.
  const colors = useMemo(() => {
    const found: string[] = [];
    for (let index = 1; index <= MAX_LINE_GRAPH_COLORS; index++) {
      const color = getWidgetStyle(`color-line-graph-${index}`, config);
      if (color) {
        found.push(color);
      }
    }
    return found;
  }, [config]);

  // The colour behind the graph, used for the gap between stacked bands
  const surface = getWidgetStyle('color-surface', config) || '#ffffff';

  // Redraw with or without textured fills when the viewer's contrast
  // setting changes
  const [textured, setTextured] = useState(() => textureMediaQuery().matches);
  useEffect(() => {
    const query = textureMediaQuery();
    const onChange = () => setTextured(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const background = graph.config?.background ?? 'fill';

  // The colour and fill of each series, shared by the chart, the legend
  // and the tooltip. Only solid fills are textured.
  const seriesStyles = useMemo(() => {
    return getSeriesStyles(
      datasets.length,
      colors,
      textured && background === 'fill'
    );
  }, [background, colors, datasets.length, textured]);

  // Legend state: the series being emphasised, and the series hidden.
  // Refs mirror the state so a freshly created chart can pick it up.
  const chartRef = useRef<Chart | null>(null);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const highlightedRef = useRef(highlighted);
  const hiddenRef = useRef(hidden);
  highlightedRef.current = highlighted;
  hiddenRef.current = hidden;

  // Fade every series except the emphasised one, and apply visibility
  const applyLegendState = useCallback(
    (chart: Chart) => {
      const focus = highlightedRef.current;
      chart.data.datasets.forEach((dataset, index) => {
        const style = seriesStyles[index];
        const faded = focus !== null && focus !== index;
        const color = faded ? mix(0.2, style.color, surface) : style.color;
        if (background === 'fill') {
          dataset.backgroundColor = faded ? color : style.fill;
        } else {
          dataset.borderColor = color;
          if (background === 'gradient') {
            dataset.backgroundColor = createGradient(chart.ctx, color);
          }
        }
        chart.setDatasetVisibility(index, !hiddenRef.current.has(index));
      });
      chart.update('none');
    },
    [background, seriesStyles, surface]
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-apply when the legend state changes; the values are read through refs
  useEffect(() => {
    if (chartRef.current) {
      applyLegendState(chartRef.current);
    }
  }, [applyLegendState, highlighted, hidden]);

  const toggleSeries = useCallback((index: number) => {
    setHidden(current => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (datasets.length === 0) {
      return;
    }

    // Get the canvas element
    const canvas = document.querySelector(`#${canvasId}`);
    if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
      return;
    }

    // Get the canvas context
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    // Destroy any existing chart tied to this canvas before recreating
    const ChartLib = (
      globalThis as typeof globalThis & {
        Chart?: typeof import('chart.js').Chart;
      }
    ).Chart;
    if (ChartLib?.getChart) {
      ChartLib.getChart(canvas)?.destroy?.();
    }

    // Get the various config options
    const { border_width } = graph.config || {};

    // Whether the tooltip is currently driven by the keyboard rather than
    // the pointer; read by the tooltip renderer to show the key hint.
    const interaction = { keyboard: false };

    // Create the chart
    const chartDatasets: ChartDatasetConfig[] = datasets.map(
      (dataset, index) => {
        const { color, fill: seriesFill } = seriesStyles[index];

        // Determine the background
        let fill: 'origin' | 'start' | 'end' | boolean = false;
        let backgroundColor: string | CanvasGradient | CanvasPattern =
          'transparent';
        if (background === 'fill') {
          fill = 'origin';
          backgroundColor = seriesFill;
        } else if (background === 'gradient') {
          fill = 'origin';
          backgroundColor = createGradient(ctx, color);
        }

        return {
          ...dataset,
          pointRadius: 0,
          pointHitRadius: 0,
          // Filled bands are separated by a line in the surface colour,
          // which reads as a gap between them rather than an outline.
          borderWidth: border_width ?? (background === 'fill' ? 2 : 1),
          borderColor: background === 'fill' ? surface : color,
          backgroundColor,
          fill
        } satisfies ChartDatasetConfig;
      }
    );

    const chartConfig: ChartConfiguration = {
      type: 'line',
      data: {
        // Labels for the x-axis
        labels: labels,

        // Data for the graph
        datasets: chartDatasets
      },

      // Customise the legend
      options: {
        animation: false,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { maxTicksLimit: 10 }
          },
          y: {
            stacked: true,
            beginAtZero: graph.config?.begin_at_zero,
            ticks: {
              callback: (value: number) =>
                formatNumber(value, config.settings.locale),
              precision: 0
            }
          }
        },
        cubicInterpolationMode: 'monotone',
        borderWidth: 1,
        plugins: {
          // The legend is rendered in HTML instead (see LineGraphLegend)
          legend: {
            display: false
          },

          // Custom tooltip — mode 'index' captures every dataset at the
          // hovered x-position so we can show "Series A: 2,212 / Series B:
          // 172 / Total: 2,384" rather than just one series at a time.
          tooltip: {
            enabled: false,
            mode: 'index',
            intersect: false,
            external: (context: ChartTooltipContext) =>
              tooltipConfig(
                context,
                {
                  tooltipId,
                  totalLabel,
                  keyboardHint: interaction.keyboard ? keyboardHint : null,
                  swatches: seriesStyles.map(style => style.swatch)
                },
                config,
                graph
              )
          }
        }
      }
    };

    const chart = new globalThis.Chart(ctx, chartConfig) as unknown as Chart;
    chartRef.current = chart;
    applyLegendState(chart);

    // chart.js's `external` tooltip callback only fires when the tooltip's
    // data points change — with mode:'index', that's per x-bucket, so
    // pure vertical cursor movement within the same x doesn't re-render
    // the tooltip. Hook canvas mousemove ourselves so the active-row
    // highlight tracks vertical motion in real time.
    const isStacked = !!graph.config?.stacked;
    const activeClass = styles['line-graph-tooltip-row-active'];
    const handleMouseMove = (e: MouseEvent) => {
      interaction.keyboard = false;
      keyboardIndex = null;
      if (!isStacked) {
        return;
      }
      const tip = document.getElementById(tooltipId);
      if (!tip || tip.style.opacity === '0') {
        return;
      }
      const c = ChartLib?.getChart?.(canvas);
      const yScale = c?.scales?.y;
      const dps = c?.tooltip?.dataPoints;
      if (!c || !yScale || !dps || dps.length === 0) {
        return;
      }
      const valueAtCursor = yScale.getValueForPixel(e.offsetY);
      if (typeof valueAtCursor !== 'number') {
        return;
      }
      let cumulative = 0;
      let activeIndex = -1;
      for (const dp of dps) {
        const v = (dp.raw as number) || 0;
        if (valueAtCursor >= cumulative && valueAtCursor <= cumulative + v) {
          activeIndex = dp.datasetIndex;
          break;
        }
        cumulative += v;
      }
      for (const row of tip.querySelectorAll<HTMLElement>(
        '[data-dataset-index]'
      )) {
        const idx = Number(row.dataset.datasetIndex);
        row.classList.toggle(activeClass, idx === activeIndex);
      }
    };

    // Keyboard support: the canvas is a single tab stop, and the arrow,
    // Home and End keys move the tooltip between dates, showing the same
    // information as hovering. Escape hides it.
    let keyboardIndex: number | null = null;

    const showIndex = (index: number) => {
      // Only series shown in the legend take part
      const visible = datasets
        .map((_, datasetIndex) => datasetIndex)
        .filter(datasetIndex => chart.isDatasetVisible(datasetIndex));
      if (visible.length === 0) {
        hideTooltip();
        return;
      }
      keyboardIndex = index;
      interaction.keyboard = true;
      const elements = visible.map(datasetIndex => ({ datasetIndex, index }));
      chart.setActiveElements(elements);
      // The tooltip is placed at the average of these points, as on hover,
      // so the event position it asks for is unused
      chart.tooltip?.setActiveElements(elements, { x: 0, y: 0 });
      chart.update();
    };

    const hideTooltip = () => {
      keyboardIndex = null;
      interaction.keyboard = false;
      chart.setActiveElements([]);
      chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
      chart.update();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const last = labels.length - 1;
      if (last < 0 || e.altKey || e.ctrlKey || e.metaKey) {
        return;
      }
      // Carry on from the date being hovered, if any
      const current =
        keyboardIndex ?? chart.tooltip?.getActiveElements()[0]?.index ?? last;
      let next: number;
      switch (e.key) {
        case 'ArrowRight':
          next = Math.min(current + 1, last);
          break;
        case 'ArrowLeft':
          next = Math.max(current - 1, 0);
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = last;
          break;
        case 'Escape':
          if (keyboardIndex === null) {
            return;
          }
          e.preventDefault();
          hideTooltip();
          return;
        default:
          return;
      }
      e.preventDefault();
      showIndex(next);
    };

    // Only open the tooltip for keyboard focus; a mouse click also
    // focuses the canvas, and the pointer already drives the tooltip.
    const handleFocus = () => {
      if (canvas.matches(':focus-visible') && labels.length > 0) {
        showIndex(labels.length - 1);
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('keydown', handleKeyDown);
    canvas.addEventListener('focus', handleFocus);
    canvas.addEventListener('blur', hideTooltip);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('keydown', handleKeyDown);
      canvas.removeEventListener('focus', handleFocus);
      canvas.removeEventListener('blur', hideTooltip);
      chart.destroy();
      chartRef.current = null;
    };
  }, [
    applyLegendState,
    background,
    canvasId,
    config,
    datasets,
    graph,
    keyboardHint,
    labels,
    seriesStyles,
    surface,
    tooltipId,
    totalLabel
  ]);

  if (datasets.length === 0) {
    return <GraphEmptyMessage />;
  }
  return (
    <div className={styles['line-graph-wrapper']}>
      {datasets.length > 1 && (
        <LineGraphLegend
          items={datasets.map((dataset, index) => ({
            label: dataset.label ?? '',
            swatch: seriesStyles[index].swatch
          }))}
          hidden={hidden}
          onHighlight={setHighlighted}
          onToggle={toggleSeries}
        />
      )}
      <div className={styles['line-graph-container']} style={{ height }}>
        {/* The canvas is a single keyboard stop; the arrow keys move the
            tooltip between dates. The tooltip is populated imperatively
            by chart.js's `external` callback (see tooltip-config.ts). */}
        <canvas
          id={canvasId}
          className={styles['line-graph']}
          role='img'
          aria-label={graph.title || t('graphs.line_graph.chart_label')}
          tabIndex={0}
        />
        <div
          id={tooltipId}
          className={styles['line-graph-tooltip']}
          aria-hidden
        />
      </div>

      {/* The data behind the graph, as a table everyone can see */}
      <DataTableDisclosure
        id={id}
        label={graph.title || t('graphs.line_graph.table_label')}
      >
        <LineGraphTable {...props} />
      </DataTableDisclosure>
    </div>
  );
};
