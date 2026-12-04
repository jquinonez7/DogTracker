import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert } from "react-native";
import { listLogs, createLog, deleteLog } from "../utils/api";
import styles from "../utils/styles";

const KINDS = ["food", "water", "walk", "potty", "sleep", "meds", "symptom"];

export default function LogsScreen({ dog, onBack, onLogout }) {
  const [logs, setLogs] = useState([]);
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
    run(refresh);
  }, []);

  const add = (kind) =>
    run(async () => {
      await createLog(dog.id, { kind, note: note.trim() || null });
      setNote("");
      await refresh();
    });

  const remove = (id) =>
    run(async () => {
      await deleteLog(dog.id, id);
      await refresh();
    });

  return (
    <View style={styles.screen}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.link}>Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{dog.name}'s Logs</Text>
      <TextInput style={styles.input} placeholder="Note (optional)" value={note} onChangeText={setNote} />
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {KINDS.map((kind) => (
          <TouchableOpacity key={kind} onPress={() => add(kind)}>
            <Text style={styles.link}>+ {kind}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={logs}
        keyExtractor={(log) => String(log.id)}
        ListEmptyComponent={<Text>No logs yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>
              {item.kind}{item.note ? `: ${item.note}` : ""}{"\n"}
              {new Date(item.created_at.slice(0, 19) + "Z").toLocaleString()}
            </Text>
            <TouchableOpacity onPress={() => remove(item.id)}>
              <Text style={styles.link}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}