import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, Users, MousePointer, Clock, BarChart, Eye, Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface AnalyticsStats {
  totalPageViews: number;
  totalEvents: number;
  totalSessions: number;
  uniqueUsers: number;
  avgSessionDuration: number;
  topPages: { page_path: string; count: number }[];
  topEvents: { event_type: string; event_category: string; count: number }[];
  recentSessions: {
    session_id: string;
    entry_page: string;
    page_count: number;
    event_count: number;
    device_type: string;
    browser: string;
    first_seen: string;
  }[];
  deviceBreakdown: { device_type: string; count: number }[];
  browserBreakdown: { browser: string; count: number }[];
}

export default function AnalyticsDashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7days');

  useEffect(() => {
    if (!user || !profile?.is_admin) {
      window.location.href = '/';
      return;
    }

    loadAnalytics();
  }, [user, profile, dateRange]);

  const getDateFilter = () => {
    const now = new Date();
    const ranges: Record<string, Date> = {
      '24hours': new Date(now.getTime() - 24 * 60 * 60 * 1000),
      '7days': new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      '30days': new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      '90days': new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
    };
    return ranges[dateRange] || ranges['7days'];
  };

  const loadAnalytics = async () => {
    setLoading(true);
    const startDate = getDateFilter().toISOString();

    try {
      const [pageViewsRes, eventsRes, sessionsRes, topPagesRes, topEventsRes, deviceRes, browserRes] =
        await Promise.all([
          supabase
            .from('analytics_page_views')
            .select('id', { count: 'exact' })
            .gte('created_at', startDate),

          supabase
            .from('analytics_events')
            .select('id', { count: 'exact' })
            .gte('created_at', startDate),

          supabase
            .from('analytics_sessions')
            .select('*')
            .gte('first_seen', startDate)
            .order('first_seen', { ascending: false })
            .limit(10),

          supabase.rpc('get_top_pages', { start_date: startDate }),

          supabase.rpc('get_top_events', { start_date: startDate }),

          supabase.rpc('get_device_breakdown', { start_date: startDate }),

          supabase.rpc('get_browser_breakdown', { start_date: startDate }),
        ]);

      const uniqueUsersRes = await supabase
        .from('analytics_sessions')
        .select('user_id')
        .gte('first_seen', startDate)
        .not('user_id', 'is', null);

      const uniqueUserIds = new Set(uniqueUsersRes.data?.map(s => s.user_id) || []);

      const avgDurationRes = await supabase
        .from('analytics_page_views')
        .select('duration_seconds')
        .gte('created_at', startDate)
        .not('duration_seconds', 'is', null);

      const durations = avgDurationRes.data?.map(d => d.duration_seconds || 0) || [];
      const avgDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;

      setStats({
        totalPageViews: pageViewsRes.count || 0,
        totalEvents: eventsRes.count || 0,
        totalSessions: sessionsRes.count || 0,
        uniqueUsers: uniqueUserIds.size,
        avgSessionDuration: Math.round(avgDuration),
        topPages: topPagesRes.data || [],
        topEvents: topEventsRes.data || [],
        recentSessions: sessionsRes.data || [],
        deviceBreakdown: deviceRes.data || [],
        browserBreakdown: browserRes.data || [],
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-AU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-12 h-12 text-primary-700 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Unable to load analytics data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/admin"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="text-gray-600 mt-1">Track website usage and user behaviour</p>
              </div>
            </div>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
            >
              <option value="24hours">Last 24 Hours</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Page Views</p>
              <Eye className="w-5 h-5 text-primary-700" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalPageViews.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Sessions</p>
              <Users className="w-5 h-5 text-success-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalSessions.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{stats.uniqueUsers} unique users</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Events</p>
              <MousePointer className="w-5 h-5 text-primary-700" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalEvents.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Avg. Duration</p>
              <Clock className="w-5 h-5 text-accent-700" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.avgSessionDuration}s</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-700" />
                <h2 className="text-lg font-semibold text-gray-900">Top Pages</h2>
              </div>
            </div>
            <div className="p-6">
              {stats.topPages.length > 0 ? (
                <div className="space-y-3">
                  {stats.topPages.slice(0, 10).map((page, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 truncate flex-1">{page.page_path}</span>
                      <span className="text-sm font-medium text-gray-900 ml-4">{page.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No page view data available</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <MousePointer className="w-5 h-5 text-primary-700" />
                <h2 className="text-lg font-semibold text-gray-900">Top Events</h2>
              </div>
            </div>
            <div className="p-6">
              {stats.topEvents.length > 0 ? (
                <div className="space-y-3">
                  {stats.topEvents.slice(0, 10).map((event, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">{event.event_type}</span>
                        <span className="text-xs text-gray-500 ml-2">({event.event_category})</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 ml-4">{event.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No event data available</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <BarChart className="w-5 h-5 text-success-600" />
                <h2 className="text-lg font-semibold text-gray-900">Device Breakdown</h2>
              </div>
            </div>
            <div className="p-6">
              {stats.deviceBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {stats.deviceBreakdown.map((device, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 capitalize">{device.device_type}</span>
                      <span className="text-sm font-medium text-gray-900">{device.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No device data available</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <BarChart className="w-5 h-5 text-accent-700" />
                <h2 className="text-lg font-semibold text-gray-900">Browser Breakdown</h2>
              </div>
            </div>
            <div className="p-6">
              {stats.browserBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {stats.browserBreakdown.map((browser, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">{browser.browser}</span>
                      <span className="text-sm font-medium text-gray-900">{browser.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No browser data available</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary-700" />
              <h2 className="text-lg font-semibold text-gray-900">Recent Sessions</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entry Page
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pages
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Events
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Device
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Browser
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.recentSessions.map((session) => (
                  <tr key={session.session_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{session.entry_page}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{session.page_count}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{session.event_count}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 capitalize">{session.device_type}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{session.browser}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(session.first_seen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
