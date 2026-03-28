import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
} from "firebase/auth";
import React, { useEffect, useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { auth } from "../firebase";

export default function LoginScreen() {
  const [mode, setMode] = useState<"phone" | "email">("phone");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [phone, setPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [mockLoggedIn, setMockLoggedIn] = useState(false);

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    checkMockLogin();

    return unsub;
  }, []);

  const checkMockLogin = async () => {
    const saved = await AsyncStorage.getItem("mockPhoneUser");
    if (saved) {
      setPhone(saved);
      setMockLoggedIn(true);
    }
  };

  const handleSignup = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      alert("Please enter your email first.");
      return;
    }

    if (!cleanPassword) {
      alert("Please enter your password first.");
      return;
    }

    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      alert("Please enter a valid email address.");
      return;
    }

    if (cleanPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      await sendEmailVerification(res.user);
      await signOut(auth);
      alert("Account created. Verification email sent. Please verify your email before logging in.");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      alert("Please enter your email first.");
      return;
    }

    if (!cleanPassword) {
      alert("Please enter your password first.");
      return;
    }

    try {
      const res = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      await res.user.reload();

      if (!res.user.emailVerified) {
        await signOut(auth);
        alert("Please verify your email before logging in.");
        return;
      }

      alert("Logged in!");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleReset = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      alert("Please enter your email first.");
      return;
    }

    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      alert("Password reset email sent.");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleResendVerification = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      alert("Enter your email and password first.");
      return;
    }

    try {
      const res = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      await sendEmailVerification(res.user);
      await signOut(auth);
      alert("Verification email sent again.");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleLogout = async () => {
    if (user) {
      await signOut(auth);
    }
    await AsyncStorage.removeItem("mockPhoneUser");
    setMockLoggedIn(false);
    setPhone("");
    setPhoneCode("");
    setCodeSent(false);
    alert("Logged out");
  };

  const sendCode = () => {
    if (!phone.trim()) {
      alert("Enter a phone number");
      return;
    }
    setCodeSent(true);
    alert("Mock code sent: 123456");
  };

  const confirmCode = async () => {
    if (phoneCode === "123456") {
      await AsyncStorage.setItem("mockPhoneUser", phone);
      setMockLoggedIn(true);
      alert("Phone demo login successful");
    } else {
      alert("Wrong code");
    }
  };

  if (user || mockLoggedIn) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>You're logged in</Text>
        <Button title="Logout" onPress={handleLogout} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <View style={styles.switchRow}>
        <Button title="Phone" onPress={() => setMode("phone")} />
        <Button title="Email" onPress={() => setMode("email")} />
      </View>

      {mode === "phone" ? (
        <>
          {!codeSent ? (
            <>
              <TextInput
                placeholder="+1 613 555 1234"
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
              />
              <Button title="Send Code" onPress={sendCode} />
            </>
          ) : (
            <>
              <Text>Enter code: 123456</Text>
              <TextInput
                placeholder="123456"
                value={phoneCode}
                onChangeText={setPhoneCode}
                style={styles.input}
              />
              <Button title="Confirm Code" onPress={confirmCode} />
            </>
          )}
        </>
      ) : (
        <>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
          <Button title="Login" onPress={handleLogin} />
          <View style={styles.spacer} />
          <Button title="Sign Up" onPress={handleSignup} />
          <View style={styles.spacer} />
          <Button title="Reset Password" onPress={handleReset} />
          <View style={styles.spacer} />
          <Button title="Resend Verification Email" onPress={handleResendVerification} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  spacer: {
    height: 10,
  },
});