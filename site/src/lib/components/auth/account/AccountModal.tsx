/**
 * The signed-in user's profile modal: a menu of panels for the overview, email, password,
 * two-factor, passkeys, recovery codes, sessions and connected accounts, notices of what admins
 * changed, an Account group with the accounts and sub-accounts, team and access, and invitations.
 * Access and the log only show to an admin of the current account.
 *
 * @module components/auth/account/AccountModal
 * @example
 * ```tsx
 * import { AccountModal } from "@components/auth/account/AccountModal";
 * <AccountModal visible={open} onCancel={() => setOpen(false)} />;
 * ```
 */
import React, { useEffect, useState } from "react";
import { ConfigProvider, Menu, Modal, message, type MenuProps } from "antd";
import {
  ApiOutlined,
  ApartmentOutlined,
  CreditCardOutlined,
  FileSearchOutlined,
  BellOutlined,
  KeyOutlined,
  MailOutlined,
  SafetyOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";
import { selectCurrentAccount, selectUserdata } from "../../../state/User";
import { getSecurity, type Security } from "../../../requests/Account";
import { authTheme } from "../AuthModal";
import { useThemeName } from "../../ThemeSelect";
import { OverviewPanel } from "./OverviewPanel";
import { EmailPanel } from "./EmailPanel";
import { ConnectedAccountsPanel } from "./ConnectedAccountsPanel";
import { PasswordPanel } from "./PasswordPanel";
import { TwoFactorPanel } from "./TwoFactorPanel";
import { AuthenticatorPanel } from "./AuthenticatorPanel";
import { EmailCodesPanel } from "./EmailCodesPanel";
import { PasskeysPanel } from "./PasskeysPanel";
import { RecoveryCodesPanel } from "./RecoveryCodesPanel";
import { SessionsPanel } from "./SessionsPanel";
import { AccountsPanel } from "./AccountsPanel";
import { TeamPanel } from "./TeamPanel";
import { AccessPanel } from "./AccessPanel";
import { BillingPanel } from "../../billing/BillingPanel";
import { AccountSecurityPanel } from "./AccountSecurityPanel";
import { InvitationsPanel } from "./InvitationsPanel";
import { NoticesPanel } from "./NoticesPanel";
import { AccountLogPanel } from "./AccountLogPanel";
import type { PanelProps } from "./panel";
import "./account.css";

type Section =
  | "overview"
  | "notices"
  | "account-log"
  | "email"
  | "connected-accounts"
  | "password"
  | "two-factor"
  | "authenticator"
  | "email-codes"
  | "passkeys"
  | "recovery-codes"
  | "sessions"
  | "accounts"
  | "team"
  | "access"
  | "account-security"
  | "billing"
  | "invitations";

/** Groups expand in the left navigation; each leaf key opens one panel. Access, Security settings and the log are for admins. */
const navigation = (isAdmin: boolean, paysHere: boolean): NonNullable<MenuProps["items"]> => [
  { key: "overview", icon: <UserOutlined />, label: "Overview" },
  { key: "notices", icon: <BellOutlined />, label: "Notices" },
  { key: "email", icon: <MailOutlined />, label: "Email" },
  {
    key: "connected-accounts",
    icon: <ApiOutlined />,
    label: "Connected accounts",
  },
  {
    key: "security",
    icon: <SafetyOutlined />,
    label: "Security",
    children: [
      { key: "password", label: "Password" },
      { key: "two-factor", label: "Two-factor" },
      { key: "authenticator", label: "Authenticator app" },
      { key: "email-codes", label: "Email codes" },
      { key: "passkeys", label: "Passkeys" },
      { key: "recovery-codes", label: "Recovery codes" },
      { key: "sessions", label: "Sessions" },
    ],
  },
  {
    key: "account",
    icon: <ApartmentOutlined />,
    label: "Account",
    children: [
      { key: "accounts", label: "Accounts" },
      { key: "team", icon: <TeamOutlined />, label: "Team" },
      ...(paysHere ? [{ key: "billing", icon: <CreditCardOutlined />, label: "Billing" }] : []),
      ...(isAdmin
        ? [
            { key: "access", icon: <KeyOutlined />, label: "Access" },
            {
              key: "account-security",
              icon: <SafetyOutlined />,
              label: "Security settings",
            },
            { key: "account-log", icon: <FileSearchOutlined />, label: "Log and appeals" },
          ]
        : []),
    ],
  },
  {
    key: "people",
    icon: <UserAddOutlined />,
    label: "Invitations",
    children: [{ key: "invitations", label: "Manage invitations" }],
  },
];

/** Panels only an account admin sees; anyone else lands on Team. */
const adminOnly: Section[] = ["access", "account-security", "account-log"];

const panels: Record<Section, React.FC<PanelProps>> = {
  overview: OverviewPanel,
  notices: NoticesPanel,
  email: EmailPanel,
  "connected-accounts": ConnectedAccountsPanel,
  password: PasswordPanel,
  "two-factor": TwoFactorPanel,
  authenticator: AuthenticatorPanel,
  "email-codes": EmailCodesPanel,
  passkeys: PasskeysPanel,
  "recovery-codes": RecoveryCodesPanel,
  sessions: SessionsPanel,
  accounts: AccountsPanel,
  team: TeamPanel,
  access: AccessPanel,
  billing: BillingPanel,
  "account-security": AccountSecurityPanel,
  "account-log": AccountLogPanel,
  invitations: InvitationsPanel,
};

export interface AccountModalProps {
  visible: boolean;
  onCancel: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ visible, onCancel }) => {
  const themeName = useThemeName(),
    userdata = useSelector(selectUserdata),
    isAdmin = !!useSelector(selectCurrentAccount)?.admin,
    hasAccount = !!useSelector(selectCurrentAccount),
    paysHere = isAdmin || !hasAccount,
    [chosen, setSection] = useState<Section>(
      () => (sessionStorage.getItem("immutable_profile_section") as Section | null) || "overview",
    ),
    section =
      (adminOnly.includes(chosen) && !isAdmin) || (chosen === "billing" && !paysHere)
        ? "team"
        : chosen,
    [security, setSecurity] = useState<Security | null>(null),
    refresh = () =>
      getSecurity()
        .then(setSecurity)
        .catch((e) => message.error(e.message)),
    Panel = panels[section];

  useEffect(function openAskedSectionOnce() {
    sessionStorage.removeItem("immutable_profile_section");
  }, []);

  useEffect(() => {
    if (visible) refresh();
  }, [visible]);

  return (
    <ConfigProvider theme={authTheme(themeName)}>
      <Modal
        title={<span className="auth-modal-title">Profile</span>}
        open={visible}
        onCancel={onCancel}
        footer={null}
        width={880}
        centered
        rootClassName="auth-modal account-modal"
        destroyOnHidden
      >
        <div className="account-layout">
          <Menu
            className="account-nav"
            mode="inline"
            items={navigation(isAdmin, paysHere)}
            selectedKeys={[section]}
            defaultOpenKeys={["security", "account"]}
            onClick={({ key }) => setSection(key as Section)}
          />
          <section className="account-panel" data-testid={`account-panel-${section}`}>
            <Panel
              email={userdata?.email || ""}
              security={security}
              setSecurity={setSecurity}
              refresh={refresh}
              go={(key) => setSection(key as Section)}
            />
          </section>
        </div>
      </Modal>
    </ConfigProvider>
  );
};
