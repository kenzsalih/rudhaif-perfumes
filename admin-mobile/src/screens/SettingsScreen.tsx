import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  adminApi,
  DEFAULT_CONFIG,
  loadApiConfig,
  saveApiConfig,
} from "../api/client";
import { COLORS } from "../theme/colors";

export function SettingsScreen() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_CONFIG.baseUrl);
  const [bearerToken, setBearerToken] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void loadApiConfig().then((cfg) => {
      setBaseUrl(cfg.baseUrl);
      setBearerToken(cfg.bearerToken);
    });
  }, []);

  const handleSaveAndTest = async () => {
    setStatusMessage("Testing connection...");
    await saveApiConfig({ baseUrl, bearerToken });
    try {
      const health = await adminApi.checkHealth();
      await adminApi.getOverview();
      setStatusMessage(
        `Connected (${health.service} · ${health.status}). Admin API verified.`
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? `Saved, but check failed: ${err.message}` : "Failed"
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>BACKEND CONNECTION</Text>
      <Text style={styles.heading}>Admin Settings</Text>

      <View style={styles.card}>
        <Text style={styles.label}>NEXT.JS API BASE URL</Text>
        <TextInput
          style={styles.input}
          value={baseUrl}
          onChangeText={setBaseUrl}
          autoCapitalize="none"
          placeholder="http://10.0.2.2:3000"
          placeholderTextColor={COLORS.neutral500}
        />
        <Text style={styles.hint}>
          Use http://10.0.2.2:3000 for Android emulator, http://localhost:3000
          for iOS simulator/web, or your LAN IP for a physical phone.
        </Text>

        <Text style={[styles.label, { marginTop: 18 }]}>
          ADMIN API BEARER TOKEN (ADMIN_API_SECRET)
        </Text>
        <TextInput
          style={styles.input}
          value={bearerToken}
          onChangeText={setBearerToken}
          autoCapitalize="none"
          secureTextEntry
          placeholder="Paste ADMIN_API_SECRET"
          placeholderTextColor={COLORS.neutral500}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveAndTest}>
          <Text style={styles.primaryBtnText}>SAVE &amp; TEST CONNECTION</Text>
        </TouchableOpacity>

        {statusMessage && (
          <Text style={styles.statusText}>{statusMessage}</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.noir950 },
  content: { padding: 20, paddingBottom: 40 },
  eyebrow: {
    color: COLORS.gold500,
    fontSize: 11,
    letterSpacing: 2.2,
    marginBottom: 4,
  },
  heading: {
    color: COLORS.alabaster50,
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 18,
  },
  card: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 18,
  },
  label: {
    color: COLORS.neutral300,
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.noir950,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    color: COLORS.alabaster50,
    height: 46,
    paddingHorizontal: 12,
  },
  hint: { color: COLORS.neutral400, fontSize: 12, marginTop: 6, lineHeight: 18 },
  primaryBtn: {
    marginTop: 22,
    height: 48,
    backgroundColor: COLORS.gold500,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: COLORS.noir950,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
  statusText: {
    color: COLORS.gold400,
    fontSize: 13,
    marginTop: 14,
    lineHeight: 19,
  },
});

