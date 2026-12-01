import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { getApiUrl, setApiUrl } from "../../lib/api";
import { theme } from "../../lib/theme";

export default function SettingsScreen() {
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Sahihi server address</Text>
      <TextInput
        value={url}
        onChangeText={(v) => {
          setUrl(v);
          setSaved(false);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        placeholder="http://192.168.1.20:3000"
      />
      <Text style={styles.help}>
        While testing, this is your computer&apos;s address on the same Wi‑Fi
        (the web app must be running with `npm run dev -- -H 0.0.0.0`). Once the
        site is live, use https://sahihihomes.co.tz.
      </Text>
      <Pressable
        style={styles.btn}
        onPress={async () => {
          await setApiUrl(url);
          setSaved(true);
        }}
      >
        <Text style={styles.btnText}>{saved ? "Saved ✓" : "Save"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 10, backgroundColor: theme.bg },
  label: { fontWeight: "700", color: theme.navy },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    backgroundColor: theme.card,
  },
  help: { color: theme.muted, fontSize: 12, lineHeight: 18 },
  btn: {
    backgroundColor: theme.navy,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
