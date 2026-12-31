/**
 * The header's user menu: sign in and register when signed out; the account modal and sign out
 * when signed in. The dialogs load in their own chunks after the menu.
 *
 * @module components/UserMenu
 * @example
 * ```tsx
 * import { UserMenu } from "@components/auth";
 * <UserMenu />;
 * ```
 */
import React, { lazy, Suspense, useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { Dispatch } from "redux";
import { pipe } from "mincurrypipe";
import { Avatar, ConfigProvider, Dropdown, message, type MenuProps } from "antd";
import { confirmAccount } from "../requests/Account";
import type { OAuthSignup } from "./auth/OAuthSignupModal";
import { selectUserdata, setUserdata } from "../state/User";
import { AUTH_URL, logoutUser, requestCurrentUser } from "../requests/User";
import { authTheme } from "./auth/AuthModal";
import { clearInvite, inviteToken } from "./auth/invite";
import { lockTokenIn } from "./auth/login/LockedNotice";
import { readLock, type Locked } from "../requests/AdminLog";
import { ThemeSelect, useThemeName } from "./ThemeSelect";
import { choosePersona } from "../../demo/mock_api";
import { PERSONAS, type Persona } from "../../demo/sample_data";
import "./styles.css";

const LoginModal = lazy(() =>
  import("./auth/LoginModal").then(({ LoginModal }) => ({ default: LoginModal })),
);
const RegisterModal = lazy(() =>
  import("./auth/RegisterModal").then(({ RegisterModal }) => ({ default: RegisterModal })),
);
const ResetPasswordModal = lazy(() =>
  import("./auth/ResetPasswordModal").then(({ ResetPasswordModal }) => ({
    default: ResetPasswordModal,
  })),
);
const OAuthSignupModal = lazy(() =>
  import("./auth/OAuthSignupModal").then(({ OAuthSignupModal }) => ({ default: OAuthSignupModal })),
);
const JoinAccountModal = lazy(() =>
  import("./auth/JoinAccountModal").then(({ JoinAccountModal }) => ({ default: JoinAccountModal })),
);
const AccountModal = lazy(() =>
  import("./auth/account/AccountModal").then(({ AccountModal }) => ({ default: AccountModal })),
);

/** Gradient person glyph in the theme colors (imm-stop-* / imm-stroke-* in styles.css); the signed-in glow comes from .user-menu-avatar.signed-in */
const NeonUserIcon: React.FC = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" className="imm-stop-1" />
        <stop offset="50%" className="imm-stop-2" />
        <stop offset="100%" className="imm-stop-3" />
      </linearGradient>
    </defs>
    <circle
      cx="12"
      cy="8"
      r="4"
      fill="url(#neonGradient)"
      className="imm-stroke-1"
      strokeWidth="1.5"
    />
    <path
      d="M4 20c0-4 3.5-7 8-7s8 3 8 7"
      fill="url(#neonGradient)"
      className="imm-stroke-3"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export interface UserMenuProps {
  style?: React.CSSProperties;
}

export const UserMenu: React.FC<UserMenuProps> = ({ style }) => {
  const dispatch = useDispatch<Dispatch>(),
    themeName = useThemeName(),
    userdata = useSelector(selectUserdata),
    [loginModalVisible, setLoginModalVisible] = useState(false),
    [registerModalVisible, setRegisterModalVisible] = useState(false),
    [accountModalVisible, setAccountModalVisible] = useState(
      () => !!sessionStorage.getItem("immutable_profile_section"),
    ),
    /** A new key opens the profile anew, on the section asked for */
    [profileKey, setProfileKey] = useState(0),
    openProfile = (section: "overview" | "billing") => {
      sessionStorage.setItem("immutable_profile_section", section);
      setProfileKey((key) => key + 1);
      setAccountModalVisible(true);
    },
    /** DEMO ONLY: which of the two sample users signs in */
    [persona, setPersona] = useState<Persona>("individual"),
    openSignIn = (chosen: Persona) => {
      choosePersona(chosen);
      setPersona(chosen);
      setAccountModalVisible(false);
      setLoginModalVisible(true);
    },
    /** A reset link from the password email carries ?reset=<token>. */
    [resetToken, setResetToken] = useState<string | null>(() =>
      new URLSearchParams(window.location.search).get("reset"),
    ),
    closeReset = () => {
      setResetToken(null);
      window.history.replaceState({}, document.title, window.location.pathname);
    },
    /** An invitation link opened by someone who is signed in, or signs in after opening it. */
    [joinToken, setJoinToken] = useState<string | null>(null),
    /** A new OAuth account picks its email before it is created (see OAuthSignupModal). */
    [oauthSignup, setOAuthSignup] = useState<OAuthSignup | null>(null),
    /** Why a provider's sign-in was refused, from its popup or, without one, from the server. */
    [refused, setRefused] = useState<Locked | null>(null),
    isSignedIn = !!userdata,
    processOAuthSuccess = useCallback(
      (data: any) => {
        if (data.type === "oauth_success" && data.userData) {
          if (data.userData.data) {
            dispatch(setUserdata(data.userData.data));
          }
        }
      },
      [dispatch],
    ),
    handleSignOut = () => {
      pipe(
        () => logoutUser(dispatch),
        () => setLoginModalVisible(false),
      )();
    },
    menuItems: MenuProps["items"] = [
      ...(isSignedIn && userdata?.email
        ? [
            {
              key: "user-email",
              label: userdata.email,
              disabled: true,
              style: { cursor: "default" },
            },
            {
              type: "divider" as const,
            },
          ]
        : []),
      ...(isSignedIn
        ? []
        : [
            ...(["individual", "group_admin"] as const).map((key) => ({
              key: `sign-in-${key}`,
              label: `Sign In (${PERSONAS[key].label})`,
              onClick: () => openSignIn(key),
            })),
            {
              key: "register",
              label: "Register",
              onClick: () => {
                setAccountModalVisible(false);
                setRegisterModalVisible(true);
              },
            },
          ]),
      ...(isSignedIn
        ? [
            {
              key: "account",
              label: "Profile",
              onClick: () => openProfile("overview"),
            },
            {
              key: "subscription",
              label: "Subscription",
              onClick: () => openProfile("billing"),
            },
            {
              key: "sign-out",
              label: "Sign Out",
              onClick: handleSignOut,
            },
          ]
        : []),
    ],
    avatarState = isSignedIn ? "signed-in" : "signed-out";

  useEffect(() => {
    const authOrigin = new URL(AUTH_URL).origin,
      onMessage = (event: MessageEvent) => {
        if (event.origin !== authOrigin) return;
        if (event.data?.type === "oauth_signup") {
          setLoginModalVisible(false);
          setRegisterModalVisible(false);
          setOAuthSignup(event.data);
        }
        if (event.data?.type === "oauth_locked") {
          setRegisterModalVisible(false);
          setRefused(event.data.locked);
        }
      };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(
    function openSignInOnARefusal() {
      if (refused) setLoginModalVisible(true);
    },
    [refused],
  );

  useEffect(function askWhyAProvidersSignInWasRefused() {
    const token = lockTokenIn(window.location.hash);
    if (token === null) return;
    window.history.replaceState({}, document.title, window.location.pathname);
    readLock(token)
      .then(setRefused)
      .catch(() => message.error("That link is invalid or has expired. Sign in again to see why"));
  }, []);

  useEffect(function confirmAccountFromWelcomeEmailLink() {
    const token = new URLSearchParams(window.location.search).get("confirm");
    if (!token) return;
    window.history.replaceState({}, document.title, window.location.pathname);
    confirmAccount(token)
      .then(() => message.success("Your account is confirmed"))
      .catch(() => message.error("That confirmation link is invalid or has expired"));
  }, []);

  useEffect(function openRegistrationFromInvitationLink() {
    if (new URLSearchParams(window.location.search).has("invite")) setRegisterModalVisible(true);
  }, []);

  useEffect(
    function offerToJoinFromInvitationLink() {
      const token = inviteToken();
      if (!userdata?.id || !token) return;
      clearInvite();
      setJoinToken(token);
    },
    [userdata?.id],
  );

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search),
      hashParams = new URLSearchParams(window.location.hash.substring(1)),
      oauthSuccessParam = urlParams.get("oauth_success") || hashParams.get("oauth_success");

    if (oauthSuccessParam) {
      try {
        const data = JSON.parse(decodeURIComponent(oauthSuccessParam));
        processOAuthSuccess(data);
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch {}
    }
  }, [processOAuthSuccess]);

  useEffect(() => {
    requestCurrentUser(dispatch).catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (userdata) {
      return;
    }

    const ignore = () => {},
      stopWhenSignedIn = (userData?: { data?: unknown }) => {
        if (userData?.data) clearInterval(pollForSignIn);
      },
      pollForSignIn = setInterval(
        () => requestCurrentUser(dispatch).then(stopWhenSignedIn).catch(ignore),
        5000,
      ),
      timeoutId = setTimeout(() => {
        clearInterval(pollForSignIn);
      }, 30000);

    return () => {
      clearInterval(pollForSignIn);
      clearTimeout(timeoutId);
    };
  }, [dispatch, userdata]);

  useEffect(() => {
    let broadcastChannel: BroadcastChannel | null = null;
    try {
      broadcastChannel = new BroadcastChannel("oauth_success");
      broadcastChannel.onmessage = (event) => {
        if (event.data?.type === "oauth_success" && event.data.userData) {
          processOAuthSuccess(event.data);
        }
      };
    } catch {}

    return () => {
      if (broadcastChannel) {
        broadcastChannel.close();
      }
    };
  }, [processOAuthSuccess]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event.data?.source === "react-devtools-bridge" ||
        event.data?.source === "react-devtools-content-script"
      ) {
        return;
      }

      const authOrigin = new URL(AUTH_URL).origin,
        uiOrigin = window.location.origin,
        isValidOrigin = event.origin === authOrigin || event.origin === uiOrigin,
        messageData = event.data,
        isValidMessage =
          messageData &&
          typeof messageData === "object" &&
          messageData.type === "oauth_success" &&
          messageData.userData;

      if (!isValidOrigin && !isValidMessage) {
        return;
      }

      if (isValidMessage) {
        processOAuthSuccess(messageData);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [processOAuthSuccess]);

  return (
    <>
      <div className="user-menu" style={style}>
        <ThemeSelect />
        <ConfigProvider theme={authTheme(themeName)}>
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomRight"
            rootClassName="user-menu-dropdown"
            getPopupContainer={(trigger) => trigger.parentElement || document.body}
          >
            <button
              type="button"
              className="user-menu-trigger"
              aria-label={isSignedIn ? "Profile menu" : "Sign in or register"}
            >
              <Avatar
                icon={<NeonUserIcon />}
                className={`user-menu-avatar ${avatarState}`}
                size="large"
              />
            </button>
          </Dropdown>
        </ConfigProvider>
      </div>
      <Suspense fallback={null}>
        <LoginModal
          key={persona}
          persona={persona}
          visible={loginModalVisible}
          refused={refused}
          onCancel={() => {
            setLoginModalVisible(false);
            setRefused(null);
          }}
        />
        <AccountModal
          key={`profile-${profileKey}`}
          visible={accountModalVisible && isSignedIn}
          onCancel={() => setAccountModalVisible(false)}
        />
        <JoinAccountModal token={joinToken} onDone={() => setJoinToken(null)} />
        <OAuthSignupModal signup={oauthSignup} onCancel={() => setOAuthSignup(null)} />
        <ResetPasswordModal
          token={resetToken}
          onCancel={closeReset}
          onDone={() => {
            closeReset();
            setLoginModalVisible(true);
          }}
        />
        <RegisterModal
          visible={registerModalVisible}
          onCancel={() => setRegisterModalVisible(false)}
        />
      </Suspense>
    </>
  );
};
