import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CustomModal } from "@/components/ui/modal";
import { categoryService } from "@/services/category.service";
import { productService } from "@/services/product.service";
import { Category, Product } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<
    number | null
  >(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState({
    name: "",
    price: "",
    quantity: "",
  });

  useFocusEffect(
    useCallback(() => {
      setSelectedCategoryFilter(null);
      loadProducts();
      loadCategories();
    }, [])
  );

  const loadProducts = async (categoryFilter?: number | null) => {
    try {
      let data: Product[];

      if (categoryFilter) {
        data = await productService.getProductsByCategory(categoryFilter);
      } else {
        data = await productService.getAllProducts();
      }

      const products = Array.isArray(data) ? data : [];
      setProducts(products);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      Alert.alert("Erro", "Não foi possível carregar os produtos");
      setProducts([]);
    }
  };

  const handleCategoryFilterChange = async (categoryId: number | null) => {
    setSelectedCategoryFilter(categoryId);
    await loadProducts(categoryId);
  };

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts(selectedCategoryFilter);
    setRefreshing(false);
  };

  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setName(product.name);
      setPrice(product.price.toString());
      setQuantity(product.quantity.toString());
      setCategoryId(product.category_id);
    } else {
      resetForm();
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
  };

  const resetForm = () => {
    setEditingProduct(null);
    setName("");
    setPrice("");
    setQuantity("");
    setCategoryId(null);
    setFormErrors({ name: "", price: "", quantity: "" });
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { name: "", price: "", quantity: "" };

    if (!name.trim()) {
      newErrors.name = "Nome é obrigatório";
      isValid = false;
    }

    if (!price.trim()) {
      newErrors.price = "Preço é obrigatório";
      isValid = false;
    } else if (isNaN(Number(price)) || Number(price) <= 0) {
      newErrors.price = "Preço inválido";
      isValid = false;
    }

    if (quantity.trim() && (isNaN(Number(quantity)) || Number(quantity) < 0)) {
      newErrors.quantity = "Quantidade inválida";
      isValid = false;
    }

    setFormErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const productData = {
        name,
        price: Number(price),
        quantity: quantity ? Number(quantity) : 0,
        category_id: categoryId,
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, productData);
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      } else {
        await productService.createProduct(productData);
        Alert.alert("Sucesso", "Produto criado com sucesso!");
      }

      closeModal();
      loadProducts(selectedCategoryFilter);
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      Alert.alert("Erro", "Não foi possível salvar o produto");
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      "Confirmar exclusão",
      `Deseja realmente excluir "${product.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await productService.deleteProduct(product.id);
              Alert.alert("Sucesso", "Produto excluído com sucesso!");
              loadProducts(selectedCategoryFilter);
            } catch (error) {
              console.error("Erro ao excluir produto:", error);
              Alert.alert("Erro", "Não foi possível excluir o produto");
            }
          },
        },
      ]
    );
  };

  const getCategoryName = (item: Product) => {
    if ((item as any).category) {
      return (item as any).category;
    }

    if (!item.category_id) return "Sem categoria";
    const category = categories.find((c) => c.id === item.category_id);
    return category?.name || "Sem categoria";
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <Card>
      <View style={styles.productHeader}>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{getCategoryName(item)}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openModal(item)}
          >
            <Ionicons name="create" size={20} color="#6366F1" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.productDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="pricetag" size={16} color="#6B7280" />
          <Text style={styles.detailText}>
            R$ {Number(item.price).toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cube" size={16} color="#6B7280" />
          <Text style={styles.detailText}>Estoque: {item.quantity}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Produtos</Text>
        <Button
          title="Novo"
          icon="add"
          size="small"
          onPress={() => openModal()}
        />
      </View>

      <View style={styles.filterContainer}>
        <Ionicons name="filter" size={20} color="#6B7280" />
        <View style={styles.filterPickerWrapper}>
          <Picker
            selectedValue={selectedCategoryFilter}
            onValueChange={(value) => handleCategoryFilterChange(value)}
            style={styles.filterPicker}
            mode="dropdown"
            dropdownIconColor="#6366F1"
          >
            <Picker.Item label="Todas as categorias" value={null} />
            {categories.map((category) => (
              <Picker.Item
                key={category.id}
                label={category.name}
                value={category.id}
              />
            ))}
          </Picker>
        </View>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) =>
          item?.id?.toString() || Math.random().toString()
        }
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>Nenhum produto cadastrado</Text>
            <Text style={styles.emptySubtext}>
              Toque em &ldquo;Novo&rdquo; para adicionar
            </Text>
          </View>
        }
      />

      <CustomModal
        visible={modalVisible}
        onClose={closeModal}
        title={editingProduct ? "Editar Produto" : "Novo Produto"}
      >
        <Input
          label="Nome do produto"
          placeholder="Ex: Notebook Dell"
          value={name}
          onChangeText={setName}
          error={formErrors.name}
        />

        <Input
          label="Preço"
          placeholder="0.00"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          error={formErrors.price}
        />

        <Input
          label="Quantidade em estoque"
          placeholder="0"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
          error={formErrors.quantity}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Categoria</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={categoryId}
              onValueChange={(value: number | null) => setCategoryId(value)}
              style={styles.picker}
            >
              <Picker.Item label="Sem categoria" value={null} />
              {categories.map((category) => (
                <Picker.Item
                  key={category.id}
                  label={category.name}
                  value={category.id}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.modalActions}>
          <Button
            title="Cancelar"
            variant="outline"
            onPress={closeModal}
            style={styles.modalButton}
          />
          <Button
            title="Salvar"
            onPress={handleSave}
            icon="checkmark"
            style={styles.modalButton}
          />
        </View>
      </CustomModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
  },
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    gap: 12,
  },
  filterPickerWrapper: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    height: 50,
    justifyContent: "center",
  },
  filterPicker: {
    height: 50,
    width: "100%",
    color: "#111827",
    fontSize: 14,
  },
  list: {
    padding: 16,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  categoryText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  productDetails: {
    flexDirection: "row",
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  pickerWrapper: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  picker: {
    height: 56,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
  },
});
