import "server-only";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";

export async function getServerLocale(): Promise<{
  locale: Locale;
  t: Dictionary;
}> {
  return { locale: "en", t: getDictionary("en") };
}
