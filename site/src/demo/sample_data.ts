/**
 * The demo's canned data: what each of the two sample users sees in the auth and billing screens.
 * It only shows what the screens look like; nothing here changes. Nobody is real, and the team's
 * emails use a reserved example domain.
 *
 * @module demo/sample_data
 * @example
 * ```ts
 * import { SAMPLES } from "./sample_data";
 * SAMPLES.group_admin.appeals[0].status; // "open"
 * ```
 */
import type { AccountMember, AccountSecurity, OAuthAccount, Security } from "../lib/requests/Account";
import type { AccessOffer, AccountAccess } from "../lib/requests/AccountAccess";
import type { AccountAppeal, Appeal, LogEntry, Notice } from "../lib/requests/AdminLog";
import type { Invitation, Passkey } from "../lib/requests/Passkeys";
import type {
  DisabledAccount,
  Payment,
  Subscription,
  SubscriptionPlan,
  SwitchPreview,
} from "../lib/requests/Payments";
import type { Account } from "../lib/state/User";

export type Persona = "individual" | "group_admin";

export type Sample = {
  accounts: Account[];
  members: Record<string, AccountMember[]>;
  account_invitations: Record<string, Invitation[]>;
  access: AccountAccess;
  log: LogEntry[];
  appeals: AccountAppeal[];
  notices: Notice[];
  subscription: Subscription;
  payments: Payment[];
  disabled_accounts: DisabledAccount[];
};

export const PERSONAS: Record<Persona, { id: string; email: string; label: string }> = {
  individual: { id: "u-individual", email: "demo@immutablestack.dev", label: "Individual" },
  group_admin: { id: "u-admin", email: "group.admin@acme.example", label: "Group Admin" },
};

const ME = PERSONAS.individual;
const ADMIN = PERSONAS.group_admin;
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const daysAhead = (days: number) => daysAgo(-days);

/* Sign-in and profile, the same for both users */

export const PROVIDERS = [
  { name: "google", label: "Google" },
  { name: "microsoft", label: "Microsoft" },
  { name: "github", label: "GitHub" },
  { name: "discord", label: "Discord" },
  { name: "linkedin", label: "LinkedIn" },
  { name: "x", label: "X" },
  { name: "facebook", label: "Facebook" },
];

export const SECURITY: Security = {
  two_factor_enabled: false,
  methods: [],
  totp_enabled: false,
  email_otp_enabled: false,
  email_available: true,
  required_by_server: false,
  required_by_account: false,
  email_codes_allowed: true,
  setup_required: false,
  has_password: true,
  recovery_codes_remaining: 12,
};

export const TOTP = {
  secret: "JBSWY3DPEHPK3PXP",
  uri: "otpauth://totp/ImmutableStack:demo?secret=JBSWY3DPEHPK3PXP&issuer=ImmutableStack",
};

export const RECOVERY_CODES = [
  "7f3k-9qx2",
  "m4pz-t8lw",
  "c2vn-6hra",
  "qj5d-1ybe",
  "w9gs-k3nu",
  "h6te-2mcf",
];

export const PASSKEYS: Passkey[] = [
  {
    id: "pk-1",
    label: "MacBook Touch ID",
    last_used_at: daysAgo(1),
    inserted_at: daysAgo(60),
  },
  { id: "pk-2", label: "YubiKey 5C", last_used_at: null, inserted_at: daysAgo(40) },
];

export const OAUTH_ACCOUNTS: OAuthAccount[] = [
  {
    id: "oa-1",
    provider: "github",
    provider_email: "demo@users.noreply.github.example",
    inserted_at: daysAgo(58),
  },
];

const invitation = (id: string, email: string | null, note: string | null, days: number) =>
  ({ id, email, note, expires_at: daysAhead(days) }) as Invitation;

export const INVITATIONS = [invitation("inv-3", "teammate@example.com", "Design review", 5)];
export const NEW_INVITATION = { ...invitation("inv-new", null, null, 7), token: "demo-invite" };

export const ACCOUNT_SECURITY: AccountSecurity = {
  id: "a-acme",
  require_2fa: false,
  allow_email_codes: true,
  inherited: { require_2fa: false, allow_email_codes: true },
  server: { require_2fa: false, allow_email_codes: true },
  can_edit: true,
};

