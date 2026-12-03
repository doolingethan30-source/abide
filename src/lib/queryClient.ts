import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 30 * 60_000,
      retry: (count, error) => count < 2 && !/auth|JWT|permission/i.test(String((error as Error)?.message)),
      networkMode: 'offlineFirst',
    },
    mutations: { networkMode: 'online', retry: 1 },
  },
});

export const keys = {
  profile: ['profile'] as const,
  logs: ['logs'] as const,
  log: (date: string) => ['logs', date] as const,
  prayers: ['prayers'] as const,
  savedVerses: ['savedVerses'] as const,
  savedSongs: ['savedSongs'] as const,
  songs: (date: string, featured: string | null) => ['songs', date, featured] as const,
  subscription: ['subscription'] as const,
  translations: ['translations'] as const,
  passage: (id: string, translation: string) => ['passage', id, translation] as const,
};
