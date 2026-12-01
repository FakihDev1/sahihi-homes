import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import type { Listing } from "./types";

const API_URL_KEY = "sahihi_api_url";

/** Best-guess dev server URL: same machine running Expo, web app on port 3000. */
function guessDevUrl(): string {
  const hostUri =
    (Constants.expoConfig as { hostUri?: string } | null)?.hostUri ??
    (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } })
      .expoGoConfig?.debuggerHost;
  const host = hostUri?.split(":")[0];
  return host ? `http://${host}:3000` : "http://10.0.2.2:3000";
}

export async function getApiUrl(): Promise<string> {
  return (await AsyncStorage.getItem(API_URL_KEY)) ?? guessDevUrl();
}

export async function setApiUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(API_URL_KEY, url.replace(/\/+$/, ""));
}

export async function fetchListings(params: {
  q?: string;
  category?: string;
  verified?: boolean;
}): Promise<Listing[]> {
  const base = await getApiUrl();
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category) qs.set("category", params.category);
  if (params.verified) qs.set("verified", "1");
  const res = await fetch(`${base}/api/listings?${qs.toString()}`);
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  const data = await res.json();
  return data.items as Listing[];
}

export async function fetchListing(slug: string): Promise<Listing> {
  const base = await getApiUrl();
  const res = await fetch(
    `${base}/api/listings?slug=${encodeURIComponent(slug)}`
  );
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  const data = await res.json();
  return data.listing as Listing;
}
