/**
 * Crash reporting (Sentry). Off unless EXPO_PUBLIC_SENTRY_DSN is set.
 *
 * Privacy: Abide holds health and faith information, so crash reports carry
 * only the error, its stack trace and basic device details (model, OS, app
 * version). No user ID, email, IP address, breadcrumbs (which can include
 * screen text or logs), screenshots or view hierarchy are ever sent.
 */
import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN ?? '';
export const monitoringOn = dsn.startsWith('https://');

export function initMonitoring(): void {
  if (!monitoringOn) return;
  Sentry.init({
    dsn,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    tracesSampleRate: 0,
    enableAutoSessionTracking: true,
    maxBreadcrumbs: 0,
    beforeBreadcrumb: () => null,
    beforeSend(event) {
      delete event.user;
      delete event.request;
      delete event.extra;
      delete event.breadcrumbs;
      if (event.contexts) delete event.contexts.state;
      return event;
    },
  });
}

/** Wraps the root component so crashes in rendering are caught (no-op when off). */
export function withMonitoring(Root: ComponentType): ComponentType {
  return monitoringOn ? (Sentry.wrap(Root as ComponentType<Record<string, unknown>>) as ComponentType) : Root;
}
