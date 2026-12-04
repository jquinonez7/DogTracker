import { useEffect, useState } from "react";
import {
  View, Text, TextInput, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert, StyleSheet,
} from "react-native";
import { getUserName } from "../utils/api";
import { colors } from "../utils/theme";
import { ageText, dogImage } from "../utils/dogs";
import icons from "../utils/barIcons";

export default function HomeScreen({ dogs, loading, onOpenDog, onOpenLogs, onAddDog, onLogout }) {
  const [userName, setUserName] = useState("");
  const [breed, setBreed] = useState(null);
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getUserName().then(setUserName);
  }, []);

  const breeds = [...new Set(dogs.map((dog) => dog.breed).filter(Boolean))];
  const activeBreed = breeds.includes(breed) ? breed : null;
  const shown = dogs.filter(
    (dog) =>
      (!activeBreed || dog.breed === activeBreed) &&
      dog.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function toggleSearch() {
    setSearching(!searching);
    setSearch("");
  }

  const logCare = () => (dogs.length ? onOpenLogs(dogs[0]) : onAddDog());

  const confirmLogout = () =>
    Alert.alert("Log out?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: onLogout },
    ]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.hello}>Hello there,</Text>
        <Text style={styles.subtitle}>Daily care for your best friends</Text>

        {searching && (
          <TextInput style={styles.search} placeholder="Search by name" value={search}
            onChangeText={setSearch} autoFocus />
        )}

        {dogs.length > 0 && (
          <TouchableOpacity style={styles.logButton} onPress={logCare}>
            <Text style={styles.logButtonText}>Log care</Text>
          </TouchableOpacity>
        )}


        <View style={styles.sectionRow}>
          <Text style={styles.section}>My Dogs</Text>
          <TouchableOpacity onPress={onAddDog}>
            <Text style={styles.more}>Add new</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.green} style={{ marginTop: 20 }} />
        ) : shown.length === 0 ? (
          <Text style={styles.empty}>
            {dogs.length ? "No dogs match." : "No dogs yet. Tap Add Dog to add your first one."}
          </Text>
        ) : (
          <View style={styles.grid}>
            {shown.map((dog) => (
              <TouchableOpacity key={dog.id} style={styles.card} onPress={() => onOpenDog(dog)}>
                <View style={styles.cardImageBox}>
                  <Image source={dogImage(dog)} style={styles.cardImage} />
                </View>
                <TouchableOpacity style={styles.cardButton} onPress={() => onOpenLogs(dog)}
                  accessibilityLabel={`Care log for ${dog.name}`}>
                  <Image source={icons.logs} style={styles.cardIcon} />
                </TouchableOpacity>
                <View style={styles.cardRow}>
                  <Text style={styles.cardName} numberOfLines={1}>{dog.name}</Text>
                  <Text style={styles.cardAge}>{ageText(dog.dob)}</Text>
                </View>
                <Text style={styles.cardBreed} numberOfLines={1}>{dog.breed || "Good dog"}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.addButton} onPress={onAddDog}>
        <Image source={icons.add} style={styles.addIcon} />
        <Text style={styles.addText}>Add Dog</Text>
      </TouchableOpacity>

      <View style={styles.tabBar}>
        <View style={[styles.tab, styles.orange]}><Text style={styles.tabIcon}>🏠</Text></View>
        <TouchableOpacity style={styles.tab} onPress={logCare} accessibilityLabel="Care log">
          <Text style={styles.tabIcon}>📋</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab} onPress={onAddDog} accessibilityLabel="Add a dog">
          <Text style={styles.tabIcon}>➕</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab} onPress={confirmLogout} accessibilityLabel="Account">
          <Text style={styles.tabIcon}>👤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { paddingTop: 66, paddingHorizontal: 22, paddingBottom: 190 },
  addButton: { flexDirection: "row", alignItems: "center", gap: 8, position: "absolute", right: 20, bottom: 112, backgroundColor: "#459B72", borderWidth: 2, borderColor: "#1F1F1F", borderRadius: 28, paddingHorizontal: 22, paddingVertical: 14 },
  addIcon: { width: 16, height: 16 },
  addText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  cardIcon: { width: 22, height: 22, tintColor: colors.green },
  orange: { backgroundColor: colors.orange },
  white: { color: "#fff" },
  hello: { fontSize: 30, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 2 },
  search: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 14 },
  logButton: { backgroundColor: colors.green, borderRadius: 30, padding: 18, alignItems: "center", marginTop: 18 },
  logButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  section: { fontSize: 19, fontWeight: "700", color: colors.text, marginTop: 22, marginBottom: 12 },
  more: { color: colors.muted, marginBottom: 13 },
  chips: { gap: 10 },
  chip: { backgroundColor: "#fff", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 11 },
  chipText: { fontWeight: "600", color: colors.text },
  empty: { color: colors.muted, textAlign: "center", marginTop: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  card: { width: "48%", backgroundColor: "#fff", borderRadius: 22, padding: 8, paddingBottom: 12 },
  cardImageBox: { width: "100%", aspectRatio: 1, borderRadius: 16, overflow: "hidden" },
  cardImage: { width: "100%", height: "100%" },
  cardButton: { position: "absolute", top: 14, right: 14, width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  cardRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, paddingHorizontal: 4 },
  cardName: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text },
  cardAge: { color: colors.orange, fontWeight: "800" },
  cardBreed: { color: colors.muted, fontSize: 12, marginTop: 3, paddingHorizontal: 4 },
  tabBar: { position: "absolute", left: 16, right: 16, bottom: 26, flexDirection: "row", justifyContent: "space-around", alignItems: "center", backgroundColor: colors.green, borderRadius: 34, paddingVertical: 10 },
  tab: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  tabIcon: { fontSize: 21 },
});
