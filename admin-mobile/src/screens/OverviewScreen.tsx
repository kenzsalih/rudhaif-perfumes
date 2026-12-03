import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { adminApi, type OverviewResponse } from "../api/client";
import { COLORS } from "../theme/colors";

export function OverviewScreen() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview();
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Rudhaif backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.gold400} size="large" />
        <Text style={styles.mutedText}>Connecting to Rudhaif API...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void load(true)}
          tintColor={COLORS.gold400}
        />
      }
    >
      <Text style={styles.eyebrow}>OPERATIONS PULSE</Text>
      <Text style={styles.heading}>Store Overview</Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Connection Issue</Text>
          <Text style={styles.errorBody}>{error}</Text>
          <Text style={styles.errorHint}>
            Check your API URL and Bearer Token in the Settings tab.
          </Text>
        </View>
      ) : data ? (
        <>
          <Text style={styles.sourceBadge}>
            Source: {data.source.toUpperCase()}
          </Text>

          <View style={styles.grid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>PRODUCTS</Text>
              <Text style={styles.kpiValue}>{data.metrics.productCount}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>ACTIVE SKUS</Text>
              <Text style={styles.kpiValue}>{data.metrics.variantCount}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>ORDERS</Text>
              <Text style={styles.kpiValue}>{data.metrics.orderCount}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>LOW STOCK</Text>
              <Text style={[styles.kpiValue, { color: COLORS.amber400 }]}>
                {data.metrics.lowStockCount}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Low Stock Alerts</Text>
          {data.lowStock.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.mutedText}>
                All Perfumes, Oud, Coal &amp; Mabkhara SKUs are well stocked.
              </Text>
            </View>
          ) : (
            data.lowStock.map((item) => (
              <View key={item.sku} style={styles.alertRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertName}>{item.productName}</Text>
                  <Text style={styles.alertMeta}>
                    {item.label} · {item.sku}
                  </Text>
                </View>
                <View style={styles.stockBadge}>
                  <Text style={styles.stockBadgeText}>
                    {item.stockQuantity} left
                  </Text>
                </View>
              </View>
            ))
          )}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.noir950 },
  content: { padding: 20, paddingBottom: 40 },
  centered: {
    flex: 1,
    backgroundColor: COLORS.noir950,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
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
    marginBottom: 12,
  },
  sourceBadge: {
    color: COLORS.neutral400,
    fontSize: 11,
    letterSpacing: 1.4,
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  kpiCard: {
    width: "48%",
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 16,
  },
  kpiLabel: {
    color: COLORS.gold500,
    fontSize: 10,
    letterSpacing: 1.8,
  },
  kpiValue: {
    color: COLORS.alabaster50,
    fontSize: 28,
    fontWeight: "600",
    marginTop: 8,
  },
  sectionTitle: {
    color: COLORS.alabaster50,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  alertRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 14,
    marginBottom: 10,
  },
  alertName: { color: COLORS.alabaster50, fontSize: 15, fontWeight: "500" },
  alertMeta: { color: COLORS.neutral400, fontSize: 12, marginTop: 3 },
  stockBadge: {
    borderWidth: 1,
    borderColor: COLORS.amber400,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stockBadgeText: { color: COLORS.amber400, fontSize: 12, fontWeight: "600" },
  emptyCard: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 18,
  },
  mutedText: { color: COLORS.neutral400, fontSize: 13 },
  errorBox: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.red400,
    padding: 16,
  },
  errorTitle: { color: COLORS.red400, fontSize: 15, fontWeight: "600" },
  errorBody: { color: COLORS.neutral300, fontSize: 13, marginTop: 6 },
  errorHint: { color: COLORS.neutral400, fontSize: 12, marginTop: 8 },
});

