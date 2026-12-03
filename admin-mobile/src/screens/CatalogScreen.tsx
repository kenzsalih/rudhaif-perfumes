import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { adminApi, type AdminProduct } from "../api/client";
import { COLORS, formatInr } from "../theme/colors";

const PILLARS = ["ALL", "PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"] as const;

export function CatalogScreen() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [filter, setFilter] = useState<(typeof PILLARS)[number]>("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getProducts();
      setProducts(res.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load catalog.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const adjustStock = async (sku: string, nextStock: number) => {
    if (nextStock < 0) return;
    try {
      await adminApi.updateVariantStock({ sku, stockQuantity: nextStock });
      await load(true);
    } catch (err) {
      Alert.alert(
        "Stock Update",
        err instanceof Error
          ? err.message
          : "Live stock updates require DATABASE_URL configured on the server."
      );
    }
  };

  const visible =
    filter === "ALL"
      ? products
      : products.filter((p) => p.productType === filter);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.gold400} size="large" />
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
      <Text style={styles.eyebrow}>INVENTORY MATRIX</Text>
      <Text style={styles.heading}>Catalog &amp; Stock</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={{ gap: 8 }}
      >
        {PILLARS.map((pillar) => {
          const active = filter === pillar;
          return (
            <TouchableOpacity
              key={pillar}
              onPress={() => setFilter(pillar)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {pillar.replace("_", " ")}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {error ? (
        <View style={styles.card}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        visible.map((product) => (
          <View key={product.id} style={styles.card}>
            <Text style={styles.categoryLabel}>
              {product.categoryName.toUpperCase()}
            </Text>
            <Text style={styles.productTitle}>{product.name}</Text>

            <View style={styles.variantList}>
              {product.variants.map((variant) => (
                <View key={variant.sku} style={styles.variantRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.variantLabel}>
                      {variant.label} · {formatInr(variant.priceInr)}
                    </Text>
                    <Text style={styles.variantSku}>{variant.sku}</Text>
                  </View>

                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() =>
                        void adjustStock(variant.sku, variant.stockQuantity - 1)
                      }
                    >
                      <Text style={styles.stepBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.stockCount}>
                      {variant.stockQuantity}
                    </Text>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() =>
                        void adjustStock(variant.sku, variant.stockQuantity + 1)
                      }
                    >
                      <Text style={styles.stepBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))
      )}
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
    marginBottom: 14,
  },
  filterBar: { marginBottom: 16 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.noir800,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipActive: {
    borderColor: COLORS.gold400,
    backgroundColor: "rgba(212,175,55,0.1)",
  },
  chipText: { color: COLORS.neutral300, fontSize: 11, letterSpacing: 1.4 },
  chipTextActive: { color: COLORS.gold400, fontWeight: "600" },
  card: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 16,
    marginBottom: 12,
  },
  categoryLabel: { color: COLORS.gold500, fontSize: 10, letterSpacing: 1.8 },
  productTitle: {
    color: COLORS.alabaster50,
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
    marginBottom: 12,
  },
  variantList: { gap: 10 },
  variantRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.noir800,
    paddingTop: 10,
  },
  variantLabel: { color: COLORS.alabaster100, fontSize: 13 },
  variantSku: { color: COLORS.neutral400, fontSize: 11, marginTop: 2 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: {
    width: 34,
    height: 34,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.noir950,
  },
  stepBtnText: { color: COLORS.gold400, fontSize: 16, fontWeight: "600" },
  stockCount: {
    color: COLORS.alabaster50,
    minWidth: 26,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
  },
  errorText: { color: COLORS.red400, fontSize: 13 },
});

