// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IconType = any;

// ============================================================
// App Switcher
// ============================================================

export interface AppItem {
  id: string;
  name: string;
  description?: string;
  url: string;
  icon: string;
}

export interface AppSwitcherConfig {
  /** เปิด/ปิด App Switcher ที่ header sidebar */
  enabled: boolean;
  /** "single" = แสดงชื่อ app อย่างเดียว | "multiple" = dropdown เลือก app (SSO-style) */
  mode: "single" | "multiple";
  /** App ปัจจุบัน */
  current: AppItem;
  /** รายการ app ทั้งหมด (ใช้เมื่อ mode: "multiple") */
  apps?: AppItem[];
}

// ============================================================
// Menu
// ============================================================

/** เมนูที่มี submenu → ไม่ต้องใส่ url */
export interface MenuItemWithSub {
  text: string;
  icon?: string;
  active?: string[];
  permissions?: string[];
  items: SubMenuItem[];
}

/** เมนูที่ไม่มี submenu → ต้องใส่ url */
export interface MenuItemDirect {
  text: string;
  url: string;
  icon?: string;
  active?: string[];
  permissions?: string[];
}

export interface SubMenuItem {
  text: string;
  url: string;
  permissions?: string[];
}

/** Section header — แสดงเป็นข้อความหัวกลุ่ม */
export interface MenuHeader {
  header: string;
}

/** Divider — เส้นคั่นแนวนอน */
export interface MenuDivider {
  divider: true;
}

export type MenuEntry =
  | MenuItemWithSub
  | MenuItemDirect
  | MenuHeader
  | MenuDivider;

export interface MenuSection {
  label: string;
  items: MenuEntry[];
}

// ============================================================
// Layout
// ============================================================

export interface LayoutConfig {
  /** เริ่มต้นหุบ sidebar หรือไม่ */
  sidebarCollapsed: boolean;
  /** แสดงปุ่ม toggle sidebar */
  sidebarToggleable: boolean;
  /** แสดง breadcrumbs */
  showBreadcrumbs: boolean;
  /** แสดง footer */
  showFooter: boolean;
  /** ข้อความ footer */
  footerText?: string;
}

// ============================================================
// Auth
// ============================================================

export interface SocialLoginItem {
  name: string;
  /** path รูป icon เช่น "/images/google.svg" */
  icon: string;
  /** URL สำหรับ social login, null = ซ่อนปุ่ม */
  url: string | null;
}

export interface AuthConfig {
  /** URL หน้า register, null = ซ่อนลิงก์ "Sign up" */
  registerUrl: string | null;
  /** URL หน้า forgot password, null = ซ่อนลิงก์ */
  forgotPasswordUrl: string | null;
  /** แสดง checkbox "Remember me" */
  rememberMe: boolean;
  /** ปุ่ม social login */
  socialLogin: SocialLoginItem[];
}

// ============================================================
// User Menu (dropdown ซ้ายล่าง)
// ============================================================

export interface UserMenuItem {
  text: string;
  url: string;
  icon?: string;
}

export interface UserMenuDivider {
  divider: true;
}

export type UserMenuEntry = UserMenuItem | UserMenuDivider;

/** กลุ่มเมนูใน dropdown — แต่ละ group คั่นด้วย separator */
export type UserMenuGroup = UserMenuEntry[];

// ============================================================
// Root Config
// ============================================================

export interface AppConfig {
  /** ชื่อแอป */
  name: string;
  /** คำอธิบายแอป */
  description: string;
  appSwitcher: AppSwitcherConfig;
  menu: MenuSection[];
  /** เมนู dropdown ของ user (ซ้ายล่าง sidebar) */
  userMenu: UserMenuGroup[];
  layout: LayoutConfig;
  auth: AuthConfig;
}

// ============================================================
// Icon Registry
// ============================================================

export type IconRegistry = Record<string, IconType>;

// ============================================================
// Type Guards
// ============================================================

export function isMenuHeader(entry: MenuEntry): entry is MenuHeader {
  return "header" in entry;
}

export function isMenuDivider(entry: MenuEntry): entry is MenuDivider {
  return "divider" in entry;
}

export function isMenuItemWithSub(entry: MenuEntry): entry is MenuItemWithSub {
  return "items" in entry && !("divider" in entry);
}

export function isMenuItemDirect(entry: MenuEntry): entry is MenuItemDirect {
  return (
    "url" in entry &&
    !("items" in entry) &&
    !("header" in entry) &&
    !("divider" in entry)
  );
}
