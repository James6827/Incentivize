import { router } from "expo-router";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { auth } from "../../lib/firebase";
import { loadProfile, ProfileData, saveProfile } from "../../lib/storage";

const initialProfile: ProfileData = {
  fullName: "",
  username: "",
  email: "",
  phone: "",
  company: "",
  website: "",
  bio: "",
  profileCompleted: false,
  updatedAt: new Date().toISOString(),
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [demoSaved, setDemoSaved] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setLoading(true);
      setErrorMessage(null);

      if (user) {
        try {
          const storedProfile = await loadProfile();
          if (storedProfile) {
            setProfile(storedProfile);
          } else {
            setProfile((prev) => ({ ...prev, email: user.email || "" }));
          }
        } catch (err: any) {
          console.error("Load failed:", err);
          setErrorMessage(err?.message || "Unable to load profile.");
          setProfile((prev) => ({ ...prev, email: user.email || "" }));
        } finally {
          setLoading(false);
        }
      } else {
        setProfile(initialProfile);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleSave = async () => {
    if (!profile.fullName.trim() || !profile.username.trim()) {
      Alert.alert("Missing info", "Please enter your full name and username.");
      return;
    }

    if (!currentUser) {
      Alert.alert("Login required", "Please log in to save your profile.");
      return;
    }

    setSaving(true);
    setDemoSaved(false);

    // Demo-only behavior: show "Saved" after a short delay even if
    // Firestore save is still running.
    const demoTimer = setTimeout(() => {
      setDemoSaved(true);
    }, 1500);

    try {
      const toSave: ProfileData = {
        ...profile,
        profileCompleted: true,
        updatedAt: new Date().toISOString(),
      };

      // NOTE: We previously used Promise.race with a timeout.
      // That often causes false failures because the underlying
      // Firestore promise continues in the background.
      await saveProfile(toSave);
      Alert.alert("Saved", "Your profile has been saved.");
    } catch (error: any) {
      console.error("Profile save failed:", error);
      console.error("Error details:", error?.code, error?.message);
      Alert.alert(
        "Save failed",
        `Error: ${error?.message || "Unable to save profile. Please try again."}`
      );
    } finally {
      clearTimeout(demoTimer);
      setDemoSaved(false);
      setSaving(false);
    }
  };


  const handleLogout = async () => {
    if (!currentUser) {
      return;
    }
    await signOut(auth);
    router.replace("/login");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Your profile</Text>
        <Text style={styles.subheading}>Create your public Incentivize profile.</Text>
        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}
        {!currentUser && (
          <Text style={styles.guestNote}>
            Guest mode is active. Your details are stored locally on this device.
          </Text>
        )}

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : "U"}
          </Text>
        </View>

        <View style={styles.card}>
          <TextInput
            placeholder="Full name"
            value={profile.fullName}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, fullName: text }))}
            style={styles.input}
          />
          <TextInput
            placeholder="Username"
            value={profile.username}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, username: text }))}
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Email"
            value={profile.email}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, email: text }))}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="Phone number"
            value={profile.phone}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, phone: text }))}
            style={styles.input}
            keyboardType="phone-pad"
          />
          <TextInput
            placeholder="Company"
            value={profile.company}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, company: text }))}
            style={styles.input}
          />
          <TextInput
            placeholder="Website"
            value={profile.website}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, website: text }))}
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Bio"
            value={profile.bio}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, bio: text }))}
            style={[styles.input, styles.textArea]}
            multiline
          />

          <Pressable style={[styles.saveButton, (saving || demoSaved) && styles.saveButtonDisabled]} onPress={handleSave} disabled={saving || loading}>
            <Text style={styles.saveButtonText}>{demoSaved ? "Saved" : saving ? "Saving..." : "Save Profile"}</Text>
          </Pressable>


          {currentUser && (
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>Logout</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  container: { padding: 20 },
  heading: { fontSize: 30, fontWeight: "800", color: "#0f172a", marginBottom: 8 },
  subheading: { fontSize: 15, color: "#64748b", marginBottom: 20 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  avatarText: { color: "#ffffff", fontSize: 30, fontWeight: "800" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    backgroundColor: "#f8fafc",
  },
  textArea: { minHeight: 110, textAlignVertical: "top" },
  saveButton: {
    backgroundColor: "#2563eb",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveButtonText: { color: "#ffffff", fontWeight: "700", fontSize: 16 },
  guestNote: {
    color: "#475569",
    fontSize: 14,
    marginBottom: 12,
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 14,
    marginBottom: 12,
  },
  logoutButton: {
    backgroundColor: "#e2e8f0",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  logoutButtonText: { color: "#0f172a", fontWeight: "700", fontSize: 16 },
  saveButtonDisabled: {
    opacity: 0.7,
  },
});