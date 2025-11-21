import { API_TIMEOUT, STORAGE_KEYS } from "@/constants/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Detecta automaticamente a URL base da API de acordo com a plataforma
 */
const getBaseURL = () => {
  // Sempre modo desenvolvimento (sem produção)
  if (!__DEV__) {
    console.warn("⚠️ App em modo produção mas sem URL configurada!");
    return "http://localhost:3333";
  }

  // Tentar pegar o IP do host através do Expo
  const debuggerHost =
    Constants.expoConfig?.hostUri?.split(":").shift() ||
    Constants.manifest?.debuggerHost?.split(":").shift() ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost?.split(":").shift();

  console.log("🔍 debuggerHost detectado:", debuggerHost);
  console.log("📱 Platform:", Platform.OS);

  // Android - Verificar se é emulador ou device físico
  if (Platform.OS === "android") {
    // Se o IP detectado for localhost (127.0.0.1), é Android Emulator
    if (
      !debuggerHost ||
      debuggerHost === "127.0.0.1" ||
      debuggerHost === "localhost"
    ) {
      console.log("⚠️ Android Emulator detectado - usando 10.0.2.2");
      return "http://10.0.2.2:3333";
    }

    // Se for um IP de rede (192.168.x.x, 10.x.x.x), é device físico
    if (debuggerHost && debuggerHost.match(/^(192\.168\.|10\.)/)) {
      const url = `http://${debuggerHost}:3333`;
      console.log("✅ Android Device físico - usando IP:", url);
      return url;
    }

    // Fallback para emulador
    console.log("⚠️ Fallback: Android Emulator");
    return "http://10.0.2.2:3333";
  }

  // iOS - localhost funciona no simulator
  if (Platform.OS === "ios") {
    // Se tiver IP detectado e não for localhost, usar (device físico)
    if (
      debuggerHost &&
      debuggerHost !== "127.0.0.1" &&
      debuggerHost !== "localhost"
    ) {
      const url = `http://${debuggerHost}:3333`;
      console.log("✅ iOS Device físico - usando IP:", url);
      return url;
    }

    console.log("⚠️ iOS Simulator - usando localhost");
    return "http://localhost:3333";
  }

  // Web
  console.log("⚠️ Fallback: Web/Localhost");
  return "http://localhost:3333";
};

const baseURL = getBaseURL();
console.log("🌐 API Base URL FINAL:", baseURL);

const api = axios.create({
  baseURL,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para adicionar o token em todas as requisições
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token inválido ou expirado - fazer logout
      await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    }
    return Promise.reject(error);
  }
);

export default api;
