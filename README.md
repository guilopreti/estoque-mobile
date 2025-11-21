# 📦 Estoque Mobile - Aplicativo de Gerenciamento de Estoque

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)

Um aplicativo mobile moderno e intuitivo para gerenciamento completo de estoque, desenvolvido com React Native, Expo e TypeScript.

## ✨ Funcionalidades

### 🔐 Autenticação

- **Login seguro** com validação de credenciais e JWT
- **Cadastro de novos usuários** com validação de dados
- **Gerenciamento de sessão** com AsyncStorage
- **Proteção de rotas** com contexto de autenticação
- **Interceptor automático** de token em todas as requisições
- Tratamento de token expirado (logout automático)

### 👤 Perfil do Usuário

- Visualização de informações pessoais
- Edição de perfil (nome, e-mail e senha opcional)
- **Atualização em tempo real** das informações na interface
- Validação de formulários com mensagens de erro
- Exclusão de conta com confirmação
- Logout seguro

### 📦 Gerenciamento de Produtos

- Listagem completa de produtos
- **Filtro por categoria** - Visualize produtos de uma categoria específica
- Criação de novos produtos
- Edição de produtos existentes
- Exclusão de produtos
- Associação de produtos a categorias
- Controle de preço e quantidade em estoque
- Pull-to-refresh para atualização
- Validação de formulários com mensagens de erro

### 📁 Gerenciamento de Categorias

- Listagem de todas as categorias
- Criação de novas categorias
- Edição de categorias
- Exclusão de categorias
- Organização visual com ícones
- Validação de formulários
- Pull-to-refresh para atualização

### 📊 Dashboard

- Visão geral do estoque
- Estatísticas em tempo real:
  - Produtos com estoque baixo (< 10 unidades)
  - Valor total do estoque (preço × quantidade)
- Status do sistema (online, sincronizado, protegido)
- **Acesso ao histórico de atividades** - Botão destacado para ver todas as alterações

### 📜 Histórico de Atividades

- **Registro automático** de todas as ações (criar, editar, deletar)
- Visualização completa de atividades de todos os usuários
- **Filtro "Minhas Ações"** - Veja apenas suas próprias atividades
- Informações detalhadas:
  - Nome do usuário que realizou a ação
  - Tipo de ação (criação, atualização, exclusão)
  - Nome da entidade (produto/categoria)
  - Data e hora com formato relativo ("5min atrás", "2h atrás")
  - IDs de produtos e categorias
- Ícones coloridos por tipo de ação (verde=criar, amarelo=editar, vermelho=deletar)
- Pull-to-refresh para atualização

## 🏗️ Arquitetura do Projeto

```
estoqueMobile/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Layout das tabs
│   │   ├── index.tsx            # Dashboard
│   │   ├── products.tsx         # Tela de produtos
│   │   ├── categories.tsx       # Tela de categorias
│   │   └── profile.tsx          # Tela de perfil
│   ├── _layout.tsx              # Layout principal com navegação e proteção de rotas
│   ├── activity.tsx             # Tela de histórico de atividades
│   ├── login.tsx                # Tela de login
│   └── register.tsx             # Tela de cadastro
├── components/
│   └── ui/
│       ├── button.tsx           # Componente de botão reutilizável
│       ├── card.tsx             # Componente de card
│       ├── input.tsx            # Componente de input
│       └── modal.tsx            # Componente de modal
├── contexts/
│   └── AuthContext.tsx          # Contexto de autenticação global
├── screens/
│   ├── ActivityScreen.tsx       # Tela de histórico de atividades
│   ├── ProductsScreen.tsx       # Tela de produtos com filtro
│   ├── CategoriesScreen.tsx     # Tela de categorias
│   └── ProfileScreen.tsx        # Tela de perfil
├── services/
│   ├── api.ts                   # Configuração do Axios com interceptor
│   ├── auth.service.ts          # Serviços de autenticação
│   ├── user.service.ts          # Serviços de usuários
│   ├── product.service.ts       # Serviços de produtos
│   ├── category.service.ts      # Serviços de categorias
│   └── activity.service.ts      # Serviços de histórico
├── types/
│   └── index.ts                 # Tipos TypeScript
├── constants/
│   └── config.ts                # Configurações da aplicação
└── README.md                    # Este arquivo
```

## 🚀 Tecnologias Utilizadas

- **React Native** - Framework para desenvolvimento mobile
- **Expo** - Plataforma e ferramentas para React Native
- **TypeScript** - Superset JavaScript com tipagem estática
- **Expo Router** - Navegação file-based
- **Axios** - Cliente HTTP para requisições à API
- **AsyncStorage** - Persistência de dados local
- **Ionicons** - Biblioteca de ícones
- **React Navigation** - Navegação entre telas

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn
- Expo CLI
- Expo Go (app mobile para testes) ou emulador Android/iOS

## 🔧 Instalação

1. **Clone o repositório**

```bash
git clone <seu-repositorio>
cd estoqueMobile
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure a URL da API**

A API possui **detecção automática de URL** baseada na plataforma:

- **Android Emulator**: `http://10.0.2.2:3333`
- **iOS Simulator**: `http://localhost:3333`
- **Dispositivos físicos**: IP detectado automaticamente via Expo

Se necessário, você pode ajustar manualmente em `services/api.ts`:

```typescript
const baseURL = getBaseURL(); // Detecta automaticamente
// ou defina manualmente:
// const baseURL = "http://SEU_IP:3333";
```

4. **Inicie o projeto**

```bash
npx expo start
```

5. **Execute no dispositivo**

- Escaneie o QR Code com o app Expo Go (Android/iOS)
- Ou pressione `a` para Android emulator
- Ou pressione `i` para iOS simulator

## 🔒 Segurança

- Senhas **não são armazenadas** no app (apenas token JWT)
- **Token JWT** é usado para autenticação em todas as requisições protegidas
- **Interceptor automático** injeta o token em todas as requisições
- **Tratamento de token expirado** com logout automático (401)
- **Proteção de rotas** - usuários não autenticados são redirecionados ao login
- **Validação no backend** - user_id extraído do token JWT (não enviado no body)
- **AsyncStorage seguro** para persistência local de dados
- **Histórico de atividades** automático para auditoria de ações

---
