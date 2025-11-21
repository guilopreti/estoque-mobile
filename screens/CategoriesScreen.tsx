import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CustomModal } from "@/components/ui/modal";
import { categoryService } from "@/services/category.service";
import { Category } from "@/types";
import { Ionicons } from "@expo/vector-icons";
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

export default function CategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [])
  );

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
      Alert.alert("Erro", "Não foi possível carregar as categorias");
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCategories();
    setRefreshing(false);
  };

  const openModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setName(category.name);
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
    setEditingCategory(null);
    setName("");
    setNameError("");
  };

  const validateForm = () => {
    if (!name.trim()) {
      setNameError("Nome é obrigatório");
      return false;
    }
    setNameError("");
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, { name });
        Alert.alert("Sucesso", "Categoria atualizada com sucesso!");
      } else {
        await categoryService.createCategory({ name });
        Alert.alert("Sucesso", "Categoria criada com sucesso!");
      }

      closeModal();
      loadCategories();
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
      Alert.alert("Erro", "Não foi possível salvar a categoria");
    }
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      "Confirmar exclusão",
      `Deseja realmente excluir "${category.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await categoryService.deleteCategory(category.id);
              Alert.alert("Sucesso", "Categoria excluída com sucesso!");
              loadCategories();
            } catch (error) {
              console.error("Erro ao excluir categoria:", error);
              Alert.alert("Erro", "Não foi possível excluir a categoria");
            }
          },
        },
      ]
    );
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <Card>
      <View style={styles.categoryContent}>
        <View style={styles.categoryInfo}>
          <View style={styles.iconContainer}>
            <Ionicons name="folder" size={24} color="#6366F1" />
          </View>
          <Text style={styles.categoryName}>{item.name}</Text>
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
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Categorias</Text>
        <Button
          title="Nova"
          icon="add"
          size="small"
          onPress={() => openModal()}
        />
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>Nenhuma categoria cadastrada</Text>
            <Text style={styles.emptySubtext}>
              Toque em &ldquo;Nova&rdquo; para adicionar
            </Text>
          </View>
        }
      />

      <CustomModal
        visible={modalVisible}
        onClose={closeModal}
        title={editingCategory ? "Editar Categoria" : "Nova Categoria"}
      >
        <Input
          label="Nome da categoria"
          placeholder="Ex: Eletrônicos"
          value={name}
          onChangeText={setName}
          error={nameError}
        />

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
  list: {
    padding: 16,
  },
  categoryContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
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
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
  },
});
