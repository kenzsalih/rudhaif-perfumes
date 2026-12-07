import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { adminApi, type AdminProduct } from "../api/client";
import { EditProductModal } from "../components/EditProductModal";
import { COLORS, formatInr } from "../theme/colors";

const PILLARS = ["ALL", "PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"] as const;
const PRODUCT_TYPES = ["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"] as const;
const UNIT_TYPES = ["ML", "GRAMS", "TOLA", "COUNT", "PIECE"] as const;

export function CatalogScreen() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [filter, setFilter] = useState<(typeof PILLARS)[number]>("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const [productType, setProductType] =
    useState<(typeof PRODUCT_TYPES)[number]>("PERFUME");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [variantLabel, setVariantLabel] = useState("50 ml");
  const [unitType, setUnitType] = useState<(typeof UNIT_TYPES)[number]>("ML");
  const [unitValue, setUnitValue] = useState("50");
  const [priceInr, setPriceInr] = useState("");
  const [stockQuantity, setStockQuantity] = useState("10");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);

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

  const adjustStock = async (variantSku: string, nextStock: number) => {
    if (nextStock < 0) return;
    try {
      await adminApi.updateVariantStock({ sku: variantSku, stockQuantity: nextStock });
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

  const confirmDeleteProduct = (product: AdminProduct) => {
    Alert.alert(
      "Delete Product",
      `Permanently delete "${product.name}" and all its variants?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                await adminApi.deleteProduct(product.id);
                await load(true);
              } catch (err) {
                Alert.alert(
                  "Delete Failed",
                  err instanceof Error ? err.message : "Could not delete product."
                );
              }
            })();
          },
        },
      ]
    );
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Required", "Allow photo library access to attach product images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
      base64: true,
    });
    const asset = result.assets?.[0];
    if (!result.canceled && asset?.uri) {
      setPhotoUri(asset.uri);
      if (asset.base64) {
        const mime = asset.mimeType || "image/jpeg";
        setPhotoDataUri(`data:${mime};base64,${asset.base64}`);
      }
    }
  };

  const resetForm = () => {
    setName("");
    setTagline("");
    setDescription("");
    setSku("");
    setVariantLabel("50 ml");
    setUnitType("ML");
    setUnitValue("50");
    setPriceInr("");
    setStockQuantity("10");
    setPhotoUri(null);
    setPhotoDataUri(null);
  };

  const handleCreateProduct = async () => {
    if (!name.trim() || !tagline.trim() || !description.trim() || !sku.trim() || !priceInr.trim()) {
      Alert.alert("Missing Fields", "Fill in Name, Tagline, Description, SKU, and Price.");
      return;
    }

    setSaving(true);
    try {
      let uploadedImage: { publicId: string; secureUrl: string; altText?: string } | undefined;
      if (photoDataUri) {
        const uploaded = await adminApi.uploadProductPhoto(photoDataUri);
        uploadedImage = { ...uploaded, altText: name.trim() };
      }

      await adminApi.createProduct({
        name: name.trim(),
        productType,
        tagline: tagline.trim(),
        description: description.trim(),
        sku: sku.trim(),
        variantLabel: variantLabel.trim() || "Standard",
        unitType,
        unitValue: Number(unitValue) || 1,
        priceInr: Number(priceInr),
        stockQuantity: Number(stockQuantity) || 0,
        image: uploadedImage,
      });

      setModalOpen(false);
      resetForm();
      await load(true);
    } catch (err) {
      Alert.alert(
        "Create Product Failed",
        err instanceof Error ? err.message : "Could not save product."
      );
    } finally {
      setSaving(false);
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
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>INVENTORY MATRIX</Text>
            <Text style={styles.heading}>Catalog &amp; Stock</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalOpen(true)}
          >
            <Text style={styles.addBtnText}>+ ADD PRODUCT</Text>
          </TouchableOpacity>
        </View>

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
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.categoryLabel}>
                    {product.categoryName.toUpperCase()}
                  </Text>
                  <Text style={styles.productTitle}>{product.name}</Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => setEditingProduct(product)}
                  >
                    <Text style={styles.editBtnText}>EDIT</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => confirmDeleteProduct(product)}
                  >
                    <Text style={styles.deleteBtnText}>DELETE</Text>
                  </TouchableOpacity>
                </View>
              </View>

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

      <Modal
        visible={modalOpen}
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalRoot}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.eyebrow}>NEW OFFERING</Text>
            <Text style={styles.heading}>Add Product</Text>

            <Text style={styles.inputLabel}>PILLAR</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
              contentContainerStyle={{ gap: 8 }}
            >
              {PRODUCT_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.chip, productType === t && styles.chipActive]}
                  onPress={() => setProductType(t)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      productType === t && styles.chipTextActive,
                    ]}
                  >
                    {t.replace("_", " ")}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>PRODUCT PHOTO (CLOUDINARY)</Text>
            <TouchableOpacity style={styles.photoPicker} onPress={() => void pickPhoto()}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              ) : (
                <Text style={styles.photoPlaceholder}>
                  Tap to choose 3:4 photo from gallery
                </Text>
              )}
            </TouchableOpacity>

            <Text style={styles.inputLabel}>NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Royal Taif Rose"
              placeholderTextColor={COLORS.neutral500}
            />

            <Text style={styles.inputLabel}>TAGLINE</Text>
            <TextInput
              style={styles.input}
              value={tagline}
              onChangeText={setTagline}
              placeholder="Damask rose petals over warm ambergris."
              placeholderTextColor={COLORS.neutral500}
            />

            <Text style={styles.inputLabel}>DESCRIPTION</Text>
            <TextInput
              style={[styles.input, { height: 84, textAlignVertical: "top", paddingTop: 10 }]}
              multiline
              value={description}
              onChangeText={setDescription}
              placeholder="Story, scent profile, or burn ritual..."
              placeholderTextColor={COLORS.neutral500}
            />

            <Text style={styles.inputLabel}>SKU</Text>
            <TextInput
              style={styles.input}
              value={sku}
              onChangeText={setSku}
              autoCapitalize="characters"
              placeholder="RUD-TAIF-50ML"
              placeholderTextColor={COLORS.neutral500}
            />

            <Text style={styles.inputLabel}>UNIT TYPE</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
              contentContainerStyle={{ gap: 8 }}
            >
              {UNIT_TYPES.map((u) => (
                <TouchableOpacity
                  key={u}
                  style={[styles.chip, unitType === u && styles.chipActive]}
                  onPress={() => setUnitType(u)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      unitType === u && styles.chipTextActive,
                    ]}
                  >
                    {u}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.rowGap}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>FORMAT LABEL</Text>
                <TextInput
                  style={styles.input}
                  value={variantLabel}
                  onChangeText={setVariantLabel}
                  placeholder="50 ml / 25 g"
                  placeholderTextColor={COLORS.neutral500}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>UNIT VALUE</Text>
                <TextInput
                  style={styles.input}
                  value={unitValue}
                  onChangeText={setUnitValue}
                  keyboardType="numeric"
                  placeholder="50"
                  placeholderTextColor={COLORS.neutral500}
                />
              </View>
            </View>

            <View style={styles.rowGap}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>PRICE (INR ₹)</Text>
                <TextInput
                  style={styles.input}
                  value={priceInr}
                  onChangeText={setPriceInr}
                  keyboardType="numeric"
                  placeholder="6500"
                  placeholderTextColor={COLORS.neutral500}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>INITIAL STOCK</Text>
                <TextInput
                  style={styles.input}
                  value={stockQuantity}
                  onChangeText={setStockQuantity}
                  keyboardType="numeric"
                  placeholder="10"
                  placeholderTextColor={COLORS.neutral500}
                />
              </View>
            </View>

            <TouchableOpacity
              disabled={saving}
              style={styles.saveBtn}
              onPress={() => void handleCreateProduct()}
            >
              <Text style={styles.saveBtnText}>
                {saving ? "SAVING TO NEON..." : "CREATE PRODUCT"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalOpen(false)}
            >
              <Text style={styles.cancelBtnText}>CANCEL</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <EditProductModal
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSaved={() => load(true)}
      />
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 14,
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
  },
  addBtn: {
    backgroundColor: COLORS.gold500,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtnText: {
    color: COLORS.noir950,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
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
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  cardActions: {
    flexDirection: "row",
    gap: 6,
  },
  editBtn: {
    borderWidth: 1,
    borderColor: COLORS.gold600,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  editBtnText: {
    color: COLORS.gold400,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.4,
  },
  deleteBtn: {
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.45)",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  deleteBtnText: {
    color: COLORS.red400,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.4,
  },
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
  modalRoot: { flex: 1, backgroundColor: COLORS.noir950 },
  modalContent: { padding: 20, paddingTop: 44, paddingBottom: 40 },
  inputLabel: {
    color: COLORS.neutral300,
    fontSize: 10,
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    color: COLORS.alabaster50,
    height: 44,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  rowGap: { flexDirection: "row", gap: 10 },
  photoPicker: {
    height: 150,
    borderWidth: 1,
    borderColor: COLORS.gold600,
    backgroundColor: COLORS.noir900,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    overflow: "hidden",
  },
  photoPreview: { width: "100%", height: "100%", resizeMode: "cover" },
  photoPlaceholder: { color: COLORS.gold400, fontSize: 12, letterSpacing: 1 },
  saveBtn: {
    height: 48,
    backgroundColor: COLORS.gold500,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  saveBtnText: {
    color: COLORS.noir950,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
  cancelBtn: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  cancelBtnText: { color: COLORS.neutral400, fontSize: 12, letterSpacing: 1.5 },
});