/* Accounts and their people */

const account = (
  id: string,
  name: string,
  parent_account_id: string | null,
  depth: number,
  overrides: Partial<Account> = {},
) =>
  ({
    id,
    name,
    parent_account_id,
    depth,
    owner_id: ADMIN.id,
    role: "owner",
    admin: true,
    inherited: false,
    inserted_at: daysAgo(120),
    updated_at: daysAgo(120),
    ...overrides,
  }) as Account;

const member = (name: string, overrides: Partial<AccountMember> = {}): AccountMember => ({
  user_id: `u-${name.split(".")[0]}`,
  email: `${name}@acme.example`,
  role: "member",
  admin: false,
  inherited: false,
  from_account_id: null,
  from_account_name: null,
  ...overrides,
});

const owner = ({ id, email }: { id: string; email: string }) =>
  member("owner", { user_id: id, email, role: "owner", admin: true });

const from = (from_account_id: string, from_account_name: string, people: AccountMember[]) =>
  people.map((person) => ({ ...person, inherited: true, from_account_id, from_account_name }));

const ACME_TEAM = [member("priya.shah", { admin: true }), member("marcus.lee"), member("dana.ortiz")];
const EAST_TEAM = [member("tomas.novak", { admin: true }), member("aisha.bello"), member("jun.park")];
const STORE_TEAM = [member("elena.rossi"), member("owen.clark")];
const WEST_TEAM = [
  member("fatima.noor", { role: "owner", admin: true }),
  member("liam.murphy"),
  member("sofia.mendes"),
];
const FROM_ACME = from("a-acme", "Acme", ACME_TEAM);

/* Access */

const TAGS = [
  { name: "account_admin", desc: "Runs the account" },
  { name: "billing", desc: "Sees plans and payments" },
  { name: "projects", desc: "Creates and edits projects" },
  { name: "reports", desc: "Reads reports" },
];

const holder = (user_id: string, email: string, expires_at: string | null = null) => ({
  user_id,
  email,
  expires_at,
});

const offer = (id: string, label: string, overrides: Partial<AccessOffer>): AccessOffer => ({
  id,
  label,
  tag_id: label,
  group_id: null,
  applies_to: "account",
  members: false,
  locked: false,
  holders: [],
  ...overrides,
});

/* Log, notices and appeals */

const entry = (
  id: string,
  days: number,
  action: string,
  change: string,
  reason: string,
  target_email: string | null = null,
): LogEntry => ({
  id,
  action,
  change,
  reason,
  target_email,
  actor_email: ADMIN.email,
  actor_role: "owner",
  inserted_at: daysAgo(days),
});

/** The sample appeal: its sender sees it waiting, and the group admin sees it to decide */
const APPEAL: Appeal = {
  id: "appeal-demo",
  message: "My contract was renewed on Friday. I still need my projects in Acme.",
  status: "open",
  decision_reason: null,
  decided_at: null,
  inserted_at: daysAgo(1),
};

const DECLINED_APPEAL: Appeal = {
  id: "appeal-nina",
  message: "I still review the partner reports every week.",
  status: "declined",
  decision_reason: "Partners use their own workspace",
  decided_at: daysAgo(24),
  inserted_at: daysAgo(25),
};

const REMOVED_REASON = "The contract ended last month";

/* Billing: the app's sample plans */

const plan = (tier: number, name: string, terms: Partial<SubscriptionPlan>): SubscriptionPlan => ({
  id: `plan-${tier}`,
  name,
  description: null,
  price: "0.50",
  currency: "USD",
  active: true,
  coverage: "self",
  billing_account_id: null,
  metadata: {},
  interval: "month",
  interval_count: 1,
  trial_days: 0,
  pricing: "flat",
  audience: "solo",
  tier,
  limits: {},
  ...terms,
});

const INDIVIDUAL_MONTHLY = plan(1, "Individual Monthly", {
  description: "One account, billed monthly",
  limits: { projects: 3 },
});
const TEAM_MONTHLY = plan(3, "Team Monthly", {
  description: "An account and all its subaccounts, billed monthly",
  coverage: "subtree",
  audience: "group",
  limits: { members: 25, projects: 50 },
});

