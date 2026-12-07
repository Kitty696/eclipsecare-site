import { supabase } from './supabase';

const SESSION_ID_KEY = 'analytics_session_id';
const ANALYTICS_ENABLED_KEY = 'analytics_enabled';

export const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
};

export const isAnalyticsEnabled = (): boolean => {
  const enabled = localStorage.getItem(ANALYTICS_ENABLED_KEY);
  return enabled === 'true';
};

export const getDeviceType = (): string => {
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

export const getBrowser = (): string => {
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  return 'Unknown';
};

interface PageViewData {
  page_path: string;
  page_title?: string;
  referrer?: string;
}

interface EventData {
  event_type: string;
  event_category: string;
  event_label?: string;
  event_value?: string;
  page_path: string;
}

interface SessionData {
  session_id: string;
  entry_page: string;
  referrer?: string;
  device_type: string;
  browser: string;
}

export class Analytics {
  private sessionId: string;
  private userId: string | null = null;
  private enabled: boolean;
  private pageStartTime: number = Date.now();
  private currentPath: string = '';
  /** Settles once the visit has been started, so the first page view is counted against it. */
  private ready: Promise<void>;

  constructor() {
    this.sessionId = getSessionId();
    this.enabled = isAnalyticsEnabled();
    this.ready = this.initializeSession().catch(() => undefined);
  }

  private async initializeSession() {
    const { data: { user } } = await supabase.auth.getUser();
    this.userId = user?.id || null;

    if (this.enabled) {
      await this.createOrUpdateSession({
        session_id: this.sessionId,
        entry_page: window.location.pathname,
        referrer: document.referrer || undefined,
        device_type: getDeviceType(),
        browser: getBrowser(),
      });
    }
  }

  private async createOrUpdateSession(data: SessionData) {
    try {
      // Starts the visit. Asking again for the same visit does nothing, and the
      // database keeps its "last seen" time and page count up to date itself.
      // (Visitors can only add to the visit records, never read or change them.)
      const { error } = await supabase.rpc('start_visit', {
        p_session_id: data.session_id,
        p_entry_page: data.entry_page,
        p_referrer: data.referrer ?? null,
        p_device_type: data.device_type,
        p_browser: data.browser,
      });

      if (error) {
        console.error('Error creating/updating session:', error);
      }
    } catch (error) {
      console.error('Error creating/updating session:', error);
    }
  }

  async trackPageView(data: PageViewData) {
    if (!this.enabled) return;
    await this.ready;

    if (this.currentPath && this.currentPath !== data.page_path) {
      const duration = Math.floor((Date.now() - this.pageStartTime) / 1000);

      await supabase.from('analytics_page_views').insert({
        user_id: this.userId,
        session_id: this.sessionId,
        page_path: this.currentPath,
        page_title: document.title,
        referrer: document.referrer || undefined,
        device_type: getDeviceType(),
        browser: getBrowser(),
        duration_seconds: duration,
      });
    }

    this.currentPath = data.page_path;
    this.pageStartTime = Date.now();

    try {
      await supabase.from('analytics_page_views').insert({
        user_id: this.userId,
        session_id: this.sessionId,
        page_path: data.page_path,
        page_title: data.page_title || document.title,
        referrer: data.referrer || document.referrer || undefined,
        device_type: getDeviceType(),
        browser: getBrowser(),
      });
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  }

  async trackEvent(data: EventData) {
    if (!this.enabled) return;
    await this.ready;

    try {
      await supabase.from('analytics_events').insert({
        user_id: this.userId,
        session_id: this.sessionId,
        event_type: data.event_type,
        event_category: data.event_category,
        event_label: data.event_label,
        event_value: data.event_value,
        page_path: data.page_path,
      });
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }

  async trackClick(element: string, category: string = 'button') {
    await this.trackEvent({
      event_type: 'click',
      event_category: category,
      event_label: element,
      page_path: window.location.pathname,
    });
  }

  async trackFormSubmit(formName: string, success: boolean) {
    await this.trackEvent({
      event_type: 'form_submit',
      event_category: 'form',
      event_label: formName,
      event_value: success ? 'success' : 'error',
      page_path: window.location.pathname,
    });
  }

  async trackDownload(fileName: string) {
    await this.trackEvent({
      event_type: 'download',
      event_category: 'file',
      event_label: fileName,
      page_path: window.location.pathname,
    });
  }

  async trackSearch(query: string, resultsCount?: number) {
    await this.trackEvent({
      event_type: 'search',
      event_category: 'search',
      event_label: query,
      event_value: resultsCount?.toString(),
      page_path: window.location.pathname,
    });
  }

  setUserId(userId: string | null) {
    this.userId = userId;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    localStorage.setItem(ANALYTICS_ENABLED_KEY, enabled.toString());
  }
}

export const analytics = new Analytics();
