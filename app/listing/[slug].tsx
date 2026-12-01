import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { fetchListing } from "../../lib/api";
import { theme } from "../../lib/theme";
import { formatPrice, type Listing } from "../../lib/types";

export default function ListingScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchListing(slug)
      .then(setListing)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
  }, [slug]);

  if (error) return <Text style={{ margin: 20, color: theme.danger }}>{error}</Text>;
  if (!listing) return <ActivityIndicator style={{ marginTop: 40 }} color={theme.navy} />;

  const wa = `https://wa.me/${listing.contact_whatsapp.replace(
    /[^0-9]/g,
    ""
  )}?text=${encodeURIComponent(
    `Habari! Nimeona ${listing.title} (${listing.reference_code}) kwenye Sahihi Homes. Naomba taarifa zaidi.`
  )}`;

  return (
    <>
      <Stack.Screen options={{ title: listing.reference_code }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Image source={{ uri: listing.cover_url }} style={styles.cover} />
        <View style={styles.body}>
          {listing.is_verified ? (
            <View style={styles.verified}>
              <Text style={styles.verifiedText}>
                ✓ Direct Verified — documents audited by Sahihi Homes
              </Text>
            </View>
          ) : (
            <View style={styles.unverified}>
              <Text style={styles.unverifiedText}>
                Not yet verified. Ask the seller for their title deed and Sheha
                letter before paying any deposit.
              </Text>
            </View>
          )}

          <Text style={styles.price}>
            {formatPrice(listing.price_amount, listing.price_currency, listing.price_currency)}
          </Text>
          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.meta}>
            {listing.area_name}, {listing.location_name}
          </Text>

          <View style={styles.specs}>
            {listing.land_area_sqm ? (
              <Spec label="Plot" value={`${listing.land_area_sqm.toLocaleString()} m²`} />
            ) : null}
            {listing.bedrooms ? <Spec label="Bedrooms" value={String(listing.bedrooms)} /> : null}
            {listing.lease_years_remaining ? (
              <Spec label="Lease left" value={`${listing.lease_years_remaining} yrs`} />
            ) : null}
          </View>

          {listing.description ? (
            <Text style={styles.desc}>{listing.description}</Text>
          ) : null}

          {listing.features?.length ? (
            <View style={{ gap: 6, marginTop: 8 }}>
              {listing.features.map((f) => (
                <Text key={f} style={styles.feature}>
                  • {f}
                </Text>
              ))}
            </View>
          ) : null}

          <Pressable style={styles.wa} onPress={() => Linking.openURL(wa)}>
            <Text style={styles.waText}>Chat on WhatsApp</Text>
          </Pressable>
          <Pressable
            style={styles.map}
            onPress={() =>
              Linking.openURL(
                `https://www.google.com/maps/search/?api=1&query=${listing.lat},${listing.lng}`
              )
            }
          >
            <Text style={styles.mapText}>Open location in Maps</Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.spec}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { width: "100%", height: 240, backgroundColor: theme.border },
  body: { padding: 16, gap: 8 },
  verified: {
    backgroundColor: theme.goldSoft,
    borderColor: theme.gold,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  verifiedText: { color: theme.goldDark, fontWeight: "700", fontSize: 12 },
  unverified: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 10,
  },
  unverifiedText: { color: theme.muted, fontSize: 12, lineHeight: 17 },
  price: { fontSize: 26, fontWeight: "800", color: theme.navy, marginTop: 4 },
  title: { fontSize: 17, fontWeight: "700", color: theme.text },
  meta: { color: theme.muted, fontSize: 13 },
  specs: { flexDirection: "row", gap: 10, marginTop: 8 },
  spec: {
    flex: 1,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 10,
  },
  specLabel: { fontSize: 11, color: theme.muted },
  specValue: { fontSize: 15, fontWeight: "700", color: theme.navy },
  desc: { marginTop: 8, lineHeight: 21, color: theme.text },
  feature: { color: theme.text, fontSize: 13 },
  wa: {
    marginTop: 16,
    backgroundColor: theme.whatsapp,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  waText: { color: "#fff", fontWeight: "800" },
  map: {
    backgroundColor: theme.navy,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  mapText: { color: "#fff", fontWeight: "700" },
});
