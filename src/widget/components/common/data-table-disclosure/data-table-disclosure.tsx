import { useIntl } from '@/i18n';
import type React from 'react';
import { useState } from 'react';
import styles from './data-table-disclosure.module.scss';

interface DataTableDisclosureProps {
  /** Unique id; the table region is given `${id}-data-table`. */
  id: string;
  /** Accessible name of the table region, normally the graph title. */
  label: string;
  /** The `<table>` to reveal. */
  children: React.ReactNode;
}

/**
 * A "Show data table" button that reveals the data behind a graph as a
 * visible table. The table is either shown to everyone or hidden from
 * everyone, so screen reader users and sighted users always get the same
 * content.
 */
export const DataTableDisclosure = (props: DataTableDisclosureProps) => {
  const { id, label, children } = props;
  const { t } = useIntl();
  const [open, setOpen] = useState(false);
  const regionId = `${id}-data-table`;

  return (
    <div className={styles['data-table-disclosure']}>
      <button
        type='button'
        className={styles['data-table-toggle']}
        aria-expanded={open}
        aria-controls={regionId}
        onClick={() => setOpen(value => !value)}
      >
        {open ? t('graphs.data_table.hide') : t('graphs.data_table.show')}
      </button>
      <section
        id={regionId}
        className={styles['data-table-region']}
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be focusable so keyboard users can scroll it (axe: scrollable-region-focusable)
        tabIndex={0}
        hidden={!open}
      >
        {children}
      </section>
    </div>
  );
};
