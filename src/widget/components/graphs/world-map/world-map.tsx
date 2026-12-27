import { DataTableDisclosure, GraphEmptyMessage } from '@/components/common';
import { graphDefaults, useConfig } from '@/config';
import { useIntl } from '@/i18n';
import type { WorldMap as IWorldMap } from '@/types';
import { formatNumber, getWidgetStyle } from '@/utils';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { mix } from 'polished';
import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import { isoNumericToAlpha2 } from './iso-numeric-to-alpha2';
import styles from './world-map.module.scss';
import { WorldMapTable } from './world-map-table';

export interface WorldMapProps {
  id: string;
  data: Record<string, number>;
  graph: IWorldMap;
  /**
   * Offer a "Show data table" button with the map's data. Turned off when
   * a country table in the same tab already shows it.
   */
  showTable?: boolean;
}

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 500;

// Antarctica dominates a Mercator projection's vertical extent — exclude it
// so fitSize frames the inhabited world the same way jvectormap world_merc did.
const ANTARCTICA_NUMERIC_ID = '010';

// Convert topojson to GeoJSON features once at module load. The data is
// static and the conversion is mildly expensive.
const COUNTRIES: Feature<Geometry>[] = (() => {
  const topology = worldData as unknown as Topology;
  const collection = topology.objects.countries as GeometryCollection;
  const fc = feature(topology, collection) as unknown as FeatureCollection;
  return fc.features.filter(f => {
    if (f.id === undefined || f.id === null) {
      return false;
    }
    return String(f.id).padStart(3, '0') !== ANTARCTICA_NUMERIC_ID;
  });
})();

export const WorldMap = ({ id, data, graph, showTable }: WorldMapProps) => {
  const { config } = useConfig();
  const { t } = useIntl();
  const { locale } = config.settings;
  const [hover, setHover] = useState<{
    code: string;
    x: number;
    y: number;
  } | null>(null);

  const colors = useMemo(() => {
    const base = getWidgetStyle(['color-world-map', 'color-primary'], config);
    const darker = getWidgetStyle(
      ['color-world-map-dark', 'color-secondary'],
      config
    );

    return {
      base: base || '#dbe1f6',
      // The dark default only suits the default base: it can match a host's own colour
      darker: darker || (base ? '#899de2' : '#243a8f')
    };
  }, [config]);

  const max = useMemo(
    () => Object.values(data).reduce((acc, v) => (v > acc ? v : acc), 0),
    [data]
  );

  const pathGen = useMemo(() => {
    const projection = geoMercator().fitSize([VIEW_WIDTH, VIEW_HEIGHT], {
      type: 'FeatureCollection',
      features: COUNTRIES
    });
    return geoPath(projection);
  }, []);

  if (Object.keys(data).length === 0) {
    return <GraphEmptyMessage />;
  }

  const fillFor = (alpha2: string | undefined) => {
    if (!alpha2 || max === 0) {
      return colors.base;
    }
    const value = data[alpha2];
    if (!value) {
      return colors.base;
    }
    // Polynomial scale (k=0.5) — matches jvectormap's default normalizeFunction.
    const t = Math.sqrt(value / max);
    return mix(t, colors.darker, colors.base);
  };

  const hoverName = hover
    ? new Intl.DisplayNames([locale], { type: 'region' }).of(hover.code)
    : null;
  const hoverValue = hover ? formatNumber(data[hover.code] || 0, locale) : null;

  // Event delegation: one handler on the SVG reads the country code off the
  // hovered <path>'s data attribute. Avoids attaching ~177 listeners and
  // keeps each <path> a static element (no a11y rule violations).
  const handleMouseMove = (e: React.MouseEvent<SVGElement>) => {
    const target = e.target as SVGElement;
    const code = target.getAttribute('data-alpha2');
    if (code) {
      setHover({ code, x: e.clientX, y: e.clientY });
    } else if (hover) {
      setHover(null);
    }
  };

  return (
    <>
      <div
        className={styles['world-map']}
        data-testid='world-map'
        aria-hidden
        style={{
          height: graph.options?.height || graphDefaults.world_map.height || ''
        }}
      >
        {/* Decorative — the same data is shown in the tab's country
            table, or in the data table below when there isn't one. An
            <svg><title> shows as a native browser tooltip on hover and
            conflicts with the custom country tooltip below. */}
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio='xMidYMid meet'
          className={styles['world-map-svg']}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover(null)}
          aria-hidden
        >
          {COUNTRIES.map(f => {
            const numericId = String(f.id).padStart(3, '0');
            const alpha2 = isoNumericToAlpha2[numericId];
            return (
              <path
                key={String(f.id)}
                d={pathGen(f) || ''}
                fill={fillFor(alpha2)}
                data-alpha2={alpha2}
                className={styles['world-map-region']}
              />
            );
          })}
        </svg>
        {hover && (
          <div
            className={styles['world-map-tooltip-position']}
            style={{ left: hover.x, top: hover.y }}
          >
            <ul className={styles['world-map-tooltip']}>
              <li>{hoverName}</li>
              <li>{hoverValue}</li>
            </ul>
          </div>
        )}
      </div>
      {showTable && (
        <DataTableDisclosure
          id={id}
          label={graph.title || t('graphs.world_map.table_label')}
        >
          <WorldMapTable id={id} data={data} graph={graph} />
        </DataTableDisclosure>
      )}
    </>
  );
};
