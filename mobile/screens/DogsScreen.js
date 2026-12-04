import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert } from "react-native";
import { listDogs, getDog, createDog, updateDog, deleteDog } from "../utils/api";
import styles from "../utils/styles";
import LogsScreen from "./LogsScreen";

export default function DogsScreen({ onLogout }) {
  const [dogs, setDogs] = useState([]);
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);

  async function run(action) {
    try {
      await action();
    } catch (error) {
      if (error.status === 401) onLogout();
      else Alert.alert(error.message);
    }
  }

  const refresh = async () => setDogs(await listDogs());

  useEffect(() => {
    run(refresh);
  }, []);

  function clearForm() {
    setName("");
    setBreed("");
    setEditingId(null);
  }

  const save = () =>
    run(async () => {
      if (!name.trim()) return Alert.alert("Name is required");
      const dog = { name: name.trim(), breed: breed.trim() };
      if (editingId) await updateDog(editingId, dog);
      else await createDog(dog);
      clearForm();
      await refresh();
    });

  const edit = (id) =>
    run(async () => {
      const dog = await getDog(id);
      setEditingId(dog.id);
      setName(dog.name);
      setBreed(dog.breed ?? "");
    });

  const remove = (id) =>
    run(async () => {
      await deleteDog(id);
      if (id === editingId) clearForm();
      await refresh();
    });

  if (selected) {
    return <LogsScreen dog={selected} onBack={() => setSelected(null)} onLogout={onLogout} />;
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My Dogs</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Breed" value={breed} onChangeText={setBreed} />
      <TouchableOpacity style={styles.button} onPress={save}>
        <Text style={styles.buttonText}>{editingId ? "Save Changes" : "Add Dog"}</Text>
      </TouchableOpacity>

      <FlatList
        data={dogs}
        keyExtractor={(dog) => String(dog.id)}
        ListEmptyComponent={<Text>No dogs yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>
              {item.name}{item.breed ? ` (${item.breed})` : ""}
            </Text>
            <TouchableOpacity onPress={() => setSelected(item)}>
              <Text style={styles.link}>Logs</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => edit(item.id)}>
              <Text style={styles.link}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Alert.alert("Delete dog?", item.name, [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => remove(item.id) },
                ])
              }
            >
              <Text style={styles.link}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity onPress={onLogout}>
        <Text style={styles.link}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}