import { Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { theme } from "../../lib/theme";

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Text style={{ fontSize: 18, color }}>{glyph}</Text>;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.navy },
        headerTintColor: "#fff",
        tabBarActiveTintColor: theme.navy,
        tabBarInactiveTintColor: theme.muted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Sahihi Homes", tabBarLabel: "Browse", tabBarIcon: icon("⌂") }}
      />
      <Tabs.Screen
        name="verifier"
        options={{ title: "Field Verifier", tabBarLabel: "Verifier", tabBarIcon: icon("⌖") }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "Settings", tabBarLabel: "Settings", tabBarIcon: icon("⚙") }}
      />
    </Tabs>
  );
}
