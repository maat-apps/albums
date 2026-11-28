import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { AppBar } from "@maat-apps/ui/app-bar";
import { BottomBar } from "@maat-apps/ui/bottom-bar";
import { Input } from "@maat-apps/ui/input";
import { useSmartBack } from "@maat-apps/ui/smart-back";
import { useAlbums } from "../../hooks/use-albums";
import { useTranslation } from "../../i18n/use-translation";
import { searchAlbums, sortAlbums } from "../../lib/album-utils";
import { AlbumCollection } from "../home/album-collection";

/**
 * "/search": the collection's albums matching what's typed, as a list with
 * each one's status icon on the right. The field sits in the bottom bar,
 * within the thumb's reach; the query lives in the URL, so coming back from
 * an album finds the same results.
 */
export function SearchView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const back = useSmartBack("/");
  const albums = useAlbums();
  const [params, setParams] = useSearchParams();
  // The field owns its text: the router applies URL changes in a transition,
  // so a field fed from `?q=` would lag behind fast typing and drop letters.
  const [text, setText] = useState(() => params.get("q") ?? "");
  const query = useDeferredValue(text.trim());
  const found = useMemo(
    () =>
      query ? sortAlbums(searchAlbums(albums, query), "artist", "asc") : [],
    [albums, query],
  );

  function open(id: string) {
    startTransition(() => navigate(`/${encodeURIComponent(id)}`));
  }

  return (
    // One screen tall, the results scrolling inside: typing never changes the
    // page's height, so the browser has nothing to re-scroll under the field.
    <div className="mx-auto flex h-dvh w-[min(100%,480px)] flex-col px-5 pt-27">
      <AppBar
        title={t("searchCollection")}
        backLabel={t("back")}
        onBack={() => startTransition(back)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-5">
        {!query && (
          <p className="text-muted-foreground m-0 text-sm">
            {t("searchCollectionHint")}
          </p>
        )}
        {query && found.length === 0 && (
          <p className="text-muted-foreground m-0">{t("noSearchMatches")}</p>
        )}
        {found.length > 0 && (
          <AlbumCollection
            albums={found}
            viewMode="list"
            label={t("searchResults")}
            showStatus
            onOpen={open}
          />
        )}
      </div>
      <BottomBar>
        <Input
          type="search"
          autoFocus
          enterKeyHint="search"
          aria-label={t("searchCollection")}
          placeholder={t("searchCollectionPlaceholder")}
          className="h-14 rounded-2xl px-4 text-base"
          value={text}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            setParams(next ? { q: next } : {}, { replace: true });
          }}
        />
      </BottomBar>
    </div>
  );
}
