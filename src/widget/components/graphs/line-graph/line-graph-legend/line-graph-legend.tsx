import { useIntl } from '@/i18n';
import { cx } from '@/utils';
import styles from './line-graph-legend.module.scss';

interface LegendItem {
  label: string;
  /** CSS `background` for the series swatch. */
  swatch: string;
}

interface LineGraphLegendProps {
  items: LegendItem[];
  /** Indexes of the series that are currently hidden. */
  hidden: Set<number>;
  /** Called with a series index to emphasise it, or `null` to clear. */
  onHighlight: (index: number | null) => void;
  /** Called with a series index to show or hide it. */
  onToggle: (index: number) => void;
}

/**
 * The legend for a line graph, as real buttons. Hovering or focusing an
 * item fades every other series so its band can be picked out without
 * relying on colour; activating it shows or hides that series.
 */
export const LineGraphLegend = (props: LineGraphLegendProps) => {
  const { items, hidden, onHighlight, onToggle } = props;
  const { t } = useIntl();

  return (
    <ul
      className={styles['line-graph-legend']}
      aria-label={t('graphs.line_graph.legend_label')}
      onMouseLeave={() => onHighlight(null)}
    >
      {items.map((item, index) => {
        const isHidden = hidden.has(index);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: series may share labels; the index is their identity
          <li key={`${item.label}-${index}`}>
            <button
              type='button'
              className={cx(styles['line-graph-legend-item'], {
                [styles['line-graph-legend-item-hidden']]: isHidden
              })}
              aria-pressed={!isHidden}
              onMouseEnter={() => onHighlight(isHidden ? null : index)}
              onFocus={() => onHighlight(isHidden ? null : index)}
              onBlur={() => onHighlight(null)}
              onClick={() => {
                onToggle(index);
                onHighlight(null);
              }}
            >
              <span
                className={styles['line-graph-legend-swatch']}
                style={isHidden ? undefined : { background: item.swatch }}
                aria-hidden
              />
              {item.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
