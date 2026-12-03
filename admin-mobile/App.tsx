import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { OverviewScreen } from "./src/screens/OverviewScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";
import { CatalogScreen } from "./src/screens/CatalogScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { COLORS } from "./src/theme/colors";

type TabKey = "overview" | "orders" | "catalog" | "settings";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "orders", label: "Orders" },
  { key: "catalog", label: "Catalog" },
  { key: "settings", label: "Settings" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <StatusBar style="light" />

        <View style={styles.header}>
          <Text style={styles.brand}>RUDHAIF</Text>
          <Text style={styles.badge}>ADMIN MOBILE</Text>
        </View>

        <View style={styles.body}>
          {activeTab === "overview" && <OverviewScreen />}
          {activeTab === "orders" && <OrdersScreen />}
          {activeTab === "catalog" && <CatalogScreen />}
          {activeTab === "settings" && <SettingsScreen />}
        </View>

        <View style={styles.tabBar}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabItem, active && styles.tabItemActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.noir950 },
  header: {
    minHeight: 62,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.noir800,
    backgroundColor: COLORS.noir900,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    color: COLORS.alabaster50,
    fontSize: 16,
    letterSpacing: 4,
    fontWeight: "600",
  },
  badge: {
    color: COLORS.gold400,
    fontSize: 10,
    letterSpacing: 1.8,
    borderWidth: 1,
    borderColor: COLORS.gold600,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  body: { flex: 1, paddingTop: 6 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: COLORS.noir800,
    backgroundColor: COLORS.noir900,
    paddingBottom: 8,
  },
  tabItem: {
    flex: 1,
    height: 58,
    paddingTop: 4,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 2,
    borderTopColor: "transparent",
  },
  tabItemActive: {
    borderTopColor: COLORS.gold400,
  },
  tabLabel: {
    color: COLORS.neutral400,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  tabLabelActive: {
    color: COLORS.gold400,
    fontWeight: "600",
  },
});
