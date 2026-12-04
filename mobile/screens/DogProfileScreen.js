import { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView, Alert, StyleSheet } from "react-native";
import { listLogs } from "../utils/api";
import { colors } from "../utils/theme";
import { ageText, dogImage } from "../utils/dogs";

const TILES = [
  { kind: "food", color: "#E8912D", tint: "#FDF1E0" },
  { kind: "water", color: "#2F8C9A", tint: "#E8F3FD" },
  { kind: "walk", color: "#459B72", tint: "#E7F3EC" },
  { kind: "meds", color: "#E85A2D", tint: "#FCEBEA" },
];

export default function DogProfileScreen({ dog, onBack, onEdit, onDelete, onOpenLogs, onLogout }) {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    listLogs(dog.id)
      .then(setLogs)
      .catch((error) => (error.status === 401 ? onLogout() : Alert.alert(error.message)));
  }, [dog.id]);

  const today = new Date().toDateString();
  const countToday = (kind) =>
    logs.filter(
      (log) =>
        log.kind === kind && new Date(log.created_at.slice(0, 19) + "Z").toDateString() === today
    ).length;

  const confirmDelete = () =>
    Alert.alert("Delete dog?", dog.name, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete },
    ]);

  const openMenu = () =>
    Alert.alert(dog.name, undefined, [
      { text: "Edit", onPress: onEdit },
      { text: "Delete", style: "destructive", onPress: confirmDelete },
      { text: "Cancel", style: "cancel" },
    ]);

  const pills = [
    { text: ageText(dog.dob), color: colors.orange },
    { text: dog.sex, color: colors.green },
  ].filter((pill) => pill.text);

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} hitSlop={15} accessibilityLabel="Back">
            <Text style={styles.icon}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={openMenu} hitSlop={15} accessibilityLabel="Edit or delete">
            <Text style={styles.icon}>⋯</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.bigName} numberOfLines={1} adjustsFontSizeToFit>{dog.name}</Text>
        <Image source={dogImage(dog)} style={[styles.photo, dog.avatar_url && styles.rounded]} />
      </View>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.sheetContent}>
          <Text style={styles.name}>
            {dog.name}
            {dog.breed ? <Text style={styles.breed}>   ({dog.breed})</Text> : null}
          </Text>

          {pills.length > 0 && (
            <View style={styles.pills}>
              {pills.map((pill) => (
                <Text key={pill.text} style={[styles.pill, { backgroundColor: pill.color }]}>{pill.text}</Text>
              ))}
            </View>
          )}

          {dog.notes ? <Text style={styles.notes}>{dog.notes}</Text> : null}

          <Text style={styles.section}>Today</Text>
          <View style={styles.tiles}>
            {TILES.map((tile) => (
              <TouchableOpacity key={tile.kind} style={[styles.tile, { backgroundColor: tile.tint }]}
                onPress={onOpenLogs}>
                <View style={[styles.dot, { backgroundColor: tile.color }]} />
                <Text style={styles.tileText}>{countToday(tile.kind)} {tile.kind}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={onOpenLogs}>
            <Text style={styles.buttonText}>Open care log</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sky },
  hero: { paddingTop: 60, alignItems: "center" },
  topBar: { alignSelf: "stretch", flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 22 },
  icon: { color: colors.brown, fontSize: 34, fontWeight: "700" },
  bigName: { width: "90%", textAlign: "center", color: colors.brown, fontSize: 64, fontWeight: "800" },
  photo: { width: 290, height: 290 },
  rounded: { borderRadius: 30, marginBottom: 12 },
  sheet: { flex: 1, backgroundColor: "#fff", borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  sheetContent: { padding: 22, paddingBottom: 130 },
  name: { fontSize: 26, fontWeight: "700", color: colors.text },
  breed: { fontSize: 18, fontWeight: "400" },
  pills: { flexDirection: "row", gap: 8, marginTop: 12 },
  pill: { color: "#fff", fontWeight: "600", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 15, overflow: "hidden" },
  notes: { color: colors.text, marginTop: 14 },
  section: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 20, marginBottom: 10 },
  tiles: { flexDirection: "row", gap: 10 },
  tile: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  dot: { width: 14, height: 14, borderRadius: 7 },
  tileText: { fontSize: 12, fontWeight: "600", color: colors.text, marginTop: 8 },
  button: { backgroundColor: colors.green, borderRadius: 30, padding: 18, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
