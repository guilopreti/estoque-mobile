/**
 * Configurações da API
 *
 * A URL da API é detectada AUTOMATICAMENTE baseado na plataforma:
 *
 * - Web: http://localhost:3333
 * - Android Emulator: http://10.0.2.2:3333
 * - Android Device: http://[SEU_IP]:3333 (detectado automaticamente)
 * - iOS Simulator: http://localhost:3333
 * - iOS Device: http://[SEU_IP]:3333 (detectado automaticamente)
 *
 * A detecção é feita em services/api.ts usando o expo-constants
 *
 * IMPORTANTE: Certifique-se de que sua API está rodando na porta 3333
 * e que seu dispositivo físico está na MESMA rede Wi-Fi do seu computador
 */

// Timeout para requisições (em milissegundos)
export const API_TIMEOUT = 10000;

// Chaves do AsyncStorage
export const STORAGE_KEYS = {
  TOKEN: "@estoque:token",
  USER: "@estoque:user",
};

// Configurações de estoque
export const STOCK_CONFIG = {
  LOW_STOCK_THRESHOLD: 10, // Quantidade considerada como estoque baixo
};

// Cores do tema
export const COLORS = {
  primary: "#6366F1",
  secondary: "#10B981",
  danger: "#EF4444",
  warning: "#F59E0B",
  background: "#F9FAFB",
  card: "#FFFFFF",
  text: "#111827",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  disabled: "#D1D5DB",
};

// Mensagens de erro padrão
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Erro de conexão. Verifique sua internet e tente novamente.",
  SERVER_ERROR: "Erro no servidor. Tente novamente mais tarde.",
  UNAUTHORIZED: "Sessão expirada. Faça login novamente.",
  NOT_FOUND: "Recurso não encontrado.",
  VALIDATION_ERROR: "Dados inválidos. Verifique os campos e tente novamente.",
};
