import { STORAGE_KEYS } from "@/constants/config";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { AuthContextData, UpdateUserDto, User } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Alert } from "react-native";

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStorageData();
  }, []);

  async function loadStorageData() {
    try {
      const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Erro ao carregar dados do storage:", error);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email: string, password: string) {
    try {
      const response = await authService.login({ email, password });

      setUser(response.user);
      setToken(response.token);

      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify(response.user)
      );
    } catch (error: any) {
      console.error("Erro no login:", error);
      const message =
        error.response?.data?.message ||
        "Erro ao fazer login. Verifique suas credenciais.";
      Alert.alert("Erro no Login", message);
      throw error;
    }
  }

  async function signUp(name: string, email: string, password: string) {
    try {
      await authService.register({ name, email, password });

      Alert.alert(
        "Sucesso!",
        "Conta criada com sucesso! Faça login para continuar.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/login"),
          },
        ]
      );
    } catch (error: any) {
      console.error("Erro no cadastro:", error);
      const message =
        error.response?.data?.message ||
        "Erro ao criar conta. Tente novamente.";
      Alert.alert("Erro no Cadastro", message);
      throw error;
    }
  }

  async function signOut() {
    try {
      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);

      router.replace("/login");
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
      Alert.alert("Erro", "Não foi possível fazer logout. Tente novamente.");
    }
  }

  async function updateUser(userData: UpdateUserDto) {
    try {
      if (!user) throw new Error("Usuário não encontrado");

      const updatedUser = await userService.updateUser(user.id, userData);

      const completeUser = {
        ...user,
        ...updatedUser,
      };

      setUser(completeUser);
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify(completeUser)
      );

      Alert.alert("Sucesso", "Perfil atualizado com sucesso!");
    } catch (error: any) {
      console.error("Erro ao atualizar usuário:", error);
      const message =
        error.response?.data?.message || "Erro ao atualizar perfil.";
      Alert.alert("Erro", message);
      throw error;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        signIn,
        signUp,
        signOut,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }

  return context;
}
