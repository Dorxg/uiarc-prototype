import { useCallback } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { TEAM_EN } from "./teamEn";

/*
 * Team pages are written in Chinese. `tr("中文原文", ...args)` returns the original for zh locales
 * and the English entry from TEAM_EN for every other locale. `{0}`, `{1}` in the text are filled
 * with the extra arguments, so dynamic sentences stay translatable as one unit.
 */

export type Tr = (zh: string, ...args: Array<string | number>) => string;

function fill(text: string, args: Array<string | number>) {
  return args.length === 0 ? text : text.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ""));
}

/** A key may end with `|context` to tell apart identical Chinese words that need different English. */
export function useTr(): Tr {
  const { locale } = useLocale();
  const zh = locale.startsWith("zh");
  return useCallback<Tr>((text, ...args) => fill(zh ? text.replace(/\|[a-z]+$/, "") : (TEAM_EN[text] ?? text.replace(/\|[a-z]+$/, "")), args), [zh]);
}
