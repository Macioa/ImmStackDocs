/**
 * The themed modal every auth view opens in, and the antd theme it uses.
 *
 * @module components/auth/AuthModal
 * @example
 * ```tsx
 * import { AuthModal } from "./AuthModal";
 * <AuthModal title="Sign in" visible={open} onCancel={close}>...</AuthModal>;
 * ```
 */
import React from "react";
import { ConfigProvider, Modal, theme } from "antd";
import "./auth.css";
import { currentTheme, themeColors, type ThemeName } from "@theme/themes";
import { useThemeName } from "../ThemeSelect";

// The antd theme built from the active UI theme's colors
export const authTheme = (name: ThemeName = currentTheme()) => {
  const colors = themeColors(name);
  return {
    algorithm: colors.dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: colors.accent,
      colorLink: colors.accent,
      colorInfo: colors.info,
      colorSuccess: colors.success,
      colorError: colors.danger,
      colorWarning: colors.warn,
      colorText: colors.text,
      colorBgElevated: colors.surface,
      colorBgContainer: colors.surface2,
      colorBorder: colors.lineStrong,
      borderRadius: 10,
    },
  };
};

// Static message / notification toasts render outside any ConfigProvider; theme them too
ConfigProvider.config({
  holderRender: (children) => (
    <ConfigProvider theme={authTheme()}>{children}</ConfigProvider>
  ),
});

interface AuthModalProps {
  title: string;
  visible: boolean;
  onCancel: () => void;
  children: React.ReactNode;
}

// Shared shell for the sign in and register panels
export const AuthModal: React.FC<AuthModalProps> = ({
  title,
  visible,
  onCancel,
  children,
}) => {
  const themeName = useThemeName();
  return (
    <ConfigProvider theme={authTheme(themeName)}>
      <Modal
        title={<span className="auth-modal-title">{title}</span>}
        open={visible}
        onCancel={onCancel}
        footer={null}
        width={400}
        centered
        rootClassName="auth-modal"
      >
        {children}
      </Modal>
    </ConfigProvider>
  );
};
