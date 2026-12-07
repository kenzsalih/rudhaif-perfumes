import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { adminApi, type AdminProduct } from "../api/client";
import { COLORS, formatInr } from "../theme/colors";

const PRODUCT_TYPES = ["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"] as const;
const UNIT_TYPES = ["ML", "GRAMS", "TOLA", "COUNT", "PIECE"] as const;

interface EditProductModalProps {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function EditProductModal({
  product,
  onClose,
  onSaved,
}: EditProductModalProps) {
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [productType, setProductType] =
    useState<(typeof PRODUCT_TYPES)[number]>("PERFUME");
  const [isFeatured, setIsFeatured] = useState(true);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);

  // Variant price inline edits
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});

  // New variant inputs
  const [showAddVariant, setShowAddVariant] = useState(false);
  const [newSku, setNewSku] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newUnitType, setNewUnitType] =
    useState<(typeof UNIT_TYPES)[number]>("ML");
  const [newUnitValue, setNewUnitValue] = useState("100");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("10");

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setTagline(product.tagline);
    setDescription(product.description);
    setProductType(product.productType);
    setIsFeatured(product.isFeatured);
    setPhotoUri(product.imageUrl ?? null);
    setPhotoDataUri(null);
    setShowAddVariant(false);
    setPriceEdits(
      Object.fromEntries(
        product.variants.map((v) => [v.sku, String(v.priceInr)])
      )
    );
  }, [product]);

  if (!product) return null;

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission Required", "Allow photo library access to update photo.");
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

  const handleSaveDetails = async () => {
    setSaving(true);
    try {
      let uploadedImage:
        | { publicId: string; secureUrl: string; altText?: string }
        | undefined;
      if (photoDataUri) {
        const uploaded = await adminApi.uploadProductPhoto(photoDataUri);
        uploadedImage = { ...uploaded, altText: name.trim() };
      }

      await adminApi.editProduct({
        productId: product.id,
        name: name.trim(),
        productType,
        tagline: tagline.trim(),
        description: description.trim(),
        isFeatured,
        image: uploadedImage,
      });

      // Also save any changed variant prices
      for (const variant of product.variants) {
        const edited = Number(priceEdits[variant.sku]);
        if (edited > 0 && edited !== variant.priceInr) {
          await adminApi.updateVariantStock({
            sku: variant.sku,
            stockQuantity: variant.stockQuantity,
            priceInr: edited,
          });
        }
      }

      await onSaved();
      onClose();
    } catch (err) {
      Alert.alert(
        "Update Failed",
        err instanceof Error ? err.message : "Could not save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddVariant = async () => {
    if (!newSku.trim() || !newLabel.trim() || !newPrice.trim()) {
      Alert.alert("Missing Fields", "Enter SKU, Format Label, and Price.");
      return;
    }
    setSaving(true);
    try {
      await adminApi.addVariant({
        productId: product.id,
        sku: newSku.trim(),
        label: newLabel.trim(),
        unitType: newUnitType,
        unitValue: Number(newUnitValue) || 1,
        priceInr: Number(newPrice),
        stockQuantity: Number(newStock) || 0,
      });
      setNewSku("");
      setNewLabel("");
      setNewPrice("");
      setShowAddVariant(false);
      await onSaved();
      onClose();
    } catch (err) {
      Alert.alert(
        "Add Variant Failed",
        err instanceof Error ? err.message : "Could not add variant."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVariant = (variantId: string, label: string) => {
    Alert.alert("Remove Variant", `Remove "${label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          void (async () => {
            try {
              await adminApi.deleteVariant(variantId);
              await onSaved();
              onClose();
            } catch (err) {
              Alert.alert(
                "Cannot Remove",
                err instanceof Error ? err.message : "Failed to remove variant."
              );
            }
          })();
        },
      },
    ]);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.eyebrow}>EDIT OFFERING</Text>
          <Text style={styles.heading}>{product.name}</Text>

          <Text style={styles.label}>PILLAR</Text>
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

          <Text style={styles.label}>PHOTO (TAP TO REPLACE)</Text>
          <TouchableOpacity style={styles.photoPicker} onPress={() => void pickPhoto()}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <Text style={styles.photoPlaceholder}>Tap to upload photo</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>NAME</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholderTextColor={COLORS.neutral500}
          />

          <Text style={styles.label}>TAGLINE</Text>
          <TextInput
            style={styles.input}
            value={tagline}
            onChangeText={setTagline}
            placeholderTextColor={COLORS.neutral500}
          />

          <Text style={styles.label}>DESCRIPTION</Text>
          <TextInput
            style={[styles.input, { height: 84, textAlignVertical: "top", paddingTop: 10 }]}
            multiline
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={COLORS.neutral500}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>FEATURED ON HOMEPAGE</Text>
            <Switch
              value={isFeatured}
              onValueChange={setIsFeatured}
              trackColor={{ false: COLORS.noir800, true: COLORS.gold600 }}
              thumbColor={isFeatured ? COLORS.gold400 : COLORS.neutral400}
            />
          </View>

          {/* Existing Variants & Price Editing */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Variants ({product.variants.length})</Text>
            <TouchableOpacity
              style={styles.smallGoldBtn}
              onPress={() => setShowAddVariant((prev) => !prev)}
            >
              <Text style={styles.smallGoldBtnText}>
                {showAddVariant ? "CLOSE" : "+ ADD VARIANT"}
              </Text>
            </TouchableOpacity>
          </View>

          {showAddVariant && (
            <View style={styles.subCard}>
              <Text style={styles.label}>NEW VARIANT SKU</Text>
              <TextInput
                style={styles.input}
                value={newSku}
                onChangeText={setNewSku}
                autoCapitalize="characters"
                placeholder="RUD-SLV-100ML"
                placeholderTextColor={COLORS.neutral500}
              />
              <Text style={styles.label}>UNIT TYPE</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 12 }}
                contentContainerStyle={{ gap: 8 }}
              >
                {UNIT_TYPES.map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.chip, newUnitType === u && styles.chipActive]}
                    onPress={() => setNewUnitType(u)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        newUnitType === u && styles.chipTextActive,
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <View style={styles.rowGap}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>LABEL</Text>
                  <TextInput
                    style={styles.input}
                    value={newLabel}
                    onChangeText={setNewLabel}
                    placeholder="100 ml"
                    placeholderTextColor={COLORS.neutral500}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>VALUE</Text>
                  <TextInput
                    style={styles.input}
                    value={newUnitValue}
                    onChangeText={setNewUnitValue}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor={COLORS.neutral500}
                  />
                </View>
              </View>
              <View style={styles.rowGap}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>PRICE (INR)</Text>
                  <TextInput
                    style={styles.input}
                    value={newPrice}
                    onChangeText={setNewPrice}
                    keyboardType="numeric"
                    placeholder="9500"
                    placeholderTextColor={COLORS.neutral500}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>STOCK</Text>
                  <TextInput
                    style={styles.input}
                    value={newStock}
                    onChangeText={setNewStock}
                    keyboardType="numeric"
                    placeholder="10"
                    placeholderTextColor={COLORS.neutral500}
                  />
                </View>
              </View>
              <TouchableOpacity
                disabled={saving}
                style={styles.saveBtn}
                onPress={() => void handleAddVariant()}
              >
                <Text style={styles.saveBtnText}>ADD VARIANT</Text>
              </TouchableOpacity>
            </View>
          )}

          {product.variants.map((v) => (
            <View key={v.id} style={styles.variantRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.variantTitle}>
                  {v.label} · {formatInr(v.priceInr)}
                </Text>
                <Text style={styles.variantSku}>
                  {v.sku} · Stock: {v.stockQuantity}
                </Text>
              </View>
              <TextInput
                style={styles.priceInput}
                value={priceEdits[v.sku] ?? String(v.priceInr)}
                onChangeText={(val) =>
                  setPriceEdits((prev) => ({ ...prev, [v.sku]: val }))
                }
                keyboardType="numeric"
                placeholder="INR"
                placeholderTextColor={COLORS.neutral500}
              />
              {product.variants.length > 1 && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleDeleteVariant(v.id, v.label)}
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          <TouchableOpacity
            disabled={saving}
            style={[styles.saveBtn, { marginTop: 18 }]}
            onPress={() => void handleSaveDetails()}
          >
            <Text style={styles.saveBtnText}>
              {saving ? "SAVING..." : "SAVE CHANGES"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>CANCEL</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.noir950 },
  content: { padding: 20, paddingTop: 44, paddingBottom: 40 },
  eyebrow: { color: COLORS.gold500, fontSize: 11, letterSpacing: 2.2, marginBottom: 4 },
  heading: { color: COLORS.alabaster50, fontSize: 26, fontWeight: "600", marginBottom: 18 },
  label: { color: COLORS.neutral300, fontSize: 10, letterSpacing: 1.6, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    color: COLORS.alabaster50,
    height: 44,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  chip: { borderWidth: 1, borderColor: COLORS.noir800, paddingHorizontal: 14, paddingVertical: 10 },
  chipActive: { borderColor: COLORS.gold400, backgroundColor: "rgba(212,175,55,0.1)" },
  chipText: { color: COLORS.neutral300, fontSize: 11, letterSpacing: 1.4 },
  chipTextActive: { color: COLORS.gold400, fontWeight: "600" },
  photoPicker: {
    height: 140,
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.noir800,
    backgroundColor: COLORS.noir900,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 18,
  },
  switchLabel: { color: COLORS.alabaster100, fontSize: 11, letterSpacing: 1.5 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { color: COLORS.alabaster50, fontSize: 17, fontWeight: "600" },
  smallGoldBtn: {
    borderWidth: 1,
    borderColor: COLORS.gold500,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  smallGoldBtnText: { color: COLORS.gold400, fontSize: 10, fontWeight: "600", letterSpacing: 1.3 },
  subCard: {
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.gold600,
    padding: 14,
    marginBottom: 14,
  },
  rowGap: { flexDirection: "row", gap: 10 },
  variantRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.noir900,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    padding: 12,
    marginBottom: 8,
  },
  variantTitle: { color: COLORS.alabaster100, fontSize: 13 },
  variantSku: { color: COLORS.neutral400, fontSize: 11, marginTop: 2 },
  priceInput: {
    width: 82,
    height: 38,
    backgroundColor: COLORS.noir950,
    borderWidth: 1,
    borderColor: COLORS.noir800,
    color: COLORS.alabaster50,
    textAlign: "center",
    fontSize: 13,
  },
  removeBtn: {
    width: 34,
    height: 38,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  removeBtnText: { color: COLORS.red400, fontSize: 14 },
  saveBtn: {
    height: 48,
    backgroundColor: COLORS.gold500,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: { color: COLORS.noir950, fontSize: 12, fontWeight: "700", letterSpacing: 1.6 },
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

