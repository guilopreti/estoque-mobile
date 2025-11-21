import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { categoryService } from "@/services/category.service";
import { productService } from "@/services/product.service";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DashboardScreen() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    lowStock: 0,
    totalValue: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const products = await productService.getAllProducts();
      const categories = await categoryService.getAllCategories();

      const lowStockProducts = products.filter((p) => p.quantity < 10).length;
      const totalValue = products.reduce(
        (sum, p) => sum + p.price * p.quantity,
        0
      );

      setStats({
        totalProducts: products.length,
        totalCategories: categories.length,
        lowStock: lowStockProducts,
        totalValue,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.name}! 👋</Text>
          <Text style={styles.subtitle}>Bem-vindo ao seu estoque</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.statsGrid}>
          <Card>
            <View style={styles.statCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: "#EEF2FF" }]}
              >
                <Ionicons name="cube" size={32} color="#6366F1" />
              </View>
              <Text style={styles.statValue}>{stats.lowStock}</Text>
              <Text style={styles.statLabel}>Estoque Baixo</Text>
            </View>
          </Card>

          <Card>
            <View style={styles.statCard}>
              <View
                style={[styles.iconContainer, { backgroundColor: "#D1FAE5" }]}
              >
                <Ionicons name="cash" size={32} color="#10B981" />
              </View>
              <Text style={styles.statValue}>
                R$ {stats.totalValue.toFixed(2)}
              </Text>
              <Text style={styles.statLabel}>Valor Total</Text>
            </View>
          </Card>
        </View>

        <Card title="Visão Geral" icon="bar-chart">
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={styles.infoText}>Sistema Online</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="sync" size={20} color="#6366F1" />
              <Text style={styles.infoText}>Sincronizado</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="shield-checkmark" size={20} color="#10B981" />
              <Text style={styles.infoText}>Dados Protegidos</Text>
            </View>
          </View>
        </Card>

        <Card title="Histórico de Atividades" icon="time">
          <Text style={styles.historyDescription}>
            Acompanhe todas as alterações realizadas no sistema por todos os
            usuários
          </Text>
          <TouchableOpacity
            style={styles.historyButton}
            activeOpacity={0.8}
            onPress={() => {
              router.push("/activity");
            }}
          >
            <Ionicons name="list" size={24} color="#FFFFFF" />
            <Text style={styles.historyButtonText}>Ver Histórico Completo</Text>
            <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  content: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    alignItems: "center",
    paddingVertical: 8,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  infoRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  historyDescription: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 16,
    textAlign: "center",
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6366F1",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 12,
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  historyButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
