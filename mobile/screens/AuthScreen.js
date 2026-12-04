import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { login, register } from "../utils/api";
import styles from "../utils/styles";

export default function AuthScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  async function submit() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || password.length < 8) {
      Alert.alert("Enter an email and a password of 8+ characters");
      return;
    }
    try {
      if (isSignUp) await register(cleanEmail, password);
      await login(cleanEmail, password);
      onLogin();
    } catch (error) {
      Alert.alert(error.message);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{isSignUp ? "Sign Up" : "Log In"}</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none"
        keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry
        value={password} onChangeText={setPassword} />
      <TouchableOpacity style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>{isSignUp ? "Create Account" : "Log In"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
        <Text style={styles.link}>
          {isSignUp ? "I already have an account" : "Create an account"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}