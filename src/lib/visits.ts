/**
 * Counts page views with PostHog, for visitors who chose "Allow counting" (see CookieConsent.tsx).
 * PageViewTracker checks that choice before this file is even downloaded.
 *
 * Page views only: no clicks, no form answers, no recordings, no cookies. The portal, the admin area
 * and the sign-in pages are never counted.
 * Settings: https://posthog.com/docs/libraries/js/config
 */
import posthog from 'posthog-js';

/** Public by design, not a password. From PostHog > Project settings. */
const KEY = 'phc_nfHKfGUCK8vAqsLaLvffAkAKbNiCqJJZp64Tdp5NvG6c';

/** Only the real site is counted, not previews or tests. */
const LIVE = /(^|\.)eclipsecare\.com\.au$/;

const PRIVATE = ['/portal', '/admin', '/login', '/signup', '/analytics', '/forgot-password', '/reset-password'];
const isPrivate = (path: string) => PRIVATE.some((p) => path.startsWith(p));

let started = false;
let lastPath = '';

function start() {
  started = true;
  posthog.init(KEY, {
    api_host: 'https://us.i.posthog.com',
    defaults: '2026-08-30',
    // Needs "Cookieless tracking" switched on in PostHog, or the visits are thrown away.
    cookieless_mode: 'always',
    person_profiles: 'never',
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: false,
    rageclick: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    before_send: (event) => {
      // Last check: nothing is sent from the signed-in area, and addresses go without anything after "?" or "#".
      if (!event || isPrivate(window.location.pathname)) return null;
      const p = event.properties;
      Object.keys(p).forEach((k) => {
        if (typeof p[k] === 'string' && p[k].startsWith(window.location.origin)) p[k] = p[k].split(/[?#]/)[0];
      });
      return event;
    },
  });
}

/** Call once each time a page is opened. */
export function countVisit() {
  if (!LIVE.test(window.location.hostname) || isPrivate(window.location.pathname)) return;
  // The cookie notice and PageViewTracker can both ask for the same page.
  if (window.location.pathname === lastPath) return;
  lastPath = window.location.pathname;
  if (!started) start();
  posthog.capture('$pageview');
}
