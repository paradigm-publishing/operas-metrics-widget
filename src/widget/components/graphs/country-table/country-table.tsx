import { GraphEmptyMessage } from '@/components/common';
import { useConfig } from '@/config';
import { useIntl } from '@/i18n';
import { formatNumber } from '@/utils';
import styles from './country-table.module.scss';

interface CountryTableProps {
  id?: string;
  data: {
    key: string;
    value: number;
  }[];
}

export const CountryTable = (props: CountryTableProps) => {
  const { id, data } = props;
  const { config } = useConfig();
  const { t } = useIntl();

  if (data.length === 0) {
    return <GraphEmptyMessage />;
  }
  return (
    <table id={id} className={styles['country-table']}>
      <thead>
        <tr>
          <th scope='col' className={styles['country-table-key']}>
            {t('graphs.country_table.country_label')}
          </th>
          <th scope='col' className={styles['country-table-value']}>
            {t('graphs.country_table.value_label')}
          </th>
        </tr>
      </thead>
      <tbody>
        {data.map(item => (
          <tr key={item.key}>
            <th scope='row' className={styles['country-table-key']}>
              {item.key || t('graphs.country_table.unknown')}
            </th>
            <td className={styles['country-table-value']}>
              {formatNumber(item.value, config.settings.locale)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