export const PLANS: SubscriptionPlan[] = [
  INDIVIDUAL_MONTHLY,
  plan(2, "Individual Plus", {
    description: "One account with more room, billed monthly",
    price: "1.00",
    limits: { projects: 20 },
  }),
  TEAM_MONTHLY,
  plan(4, "Team Per Member", {
    description: "An account and all its subaccounts, billed monthly for each person",
    coverage: "subtree",
    audience: "group",
    pricing: "per_member",
    limits: { projects: 200 },
  }),
];

const preview = (charge_today: string, next_bill: string, quantity = 1): SwitchPreview => ({
  credit: "0.30",
  credit_as: "first_bill",
  charge_today,
  next_bill,
  next_bill_at: daysAhead(30),
  currency: "USD",
  quantity,
});

/** What the switch dialog shows for each plan */
export const PREVIEWS: Record<string, SwitchPreview> = {
  "plan-1": preview("0.20", "0.50"),
  "plan-2": preview("0.70", "1.00"),
  "plan-3": preview("0.20", "0.50"),
  "plan-4": preview("5.70", "6.00", 12),
};

const subscription = (
  account_id: string,
  user_id: string,
  held: SubscriptionPlan,
  renews_in = 18,
): Subscription => ({
  id: `sub-${account_id}`,
  provider: "stripe",
  quantity: 1,
  status: "active",
  current_period_start: daysAgo(12),
  current_period_end: daysAhead(renews_in),
  cancel_at_period_end: false,
  trial_end: null,
  account_id,
  billing_account_id: account_id,
  user_id,
  plan: held,
});

const payment = (account_id: string, user_id: string, days: number): Payment => ({
  id: `pay-${account_id}-${days}`,
  provider: "stripe",
  status: "paid",
  kind: "charge",
  amount: "0.50",
  refunded_amount: "0",
  currency: "USD",
  checkout_id: null,
  checkout_url: null,
  subscription_id: `sub-${account_id}`,
  purchase_id: null,
  billing_account_id: account_id,
  user_id,
  paid_at: daysAgo(days),
  inserted_at: daysAgo(days),
});

/* What each sample user sees */

const individual: Sample = {
  accounts: [account("a-me", "Demo Workspace", null, 0, { owner_id: ME.id })],
  members: { "a-me": [owner(ME)] },
  account_invitations: {},
  access: {
    access: [
      offer("offer-me", "account_admin", {
        applies_to: "subaccounts",
        locked: true,
        holders: [holder(ME.id, ME.email)],
      }),
    ],
    tags: TAGS,
    groups: [{ id: "g-auditors", label: "Auditors", tags: ["reports"], own: false }],
    people: [{ user_id: ME.id, email: ME.email }],
  },
  log: [],
  appeals: [],
  notices: [
    {
      id: "n-me",
      change: "You were removed from Acme.",
      made_by: "An admin of Acme",
      reason: REMOVED_REASON,
      appealable: true,
      dismissable: true,
      appeal: APPEAL,
      inserted_at: daysAgo(2),
    },
    {
      id: "n-me-northwind",
      change: "You were removed from Northwind Studio.",
      made_by: "An admin of Northwind Studio",
      reason: "No sign-ins for 90 days",
      appealable: true,
      dismissable: true,
      appeal: null,
      inserted_at: daysAgo(6),
    },
  ],
  subscription: subscription("a-me", ME.id, INDIVIDUAL_MONTHLY),
  payments: [payment("a-me", ME.id, 12), payment("a-me", ME.id, 42)],
  disabled_accounts: [],
};

