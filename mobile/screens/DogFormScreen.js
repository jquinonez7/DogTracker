import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Keyboard, Platform, StyleSheet,
} from "react-native";
import { colors } from "../utils/theme";
import DateTimePicker from "@react-native-community/datetimepicker";

// Birthdays are stored as "YYYY-MM-DD". Build and read them in local time so the day never shifts.
const toDate = (text) => {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const toText = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

export default function DogFormScreen({ dog, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: dog?.name ?? "",
    breed: dog?.breed ?? "",
    sex: dog?.sex ?? "",
    dob: dog?.dob ?? "",
    notes: dog?.notes ?? "",
  });
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const birthday = form.dob ? toDate(form.dob) : new Date();

  function toggleDatePicker() {
    Keyboard.dismiss();
    setShowDatePicker((shown) => !shown);
  }

  function changeDate(event, date) {
    // Android shows a popup that closes itself; iOS stays open until Done.
    if (Platform.OS === "android") setShowDatePicker(false);
    if (event.type === "set" && date) set("dob")(toText(date));
  }

  function finishDate() {
    set("dob")(toText(birthday));
    setShowDatePicker(false);
  }

  function submit() {
    const { dob, ...values } = form;
    if (!values.name.trim()) return Alert.alert("Name is required");
    const cleaned = { ...values, name: values.name.trim(), breed: values.breed.trim() };
    onSave(dob ? { ...cleaned, dob } : cleaned);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{dog ? "Edit dog" : "Add a dog"}</Text>
      <TextInput style={styles.input} placeholder="Name" value={form.name} onChangeText={set("name")} />
      <TextInput style={styles.input} placeholder="Breed" value={form.breed} onChangeText={set("breed")} />
      <View style={styles.row}>
        {["Male", "Female"].map((sex) => (
          <TouchableOpacity key={sex} style={[styles.choice, form.sex === sex && styles.chosen]}
            onPress={() => set("sex")(sex)}>
            <Text style={[styles.choiceText, form.sex === sex && styles.white]}>{sex}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.input} onPress={toggleDatePicker} accessibilityLabel="Birthday">
        <Text style={form.dob ? styles.dateText : styles.placeholder}>
          {form.dob
            ? birthday.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
            : "Birthday"}
        </Text>
      </TouchableOpacity>
      {showDatePicker && (
        <View style={Platform.OS === "ios" && styles.picker}>
          <DateTimePicker value={birthday} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"}
            maximumDate={new Date()} onChange={changeDate} themeVariant="light" />
          {Platform.OS === "ios" && (
            <TouchableOpacity onPress={finishDate}>
              <Text style={styles.done}>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <TextInput style={styles.input} placeholder="Notes" value={form.notes} onChangeText={set("notes")} />
      <TouchableOpacity style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>Save</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onCancel}>
        <Text style={styles.cancel}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { paddingTop: 74, paddingHorizontal: 22, paddingBottom: 130 },
  title: { fontSize: 30, fontWeight: "800", color: colors.text, marginBottom: 20 },
  input: { backgroundColor: "#fff", borderRadius: 16, padding: 15, marginBottom: 12 },
  dateText: { color: colors.text },
  placeholder: { color: "#C4C4C6" },
  picker: { backgroundColor: "#fff", borderRadius: 16, marginBottom: 12, paddingBottom: 6 },
  done: { textAlign: "center", color: colors.green, fontWeight: "700", padding: 10 },
  row: { flexDirection: "row", gap: 10, marginBottom: 12 },
  choice: { backgroundColor: "#fff", borderRadius: 22, paddingHorizontal: 22, paddingVertical: 11 },
  chosen: { backgroundColor: colors.orange },
  choiceText: { fontWeight: "600", color: colors.text },
  white: { color: "#fff" },
  button: { backgroundColor: colors.green, borderRadius: 30, padding: 18, alignItems: "center", marginTop: 12 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  cancel: { textAlign: "center", color: colors.muted, padding: 16 },
});
