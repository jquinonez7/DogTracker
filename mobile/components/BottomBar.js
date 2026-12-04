import { View, Image, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../utils/theme";
import icons from "../utils/barIcons";

// The one bottom bar shared by every dog screen.
export default function BottomBar({ active, onHome, onLogs, onAccount }) {
  const items = [
    { key: "home", label: "Home", onPress: onHome },
    { key: "logs", label: "Care log", onPress: onLogs },
    { key: "account", label: "My profile", onPress: onAccount },
  ];

  return (
    <View style={styles.bar}>
      {items.map((item) => (
        <TouchableOpacity key={item.key} style={[styles.tab, active === item.key && styles.active]}
          onPress={item.onPress} accessibilityLabel={item.label}>
          <Image source={icons[item.key]} style={styles.icon} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", left: 16, right: 16, bottom: 26, flexDirection: "row", justifyContent: "space-around", alignItems: "center", backgroundColor: colors.green, borderRadius: 34, paddingVertical: 10 },
  tab: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  active: { backgroundColor: colors.orange },
  icon: { width: 26, height: 26 },
});
