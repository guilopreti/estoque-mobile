import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  size?: "small" | "medium" | "large";
}

export function Button({
  title,
  variant = "primary",
  loading = false,
  icon,
  size = "medium",
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const buttonStyles = [
    styles.button,
    styles[variant],
    styles[`${size}Button`],
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "outline" ? "#6366F1" : "#FFFFFF"}
        />
      ) : (
        <View style={styles.content}>
          {icon && (
            <Ionicons
              name={icon}
              size={size === "small" ? 16 : 20}
              color={variant === "outline" ? "#6366F1" : "#FFFFFF"}
              style={styles.icon}
            />
          )}
          <Text style={textStyles}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: "600",
  },
  // Variants
  primary: {
    backgroundColor: "#6366F1",
  },
  primaryText: {
    color: "#FFFFFF",
  },
  secondary: {
    backgroundColor: "#10B981",
  },
  secondaryText: {
    color: "#FFFFFF",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#6366F1",
  },
  outlineText: {
    color: "#6366F1",
  },
  danger: {
    backgroundColor: "#EF4444",
  },
  dangerText: {
    color: "#FFFFFF",
  },
  disabled: {
    backgroundColor: "#D1D5DB",
    borderColor: "#D1D5DB",
  },
  // Sizes
  smallButton: {
    height: 40,
    paddingHorizontal: 16,
  },
  smallText: {
    fontSize: 14,
  },
  mediumButton: {
    height: 56,
    paddingHorizontal: 24,
  },
  mediumText: {
    fontSize: 16,
  },
  largeButton: {
    height: 64,
    paddingHorizontal: 32,
  },
  largeText: {
    fontSize: 18,
  },
});