const groupAdmin: Sample = {
  accounts: [
    account("a-acme", "Acme", null, 0),
    account("a-east", "Acme East", "a-acme", 1),
    account("a-store", "Acme East Store", "a-east", 2),
    account("a-west", "Acme West", "a-acme", 1, { owner_id: "u-fatima", inherited: true }),
  ],
  members: {
    "a-acme": [owner(ADMIN), ...ACME_TEAM],
    "a-east": [owner(ADMIN), ...EAST_TEAM, ...FROM_ACME],
    "a-store": [
      owner(ADMIN),
      ...STORE_TEAM,
      ...from("a-east", "Acme East", EAST_TEAM),
      ...FROM_ACME,
    ],
    "a-west": [...WEST_TEAM, ...from("a-acme", "Acme", [owner(ADMIN)]), ...FROM_ACME],
  },
  account_invitations: {
    "a-acme": [
      invitation("inv-1", "new.hire@acme.example", null, 6),
      invitation("inv-2", null, null, 3),
    ],
  },
  access: {
    access: [
      offer("offer-admin", "account_admin", {
        applies_to: "subaccounts",
        locked: true,
        holders: [holder(ADMIN.id, ADMIN.email), holder("u-priya", "priya.shah@acme.example")],
      }),
      offer("offer-projects", "projects", {
        members: true,
        holders: [holder("u-marcus", "marcus.lee@acme.example")],
      }),
      offer("offer-reports", "reports", {
        applies_to: "subaccounts",
        holders: [
          holder("u-marcus", "marcus.lee@acme.example"),
          holder("u-dana", "dana.ortiz@acme.example", daysAhead(30)),
        ],
      }),
      offer("offer-finance", "Finance", {
        tag_id: null,
        group_id: "g-finance",
        holders: [holder("u-dana", "dana.ortiz@acme.example")],
      }),
    ],
    tags: TAGS,
    groups: [
      { id: "g-auditors", label: "Auditors", tags: ["reports"], own: false },
      { id: "g-finance", label: "Finance", tags: ["billing", "reports"], own: true },
    ],
    people: [owner(ADMIN), ...ACME_TEAM].map(({ user_id, email }) => ({ user_id, email })),
  },
  log: [
    entry(
      "log-1",
      2,
      "member_removed",
      `${ME.email} was removed from Acme.`,
      REMOVED_REASON,
      ME.email,
    ),
    entry(
      "log-2",
      8,
      "access_given",
      "marcus.lee@acme.example was given reports in Acme.",
      "Runs the weekly report",
      "marcus.lee@acme.example",
    ),
    entry(
      "log-3",
      12,
      "account_policy_changed",
      "The sign-in rules of Acme changed: emailed codes are allowed.",
      "Kept email sign-in codes available",
    ),
    entry(
      "log-4",
      20,
      "account_admin_given",
      "priya.shah@acme.example was made an admin of Acme.",
      "Covers for me on leave",
      "priya.shah@acme.example",
    ),
    entry(
      "log-5",
      24,
      "appeal_declined",
      "nina.volkov@acme.example's appeal against leaving Acme was declined.",
      "Partners use their own workspace",
      "nina.volkov@acme.example",
    ),
    entry(
      "log-6",
      26,
      "member_removed",
      "nina.volkov@acme.example was removed from Acme.",
      "Moved to a partner company",
      "nina.volkov@acme.example",
    ),
    entry(
      "log-7",
      30,
      "group_created",
      "The group Finance was made in Acme.",
      "Finance needs both tags",
    ),
    entry(
      "log-8",
      80,
      "account_renamed",
      "The account Acme Tools is now called Acme.",
      "New brand",
    ),
  ],
  appeals: [
    {
      ...APPEAL,
      user_id: ME.id,
      email: ME.email,
      change: `${ME.email} was removed from Acme.`,
      reason: REMOVED_REASON,
    },
    {
      ...DECLINED_APPEAL,
      user_id: "u-nina",
      email: "nina.volkov@acme.example",
      change: "nina.volkov@acme.example was removed from Acme.",
      reason: "Moved to a partner company",
    },
  ],
  notices: [
    {
      id: "n-labs",
      change: "The account Acme Labs was disabled, with every account beneath it.",
      made_by: "An app admin",
      reason: "Unusual traffic from this account",
      appealable: true,
      dismissable: false,
      appeal: {
        ...APPEAL,
        id: "appeal-labs",
        message: "The traffic was our load test, and it has ended. Please turn Acme Labs back on.",
      },
      inserted_at: daysAgo(5),
    },
  ],
  subscription: subscription("a-acme", ADMIN.id, TEAM_MONTHLY),
  payments: [12, 42, 72].map((days) => payment("a-acme", ADMIN.id, days)),
  disabled_accounts: [
    {
      account_name: "Acme Labs",
      subscription: subscription("a-labs", ADMIN.id, INDIVIDUAL_MONTHLY, 9),
    },
  ],
};

export const SAMPLES: Record<Persona, Sample> = { individual, group_admin: groupAdmin };
