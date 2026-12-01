import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { fetchListings } from "../../lib/api";
import { theme } from "../../lib/theme";
import {
  CATEGORY_LABELS,
  formatPrice,
  type CurrencyCode,
  type Listing,
} from "../../lib/types";

const FILTERS: Array<{ key: string; label: string }> = [
  { key: "", label: "All" },
  { key: "land", label: "Land" },
  { key: "villa", label: "Villas" },
  { key: "residential", label: "Homes" },
  { key: "commercial", label: "Commercial" },
];

export default function BrowseScreen() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [verified, setVerified] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("TZS");

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await fetchListings({ q, category, verified }));
    } catch (e) {
      setError(
        `Couldn't reach the Sahihi server. Check the server address in Settings. (${
          e instanceof Error ? e.message : "network error"
        })`
      );
    } finally {
      setLoading(false);
    }
  }, [q, category, verified]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search Paje, Nungwi, Fuoni, Tunguu…"
          placeholderTextColor={theme.muted}
          style={styles.search}
          returnKeyType="search"
        />
        <View style={styles.chips}>
          {FILTERS.map((f) => (
            <Pressable
              key={f.key}
              onPress={() => setCategory(f.key)}
              style={[styles.chip, category === f.key && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Pressable
            onPress={() => setVerified((v) => !v)}
            style={[styles.chip, verified && styles.chipGold]}
          >
            <Text style={[styles.chipText, verified && { color: "#fff" }]}>
              ✓ Verified only
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setCurrency((c) => (c === "TZS" ? "USD" : "TZS"))}
            style={styles.chip}
          >
            <Text style={styles.chipText}>Show in {currency === "TZS" ? "USD" : "TZS"}</Text>
          </Pressable>
        </View>
      </View>

      {loading && items.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.navy} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, gap: 16 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No properties match your search.</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => router.push(`/listing/${item.slug}`)}
            >
              <Image source={{ uri: item.cover_url }} style={styles.cover} />
              {item.is_verified && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>✓ Verified</Text>
                </View>
              )}
              <View style={styles.cardBody}>
                <Text style={styles.price}>
                  {formatPrice(item.price_amount, item.price_currency, currency)}
                </Text>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.meta}>
                  {item.area_name} · {CATEGORY_LABELS[item.category]}
                  {item.land_area_sqm
                    ? ` · ${item.land_area_sqm.toLocaleString()} m²`
                    : ""}
                </Text>
                <Pressable
                  style={styles.wa}
                  onPress={() =>
                    Linking.openURL(
                      `https://wa.me/${item.contact_whatsapp.replace(
                        /[^0-9]/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Habari! Nimeona ${item.title} (${item.reference_code}) kwenye Sahihi Homes. Naomba taarifa zaidi.`
                      )}`
                    )
                  }
                >
                  <Text style={styles.waText}>WhatsApp</Text>
                </Pressable>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  searchWrap: {
    backgroundColor: theme.card,
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  search: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    backgroundColor: theme.bg,
    color: theme.text,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  chipActive: { backgroundColor: theme.navy, borderColor: theme.navy },
  chipGold: { backgroundColor: theme.gold, borderColor: theme.gold },
  chipText: { fontSize: 12, fontWeight: "600", color: theme.navy },
  chipTextActive: { color: "#fff" },
  card: {
    backgroundColor: theme.card,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.border,
  },
  cover: { width: "100%", height: 190, backgroundColor: theme.border },
  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: theme.navy,
    borderColor: theme.gold,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  cardBody: { padding: 14, gap: 4 },
  price: { fontSize: 20, fontWeight: "800", color: theme.navy },
  title: { fontSize: 15, fontWeight: "600", color: theme.text },
  meta: { fontSize: 12, color: theme.muted },
  wa: {
    marginTop: 8,
    backgroundColor: theme.whatsapp,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  waText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  error: { margin: 20, color: theme.danger, lineHeight: 20 },
  empty: { textAlign: "center", color: theme.muted, marginTop: 40 },
});
