import { useAuth } from "@/contexts/AuthContext";
import { activityService } from "@/services/activity.service";
import { UserActivity } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ActivityScreen() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "mine">("all");

  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);
      let data: UserActivity[];

      if (filter === "mine" && user) {
        data = await activityService.getActivitiesByUser(user.id);
      } else {
        data = await activityService.getAllActivities();
      }

      setActivities(data);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      Alert.alert(
        "Erro",
        "Não foi possível carregar o histórico de atividades"
      );
    } finally {
      setLoading(false);
    }
  }, [filter, user]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  }, [loadActivities]);

  const getActionIcon = (action: string) => {
    switch (action) {
      case "created":
        return "add-circle";
      case "updated":
        return "create";
      case "deleted":
        return "trash";
      default:
        return "help-circle";
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "created":
        return "#10B981";
      case "updated":
        return "#F59E0B";
      case "deleted":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getActionText = (action: string) => {
    switch (action) {
      case "created":
        return "Criou";
      case "updated":
        return "Atualizou";
      case "deleted":
        return "Deletou";
      default:
        return action;
    }
  };

  const getEntityText = (activity: UserActivity) => {
    if (activity.product_id) {
      return "produto";
    } else if (activity.category_id) {
      return "categoria";
    }
    return "item";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Agora";
    if (minutes < 60) return `${minutes}min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days < 7) return `${days}d atrás`;

    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderActivity = ({ item }: { item: UserActivity }) => {
    const actionColor = getActionColor(item.action);

    return (
      <View style={styles.activityCard}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: actionColor + "20" },
          ]}
        >
          <Ionicons
            name={getActionIcon(item.action) as any}
            size={24}
            color={actionColor}
          />
        </View>

        <View style={styles.activityContent}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityAction}>
              {getActionText(item.action)} {getEntityText(item)}
            </Text>
            <Text style={styles.activityTime}>
              {formatDate(item.created_at)}
            </Text>
          </View>

          <Text style={styles.entityName}>{item.entity_name}</Text>

          {item.details && (
            <Text style={styles.activityDetails}>{item.details}</Text>
          )}

          {item.product_id && (
            <Text style={styles.entityId}>Produto ID: {item.product_id}</Text>
          )}
          {item.category_id && (
            <Text style={styles.entityId}>
              Categoria ID: {item.category_id}
            </Text>
          )}

          {filter === "all" && (
            <View style={styles.userInfo}>
              <Ionicons
                name="person-circle-outline"
                size={14}
                color="#6B7280"
              />
              <Text style={styles.userName}>{item.user_name}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Carregando histórico...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "all" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.filterTextActive,
            ]}
          >
            Todas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "mine" && styles.filterButtonActive,
          ]}
          onPress={() => setFilter("mine")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "mine" && styles.filterTextActive,
            ]}
          >
            Minhas Ações
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {activities.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="time-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>Nenhuma atividade registrada</Text>
          <Text style={styles.emptySubtext}>
            {filter === "mine"
              ? "Você ainda não realizou nenhuma ação"
              : "Ainda não há atividades no sistema"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderActivity}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#6366F1"]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6B7280",
  },
  filterContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  filterText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  activityCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  activityAction: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  activityTime: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  entityName: {
    fontSize: 15,
    color: "#374151",
    marginBottom: 4,
  },
  activityDetails: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  entityId: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
    fontStyle: "italic",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 6,
  },
  userName: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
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
    textAlign: "center",
    marginTop: 8,
  },
});
