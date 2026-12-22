import type { HypothesisData } from '@/components/graphs';
import type { Config, GraphData } from '@/types';
import { HTTPRequest } from '@/utils';
import type { HypothesisAPIResponse } from './types';

export const mapHypothesisData = async (
  data: GraphData,
  config: Config
): Promise<HypothesisData[]> => {
  const ids = data.merged
    .map(event => event.event_uri?.split('/').pop())
    .filter(id => !!id);

  // Hypothesis answers 404 once an annotation is deleted or made private, so
  // skip the ones that fail: a rejection here would leave the tab loading.
  const responses = await Promise.allSettled(
    ids.map(id =>
      HTTPRequest<HypothesisAPIResponse>({
        method: 'GET',
        url: `https://api.hypothes.is/api/annotations/${id}`,
        noCache: true // a cached failure would come back as an empty success
      })
    )
  );

  return responses
    .filter(response => response.status === 'fulfilled')
    .map(response => response.value)
    .sort((a, b) => Date.parse(b.created) - Date.parse(a.created))
    .map(annotation => ({
      id: annotation.id,
      date: new Date(annotation.created).toLocaleDateString(
        config.settings.locale,
        { day: 'numeric', month: 'short', year: 'numeric' }
      ),
      author: annotation.user.split(':')[1] ?? annotation.user,
      summary: {
        text: annotation.document.title?.[0] ?? annotation.uri,
        link: annotation.links.html
      }
    }));
};
