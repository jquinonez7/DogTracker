import { useEffect, useState } from "react";
import { View, Alert, StyleSheet } from "react-native";
import { listDogs, getDog, createDog, updateDog, deleteDog } from "../utils/api";
import HomeScreen from "./HomeScreen";
import DogProfileScreen from "./DogProfileScreen";
import DogFormScreen from "./DogFormScreen";
import LogsScreen from "./LogsScreen";
import AccountScreen from "./AccountScreen";
import BottomBar from "../components/BottomBar";

// Loads the user's dogs and decides which dog screen to show.
export default function DogsScreen({ onLogout }) {
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState({ name: "home" });

  const dog = dogs.find((item) => item.id === view.dogId);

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
    run(refresh).finally(() => setLoading(false));
  }, []);

  // The last dog opened stays selected, so the bottom bar knows whose care log to show.
  const goHome = () => setView((current) => ({ name: "home", dogId: current.dogId }));
  const addDog = () => setView((current) => ({ name: "form", dogId: current.dogId }));
  const openDog = (item) => setView({ name: "profile", dogId: item.id });
  const openLogs = (item) => setView({ name: "logs", dogId: item.id });
  const openAccount = () => setView((current) => ({ name: "account", dogId: current.dogId }));

  const openEdit = () =>
    run(async () => {
      setView({ name: "form", dogId: dog.id, editing: await getDog(dog.id) });
    });

  const save = (values) =>
    run(async () => {
      const saved = view.editing
        ? await updateDog(view.editing.id, values)
        : await createDog(values);
      await refresh();
      openDog(saved);
    });

  const remove = () =>
    run(async () => {
      await deleteDog(dog.id);
      goHome();
      await refresh();
    });

  const selected = dog ?? dogs[0];

  function renderScreen() {
    if (view.name === "account") {
      return <AccountScreen dogs={dogs} onLogout={onLogout} />;
    }

    if (view.name === "form") {
      return (
        <DogFormScreen key={view.editing?.id ?? "new"} dog={view.editing} onSave={save}
          onCancel={() => (view.editing ? openDog(view.editing) : goHome())} />
      );
    }

    if (view.name === "logs" && dog) {
      return (
        <LogsScreen key={dog.id} dog={dog} dogs={dogs} onSelectDog={openLogs} onLogout={onLogout} />
      );
    }

    if (view.name === "profile" && dog) {
      return (
        <DogProfileScreen key={dog.id} dog={dog} onBack={goHome} onEdit={openEdit} onDelete={remove}
          onOpenLogs={() => openLogs(dog)} onLogout={onLogout} />
      );
    }

    return (
      <HomeScreen dogs={dogs} loading={loading} onOpenDog={openDog}
        onOpenLogs={openLogs} onAddDog={addDog} onLogout={onLogout} />
    );
  }

  // Dog profiles and the add/edit form are opened from Home, so Home stays highlighted there.
  const activeTab = view.name === "logs" || view.name === "account" ? view.name : "home";

  return (
    <View style={styles.fill}>
      {renderScreen()}
      <BottomBar active={activeTab} onHome={goHome}
        onLogs={() => (selected ? openLogs(selected) : addDog())}
        onAccount={openAccount} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
