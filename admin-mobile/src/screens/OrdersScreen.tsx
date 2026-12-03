import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { adminApi, type AdminOrder } from "../api/client";
import { COLORS, formatInr } from "../theme/colors";

const STATUS_OPTIONS = [
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export function OrdersScreen() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [carrierName, setCarrierName] = useState("BlueDart");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOrders();
      setOrders(res.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusUpdate = async (
    status: (typeof STATUS_OPTIONS)[number]
  ) => {
    if (!selectedOrder) return;
    if (status === "SHIPPED" && !trackingNumber.trim()) {
      Alert.alert(
        "Tracking Required",
        "Enter an AWB tracking number before marking as SHIPPED."
      );
      return;
    }
    setSaving(true);
    try {
      await adminApi.updateOrder({
        orderId: selectedOrder.id,
        status,
        carrierName: status === "SHIPPED" ? carrierName.trim() : undefined,
        trackingNumber: status === "SHIPPED" ? trackingNumber.trim() : undefined,
      });
      setSelectedOrder(null);
      setTrackingNumber("");
      await load(true);
    } catch (err) {
      Alert.alert(
        "Update Failed",
        err instanceof Error ? err.message : "Could not update order."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.gold400} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={COLORS.gold400}
          />
        }
      >
        <Text style={styles.eyebrow}>FULFILLMENT PIPELINE</Text>
        <Text style={styles.heading}>Orders</Text>

        {error ? (
          <View style={styles.card}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.muted}>
              No orders recorded yet. Paid Razorpay orders will appear here.
            </Text>
          </View>
        ) : (
          orders.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={styles.card}
              onPress={() => {
                setSelectedOrder(order);
                setCarrierName(order.shipment?.carrierName || "BlueDart");
                setTrackingNumber(order.shipment?.trackingNumber || "");
              }}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.statusTag}>{order.status}</Text>
              </View>
              <Text style={styles.meta}>
                {order.customerEmail} · {order.customerPhone}
              </Text>
              <View style={[styles.rowBetween, { marginTop: 10 }]}>
                <Text style={styles.muted}>
                  {order.items.length} item(s)
                </Text>
                <Text style={styles.amount}>
                  {formatInr(Number(order.totalAmountInr))}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={Boolean(selectedOrder)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedOrder(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.eyebrow}>UPDATE ORDER</Text>
            <Text style={styles.modalTitle}>
              {selectedOrder?.orderNumber}
            </Text>

            <Text style={styles.inputLabel}>COURIER PARTNER</Text>
            <TextInput
              style={styles.input}
              value={carrierName}
              onChangeText={setCarrierName}
              placeholder="BlueDart / Delhivery"
              placeholderTextColor={COLORS.neutral500}
            />

            <Text style={styles.inputLabel}>AWB TRACKING NUMBER</Text>
            <TextInput
              style={styles.input}
              value={trackingNumber}
              onChangeText={setTrackingNumber}
              placeholder="BD901234567IN"
              placeholderTextColor={COLORS.neutral500}
            />

            <View style={styles.actionGrid}>
              {STATUS_OPTIONS.map((status) => (
                <TouchableOpacity
                  key={status}
                  disabled={saving}
                  style={styles.actionButton}
                  onPress={() => void handleStatusUpdate(status)}
                >
                  <Text style={styles.actionText}>{status}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setSelectedOrder(null)}
            >
              <Text style={styles.cancelText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
    marginBottom: 18,
  },
  card: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 16,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNumber: { color: COLORS.alabaster50, fontSize: 16, fontWeight: "600" },
  statusTag: {
    color: COLORS.gold400,
    fontSize: 11,
    letterSpacing: 1.4,
    borderWidth: 1,
    borderColor: COLORS.gold600,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  meta: { color: COLORS.neutral400, fontSize: 12, marginTop: 6 },
  muted: { color: COLORS.neutral400, fontSize: 13 },
  amount: { color: COLORS.alabaster50, fontSize: 15, fontWeight: "600" },
  errorText: { color: COLORS.red400, fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.noir900,
    borderTopWidth: 1,
    borderTopColor: COLORS.noir800,
    padding: 20,
  },
  modalTitle: {
    color: COLORS.alabaster50,
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 16,
  },
  inputLabel: {
    color: COLORS.neutral400,
    fontSize: 10,
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.noir950,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    color: COLORS.alabaster50,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 14,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  actionButton: {
    width: "48%",
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.gold500,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    color: COLORS.gold400,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.4,
  },
  cancelButton: {
    height: 44,
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.noir800,
  },
  cancelText: { color: COLORS.neutral400, fontSize: 12, letterSpacing: 1.5 },
});

