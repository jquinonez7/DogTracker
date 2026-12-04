import { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView, Alert, StyleSheet } from "react-native";
import { getUserEmail, nameFromEmail } from "../utils/api";
import { colors } from "../utils/theme";
import icons from "../utils/barIcons";

// The signed-in person's info, opened from the profile icon in the bottom bar.
export default function AccountScreen({ dogs, onLogout }) {
  const [email, setEmail] = useState("");

  useEffect(() => {
    getUserEmail().then(setEmail);
  }, []);

  const confirmLogout = () =>
    Alert.alert("Log out?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: onLogout },
    ]);

  const rows = [
    { label: "Email", value: email },
    { label: `Dogs (${dogs.length})`, value: dogs.map((dog) => dog.name).join(", ") || "None yet" },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Profile</Text>

      <View style={styles.avatar}>
        <Image source={icons.account} style={styles.avatarIcon} />
      </View>
      <Text style={styles.name}>{nameFromEmail(email)}</Text>

      <View style={styles.card}>
        {rows.map((row, index) => (
          <View key={row.label} style={[styles.row, index > 0 && styles.divider]}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={confirmLogout}>
        <Text style={styles.buttonText}>Log out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { paddingTop: 66, paddingHorizontal: 22, paddingBottom: 130 },
  title: { fontSize: 30, fontWeight: "800", color: colors.text },
  avatar: { alignSelf: "center", width: 104, height: 104, borderRadius: 52, backgroundColor: colors.green, alignItems: "center", justifyContent: "center", marginTop: 28 },
  avatarIcon: { width: 58, height: 58 },
  name: { textAlign: "center", fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 14 },
  card: { backgroundColor: "#fff", borderRadius: 22, paddingHorizontal: 18, marginTop: 24 },
  row: { paddingVertical: 16 },
  divider: { borderTopWidth: 1, borderTopColor: "#EEE" },
  label: { fontSize: 12, fontWeight: "700", color: colors.muted },
  value: { fontSize: 16, color: colors.text, marginTop: 4 },
  button: { backgroundColor: "#C94550", borderRadius: 30, padding: 18, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
