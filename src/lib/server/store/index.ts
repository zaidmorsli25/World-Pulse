import "server-only";
import { cleanNewsSources } from "@/lib/news/sourceIds";
import { serverEnv, supabaseConfigured } from "../env";
import { LocalStore } from "./local";
import { SupabaseStore } from "./supabase";
import type { Store } from "./types";

const g = globalThis as unknown as { __wpStore?: Store };

export function getStore(): Store {
  if (!g.__wpStore) {
    g.__wpStore = withCleanSources(supabaseConfigured() ? new SupabaseStore(serverEnv.supabaseUrl, serverEnv.supabaseServiceKey) : new LocalStore());
  }
  return g.__wpStore;
}

/**
 * Every news read and write goes through cleanNewsSources, so story source ids stay short and
 * unique however they were stored (see src/lib/news/sourceIds.ts), whichever store is in use.
 */
export function withCleanSources(store: Store): Store {
  return new Proxy(store, {
    get(target, prop, receiver) {
      if (prop === "getLiveNews") return async () => {
        const news = await target.getLiveNews();
        return news && cleanNewsSources(news);
      };
      if (prop === "getDroppedNews" && target.getDroppedNews) return async (sinceIso: string) => cleanNewsSources(await target.getDroppedNews!(sinceIso));
      if (prop === "saveLiveNews") return (news: Parameters<Store["saveLiveNews"]>[0], articles: Parameters<Store["saveLiveNews"]>[1]) => target.saveLiveNews(cleanNewsSources(news), articles);
      const value = Reflect.get(target, prop, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}
