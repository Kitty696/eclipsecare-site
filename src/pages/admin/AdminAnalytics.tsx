import { useEffect, useId, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, ErrorNote, Loading, SectionTitle } from '../../components/account/ui';
import { formatDateTime } from '../../lib/portal';

interface Stats {
  pageViews: number;
  sessions: number;
  events: number;
  averageSeconds: number;
  topPages: { page_path: string; count: number }[];
  devices: { device_type: string; count: number }[];
  browsers: { browser: string; count: number }[];
  recent: { session_id: string; entry_page: string; page_count: number; device_type: string; browser: string; first_seen: string }[];
}

const ranges = [
  { value: '1', label: 'Last 24 hours' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

/** Counts of website visits, from visitors who allowed counting in the cookie notice. */
export default function AdminAnalytics() {
  const id = useId();
  const [days, setDays] = useState('7');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const load = async () => {
      setLoading(true);
      setFailed(false);
      const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000).toISOString();
      try {
        const [views, events, sessions, recent, topPages, devices, browsers, durations] = await Promise.all([
          supabase.from('analytics_page_views').select('id', { count: 'exact', head: true }).gte('created_at', since),
          supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', since),
          supabase.from('analytics_sessions').select('session_id', { count: 'exact', head: true }).gte('first_seen', since),
          supabase.from('analytics_sessions').select('*').gte('first_seen', since).order('first_seen', { ascending: false }).limit(10),
          supabase.rpc('get_top_pages', { start_date: since }),
          supabase.rpc('get_device_breakdown', { start_date: since }),
          supabase.rpc('get_browser_breakdown', { start_date: since }),
          supabase.from('analytics_page_views').select('duration_seconds').gte('created_at', since).not('duration_seconds', 'is', null),
        ]);
        if (!current) return;
        if (views.error && sessions.error) throw views.error;

        const times = (durations.data ?? []).map((row) => row.duration_seconds || 0);
        setStats({
          pageViews: views.count ?? 0,
          events: events.count ?? 0,
          sessions: sessions.count ?? 0,
          averageSeconds: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0,
          topPages: topPages.data ?? [],
          devices: devices.data ?? [],
          browsers: browsers.data ?? [],
          recent: recent.data ?? [],
        });
      } catch (error) {
        console.error('Error loading analytics:', error);
        if (current) setFailed(true);
      } finally {
        if (current) setLoading(false);
      }
    };
    load();
    return () => {
      current = false;
    };
  }, [days]);

  const tiles = stats
    ? [
        { label: 'Pages viewed', value: stats.pageViews.toLocaleString('en-AU') },
        { label: 'Visits', value: stats.sessions.toLocaleString('en-AU') },
        { label: 'Average time on a page', value: stats.averageSeconds ? `${stats.averageSeconds} sec` : 'No data' },
        { label: 'Button and link clicks recorded', value: stats.events.toLocaleString('en-AU') },
      ]
    : [];

  return (
    <div data-tone="green">
      <SectionTitle
        title="Website visits"
        intro="Only visitors who chose “Allow counting” in the cookie notice are included, so the real numbers are higher than these."
        action={
          <div>
            <label htmlFor={id} className="field-label">
              Show
            </label>
            <select id={id} className="input-field" value={days} onChange={(e) => setDays(e.target.value)}>
              {ranges.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {loading && <Loading label="Counting visits" />}
      {failed && !loading && <ErrorNote>The visit counts did not load. Reload the page to try again.</ErrorNote>}

      {stats && !loading && !failed && (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {tiles.map((tile) => (
              <div key={tile.label} className="rounded-xl border border-t-4 border-gray-200 border-t-tone-500 bg-white p-5">
                <dt className="font-semibold text-gray-700">{tile.label}</dt>
                <dd className="mt-1 text-3xl font-bold text-gray-900">{tile.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Breakdown title="Most viewed pages" rows={stats.topPages.slice(0, 10).map((row) => [row.page_path, row.count])} />
            <div className="space-y-6">
              <Breakdown title="Devices" rows={stats.devices.map((row) => [row.device_type, row.count])} capitalise />
              <Breakdown title="Browsers" rows={stats.browsers.map((row) => [row.browser, row.count])} />
            </div>
          </div>

          <Card className="mt-6">
            <h2 className="text-xl font-bold text-gray-900">Latest visits</h2>
            {stats.recent.length === 0 ? (
              <p className="mt-3 text-gray-700">No visits recorded in this period.</p>
            ) : (
              <ul className="mt-3 divide-y divide-gray-200">
                {stats.recent.map((visit) => (
                  <li key={visit.session_id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                    <span className="min-w-0 break-all font-semibold text-gray-900">Started on {visit.entry_page || '/'}</span>
                    <span className="text-sm text-gray-600">
                      {visit.page_count} {visit.page_count === 1 ? 'page' : 'pages'}, {visit.device_type || 'unknown device'}, {visit.browser || 'unknown browser'},{' '}
                      {formatDateTime(visit.first_seen)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function Breakdown({ title, rows, capitalise = false }: { title: string; rows: [string, number][]; capitalise?: boolean }) {
  const largest = Math.max(1, ...rows.map(([, count]) => Number(count)));
  return (
    <Card>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-gray-700">Nothing recorded in this period.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(([name, count]) => (
            <li key={name}>
              <div className="flex items-baseline justify-between gap-4">
                <span className={`min-w-0 break-all text-gray-900 ${capitalise ? 'capitalize' : ''}`}>{name || 'Unknown'}</span>
                <span className="font-semibold text-gray-900">{Number(count).toLocaleString('en-AU')}</span>
              </div>
              {/* A plain bar so the biggest numbers stand out at a glance. */}
              <div className="mt-1 h-2 rounded-full bg-tone-100" aria-hidden="true">
                <div className="h-2 rounded-full bg-tone-600" style={{ width: `${Math.max(3, (Number(count) / largest) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
