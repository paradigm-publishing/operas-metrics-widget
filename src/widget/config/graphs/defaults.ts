import type { Graphs } from '@/types';
import type { Property } from 'csstype';

interface Data {
  height?: string;
  maxHeight?: string;
  overflowY?: Property.OverflowY;
  /**
   * The graph applies `height` to its drawing area itself, so the
   * container can grow to fit content below it (e.g. a data table).
   */
  selfSized?: boolean;
}

export const graphDefaults: Record<Graphs, Data> = {
  text: {
    height: undefined
  },
  line: {
    height: '250px',
    selfSized: true
  },
  country_table: {
    height: '250px',
    overflowY: 'auto'
  },
  world_map: {
    height: '250px',
    selfSized: true
  },
  hypothesis_table: {
    height: '250px',
    overflowY: 'auto'
  },
  tweets: {
    height: '250px',
    overflowY: 'auto'
  },
  list: {
    height: undefined,
    maxHeight: '250px',
    overflowY: 'auto'
  },
  citations: {
    height: '400px',
    overflowY: 'auto'
  }
};
