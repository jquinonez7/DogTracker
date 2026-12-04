import { useEffect, useState } from "react";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import AuthScreen from "./screens/AuthScreen";
import DogsScreen from "./screens/DogsScreen";
import { getToken, logout } from "./utils/api";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(null);

  useEffect(() => {
    getToken().then((token) => setLoggedIn(Boolean(token)));
  }, []);

  async function handleLogout() {
    await logout();
    setLoggedIn(false);
  }

  return (
    <View style={styles.container}>
      {loggedIn === null ? (
        <ActivityIndicator style={{ flex: 1 }} />
      ) : loggedIn ? (
        <DogsScreen onLogout={handleLogout} />
      ) : (
        <View style={styles.padded}>
          <AuthScreen onLogin={() => setLoggedIn(true)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  padded: { flex: 1, paddingTop: 70, paddingHorizontal: 24, paddingBottom: 30 },
});
