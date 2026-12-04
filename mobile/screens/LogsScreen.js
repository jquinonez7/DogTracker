import { useEffect, useState } from "react";
import {
  View, Text, TextInput, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert,
  Modal, KeyboardAvoidingView, StyleSheet,
} from "react-native";
import { listLogs, createLog, deleteLog } from "../utils/api";
import { colors } from "../utils/theme";
import { dogImage } from "../utils/dogs";
import icons from "../utils/barIcons";

const KINDS = {
  food: { label: "Food", color: "#E8912D" },
  water: { label: "Water", color: "#2F8C9A" },
  walk: { label: "Walk", color: "#459B72" },
  potty: { label: "Potty", color: "#8A6D4B" },
  sleep: { label: "Sleep", color: "#6B6FB5" },
  meds: { label: "Medicine", color: "#E85A2D" },
  symptom: { label: "Symptom", color: "#C94550" },
};

const TABS = [
  { key: "today", label: "Today", title: "Logged Today" },
  { key: "earlier", label: "Earlier", title: "Earlier" },
  { key: "all", label: "All", title: "All Logs" },
];

const logDate = (log) => new Date(log.created_at.slice(0, 19) + "Z");

const timeText = (date) => date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

function dayText(date) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === new Date().toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function LogsScreen({ dog, dogs, onSelectDog, onLogout }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("today");
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");

  async function run(action) {
    try {
      await action();
    } catch (error) {
      if (error.status === 401) onLogout();
      else Alert.alert(error.message);
    }
  }

  const refresh = async () => setLogs(await listLogs(dog.id));

  useEffect(() => {
    run(refresh).finally(() => setLoading(false));
  }, []);

  function add(kind) {
    if (saving) return;
    setSaving(true);
    run(async () => {
      await createLog(dog.id, { kind, note: note.trim() || null });
      setNote("");
      setAdding(false);
      setTab("today");
      await refresh();
    }).finally(() => setSaving(false));
  }

  const remove = (id) =>
    run(async () => {
      await deleteLog(dog.id, id);
      await refresh();
    });

  const openLog = (log) =>
    Alert.alert(
      KINDS[log.kind]?.label ?? log.kind,
      [logDate(log).toLocaleString(), log.note].filter(Boolean).join("\n\n"),
      [
        { text: "Delete", style: "destructive", onPress: () => remove(log.id) },
        { text: "Close", style: "cancel" },
      ]
    );

  const switchDog = () =>
    Alert.alert("Switch dog", undefined, [
      ...dogs.map((item) => ({ text: item.name, onPress: () => onSelectDog(item) })),
      { text: "Cancel", style: "cancel" },
    ]);

  const today = new Date().toDateString();
  const shown = logs
    .filter((log) => tab === "all" || (logDate(log).toDateString() === today) === (tab === "today"))
    .sort((a, b) => logDate(b) - logDate(a));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.switcher} onPress={switchDog} accessibilityLabel="Switch dog">
            <Image source={dogImage(dog)} style={styles.avatar} />
            <Text style={styles.down}>⌄</Text>
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.title}>Care Log</Text>
            <Text style={styles.subtitle}>{dog.name}'s health at a glance</Text>
          </View>
        </View>

        <View style={styles.topTabs}>
          {TABS.map((item) => (
            <TouchableOpacity key={item.key} style={[styles.topTab, tab === item.key && styles.topTabActive]}
              onPress={() => setTab(item.key)}>
              <Text style={[styles.topTabText, tab === item.key && styles.dark]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.section}>{TABS.find((item) => item.key === tab).title}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{shown.length}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.green} style={{ marginTop: 30 }} />
        ) : shown.length === 0 ? (
          <Text style={styles.empty}>Nothing here yet.</Text>
        ) : (
          shown.map((log, index) => {
            const kind = KINDS[log.kind] ?? { label: log.kind, color: colors.green };
            const date = logDate(log);
            return (
              <View key={log.id} style={styles.entry}>
                <View style={styles.timeline}>
                  <Text style={[styles.time, { color: kind.color }]}>{timeText(date)}</Text>
                  <Text style={styles.day}>{dayText(date)}</Text>
                  {index < shown.length - 1 && <View style={styles.line} />}
                </View>
                <View style={styles.cardWrap}>
                  <TouchableOpacity style={styles.card} onPress={() => openLog(log)}>
                    <View style={[styles.dot, { backgroundColor: kind.color }]} />
                    <View style={styles.cardText}>
                      <Text style={styles.cardTitle}>{kind.label}</Text>
                      <Text style={[styles.cardNote, { color: kind.color }]} numberOfLines={1}>
                        {log.note || "No note"}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity style={styles.addButton} onPress={() => setAdding(true)}>
        <Image source={icons.add} style={styles.addIcon} />
        <Text style={styles.addText}>Add Log</Text>
      </TouchableOpacity>

      <Modal visible={adding} transparent animationType="slide" onRequestClose={() => setAdding(false)}>
        <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
          <TouchableOpacity style={styles.flex} onPress={() => setAdding(false)} accessibilityLabel="Close" />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Add a log</Text>
            <TextInput style={styles.input} placeholder="Note (optional)" value={note} onChangeText={setNote} />
            <Text style={styles.hint}>Tap one to save</Text>
            <View style={styles.choices}>
              {Object.entries(KINDS).map(([key, kind]) => (
                <TouchableOpacity key={key} style={[styles.choice, { borderColor: kind.color }]}
                  onPress={() => add(key)} disabled={saving}>
                  <Text style={styles.choiceText}>{kind.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={() => setAdding(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const INK = "#1F1F1F";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FEFDF2" },
  flex: { flex: 1 },
  content: { paddingTop: 66, paddingHorizontal: 20, paddingBottom: 190 },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  switcher: { flexDirection: "row", alignItems: "center", gap: 4 },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: INK },
  down: { fontSize: 20, fontWeight: "800", color: INK, marginTop: -8 },
  headerText: { flex: 1 },
  title: { fontSize: 20, fontWeight: "800", color: INK },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },
  topTabs: { flexDirection: "row", marginTop: 22 },
  topTab: { flex: 1, alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#DDD" },
  topTabActive: { borderBottomWidth: 2, borderBottomColor: INK },
  topTabText: { color: colors.muted, fontWeight: "600" },
  dark: { color: INK },
  sectionRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 20, marginBottom: 14 },
  section: { fontSize: 18, fontWeight: "800", color: INK },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  empty: { color: colors.muted, textAlign: "center", marginTop: 30 },
  entry: { flexDirection: "row" },
  timeline: { width: 76, alignItems: "center", paddingTop: 14 },
  time: { fontSize: 12, fontWeight: "800" },
  day: { fontSize: 11, color: colors.muted, marginTop: 2, textAlign: "center" },
  line: { flex: 1, width: 2, backgroundColor: INK, marginTop: 6, marginBottom: -10 },
  cardWrap: { flex: 1, paddingBottom: 14, paddingLeft: 6 },
  card: { flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: INK, borderRadius: 18, padding: 12, gap: 12 },
  dot: { width: 14, height: 14, borderRadius: 7, marginLeft: 4 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "800", color: INK },
  cardNote: { fontSize: 12, fontWeight: "600", marginTop: 3 },
  chevron: { fontSize: 28, fontWeight: "700", color: INK },
  addButton: { flexDirection: "row", alignItems: "center", gap: 8, position: "absolute", right: 20, bottom: 112, backgroundColor: "#459B72", borderWidth: 2, borderColor: INK, borderRadius: 28, paddingHorizontal: 22, paddingVertical: 14 },
  addIcon: { width: 16, height: 16 },
  addText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { backgroundColor: "#FEFDF2", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 34 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: INK, marginBottom: 14 },
  input: { backgroundColor: "#fff", borderWidth: 2, borderColor: INK, borderRadius: 14, padding: 14 },
  hint: { color: colors.muted, marginTop: 14, marginBottom: 10 },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  choice: { backgroundColor: "#fff", borderWidth: 2, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 10 },
  choiceText: { fontWeight: "700", color: INK },
  cancel: { textAlign: "center", color: colors.muted, paddingTop: 18 },
});
