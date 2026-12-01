import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { polygonAreaSqm, toGeoJsonPolygon, type Beacon } from "../../lib/geo";
import { theme } from "../../lib/theme";

const DRAFT_KEY = "sahihi_verifier_draft_v1";

interface Draft {
  reference: string;
  notes: string;
  beacons: Beacon[];
  photos: string[];
}

const EMPTY: Draft = { reference: "", notes: "", beacons: [], photos: [] };

export default function VerifierScreen() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [locating, setLocating] = useState(false);

  // Offline-first: the draft lives on the phone and is restored on next launch.
  useEffect(() => {
    AsyncStorage.getItem(DRAFT_KEY).then((raw) => {
      if (raw) setDraft(JSON.parse(raw));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft, loaded]);

  async function dropBeacon() {
    setLocating(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        Alert.alert("Location needed", "Allow location access to record plot beacons.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      setDraft((d) => ({
        ...d,
        beacons: [
          ...d.beacons,
          {
            lat: Number(pos.coords.latitude.toFixed(7)),
            lng: Number(pos.coords.longitude.toFixed(7)),
            accuracy: pos.coords.accuracy ?? null,
            at: new Date().toISOString(),
          },
        ],
      }));
    } catch {
      Alert.alert("No GPS fix", "Move to open sky and try again.");
    } finally {
      setLocating(false);
    }
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (perm.status !== "granted") {
      Alert.alert("Camera needed", "Allow camera access to capture site photos.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!res.canceled && res.assets[0]) {
      const uri = res.assets[0].uri;
      setDraft((d) => ({ ...d, photos: [...d.photos, uri] }));
    }
  }

  const area = polygonAreaSqm(draft.beacons);
  const geojson =
    draft.beacons.length >= 3
      ? JSON.stringify(toGeoJsonPolygon(draft.beacons))
      : null;
  const worstAccuracy = draft.beacons.reduce(
    (m, b) => Math.max(m, b.accuracy ?? 0),
    0
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.intro}>
        Walk the plot boundary and drop a beacon at each corner. Everything is
        saved on this phone, so it works with no signal.
      </Text>

      <Text style={styles.label}>Listing reference</Text>
      <TextInput
        value={draft.reference}
        onChangeText={(reference) => setDraft((d) => ({ ...d, reference }))}
        placeholder="e.g. SH-ZNZ006"
        autoCapitalize="characters"
        style={styles.input}
      />

      <Text style={styles.label}>Boundary beacons ({draft.beacons.length})</Text>
      <Pressable style={styles.primary} onPress={dropBeacon} disabled={locating}>
        <Text style={styles.primaryText}>
          {locating ? "Getting GPS fix…" : "Drop beacon at my location"}
        </Text>
      </Pressable>

      {draft.beacons.map((b, i) => (
        <View key={b.at} style={styles.beacon}>
          <Text style={styles.beaconText}>
            #{i + 1} · {b.lat.toFixed(6)}, {b.lng.toFixed(6)}
            {b.accuracy != null ? ` · ±${Math.round(b.accuracy)}m` : ""}
          </Text>
          <Pressable
            onPress={() =>
              setDraft((d) => ({
                ...d,
                beacons: d.beacons.filter((_, idx) => idx !== i),
              }))
            }
          >
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      ))}

      {draft.beacons.length >= 3 && (
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>
            Measured area ≈ {Math.round(area).toLocaleString()} m²
          </Text>
          {worstAccuracy > 8 && (
            <Text style={styles.warn}>
              GPS accuracy is ±{Math.round(worstAccuracy)}m on at least one
              corner. Re-drop it in open sky for a reliable measurement.
            </Text>
          )}
          <Text selectable style={styles.geojson}>
            {geojson}
          </Text>
        </View>
      )}

      <Text style={styles.label}>Site photos ({draft.photos.length})</Text>
      <Pressable style={styles.secondary} onPress={takePhoto}>
        <Text style={styles.secondaryText}>Take photo</Text>
      </Pressable>
      <View style={styles.photos}>
        {draft.photos.map((uri) => (
          <Image key={uri} source={{ uri }} style={styles.photo} />
        ))}
      </View>

      <Text style={styles.label}>Notes</Text>
      <TextInput
        value={draft.notes}
        onChangeText={(notes) => setDraft((d) => ({ ...d, notes }))}
        placeholder="Beacons present? Boundary disputes? Access road?"
        multiline
        style={[styles.input, { height: 90, textAlignVertical: "top", paddingTop: 10 }]}
      />

      <Pressable
        style={styles.clear}
        onPress={() =>
          Alert.alert("Clear draft?", "This removes all beacons, photos and notes.", [
            { text: "Cancel", style: "cancel" },
            { text: "Clear", style: "destructive", onPress: () => setDraft(EMPTY) },
          ])
        }
      >
        <Text style={styles.clearText}>Clear draft</Text>
      </Pressable>

      <Text style={styles.footnote}>
        Uploading drafts to the audit queue comes once the live Supabase
        backend is connected. Until then, copy the GeoJSON above into the
        listing.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10, paddingBottom: 60 },
  intro: { color: theme.muted, fontSize: 13, lineHeight: 19 },
  label: { fontWeight: "700", color: theme.navy, marginTop: 8 },
  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    backgroundColor: theme.card,
  },
  primary: {
    backgroundColor: theme.navy,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "800" },
  secondary: {
    borderColor: theme.navy,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryText: { color: theme.navy, fontWeight: "700" },
  beacon: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    padding: 10,
  },
  beaconText: { fontSize: 12, color: theme.text },
  remove: { color: theme.danger, fontSize: 12, fontWeight: "700" },
  summary: {
    backgroundColor: theme.goldSoft,
    borderColor: theme.gold,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  summaryTitle: { fontWeight: "800", color: theme.goldDark },
  warn: { color: theme.danger, fontSize: 12, lineHeight: 17 },
  geojson: { fontSize: 10, color: theme.text, fontFamily: "monospace" },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photo: { width: 96, height: 96, borderRadius: 10, backgroundColor: theme.border },
  clear: { alignItems: "center", paddingVertical: 12 },
  clearText: { color: theme.danger, fontWeight: "700" },
  footnote: { color: theme.muted, fontSize: 11, lineHeight: 16 },
});
