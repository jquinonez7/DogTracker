import { StyleSheet } from "react-native";

export default StyleSheet.create({
  screen: { flex: 1, width: "100%" },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 20 },
  input: { borderBottomWidth: 1, borderBottomColor: "#AEB5BF", paddingVertical: 10, marginBottom: 16 },
  button: { backgroundColor: "#65b5ff", borderRadius: 25, padding: 14, alignItems: "center", marginBottom: 12 },
  buttonText: { color: "#fff", fontWeight: "600" },
  link: { color: "#2B83B3", paddingVertical: 8, paddingHorizontal: 6 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  rowText: { flex: 1, fontSize: 16 },
});