import { useEffect } from "react";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

const readCache = <T,>(key: string): T | undefined => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : undefined;
  } catch {
    return undefined;
  }
};

const writeCache = <T,>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing; the app still works without it.
  }
};

const removeCache = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage failures; cached data is only an optimization.
  }
};

export const useCachedQuery = <T,>(
  cacheKey: string,
  options: Omit<UseQueryOptions<T>, "initialData">
) => {
  const query = useQuery<T>({
    ...options,
    initialData: readCache<T>(cacheKey),
    initialDataUpdatedAt: 0,
  });

  useEffect(() => {
    if (query.data) {
      writeCache(cacheKey, query.data);
    }
  }, [cacheKey, query.data]);

  useEffect(() => {
    if (query.isError) {
      removeCache(cacheKey);
    }
  }, [cacheKey, query.isError]);

  return query;
};
