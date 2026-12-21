import type { AppConfig, IconRegistry } from "@/types/config";
import {
  DashboardCircleIcon,
  UserMultipleIcon,
  Settings05Icon,
  SparklesIcon,
  CheckmarkBadgeIcon,
  CreditCardIcon,
  NotificationIcon,
  SecurityLockIcon,
  UserGroupIcon,
  TextFontIcon,
  UserStar01Icon,
  BankIcon,
  Book02Icon,
  Briefcase01Icon,
  IdentityCardIcon,
  Calendar01Icon,
  Coffee01Icon,
  File01Icon,
  Building06Icon,
  FileValidationIcon,
  Location01Icon,
  UserGroup03Icon,
  Calendar03Icon,
  FolderManagementIcon,
  MoneyReceiveSquareIcon,
  MoneySendSquareIcon,
  Invoice01Icon,
  AnalyticsUpIcon,
} from "@hugeicons/core-free-icons";

// ============================================================
// Icon Registry
// ------------------------------------------------------------
// Map ชื่อ icon (string) → Hugeicons component
// เพิ่ม icon ใหม่ที่นี่ แล้วใช้ชื่อ key ใน menu config ได้เลย
//
// ตัวอย่าง:
//   chart: PieChartIcon,
//   calendar: Calendar01Icon,
// ============================================================

export const iconRegistry: IconRegistry = {
  dashboard: DashboardCircleIcon,
  users: UserMultipleIcon,
  settings: Settings05Icon,
  sparkles: SparklesIcon,
  account: CheckmarkBadgeIcon,
  billing: CreditCardIcon,
  notifications: NotificationIcon,
  permissions: SecurityLockIcon,
  roles: UserGroupIcon,
  prefix: TextFontIcon,
  gender: UserStar01Icon,
  bank: BankIcon,
  education_level: Book02Icon,
  position: Briefcase01Icon,
  employee: IdentityCardIcon,
  public_holiday: Calendar01Icon,
  leave_type: Coffee01Icon,
  leave_day: File01Icon,
  customer: Building06Icon,
  contract: FileValidationIcon,
  work_assignment: Location01Icon,
  group_employee: UserGroup03Icon,
  time_attendance: Calendar03Icon,
  income_expense_category: FolderManagementIcon,
  income: MoneyReceiveSquareIcon,
  expense: MoneySendSquareIcon,
  schedule: Calendar01Icon,
  pay_slip: Invoice01Icon,
  report: AnalyticsUpIcon,
};

// ============================================================
// App Config
// ------------------------------------------------------------
// Config กลางของทั้งแอป — แก้ไขที่นี่ที่เดียว
// ไม่ต้องแตะ component เลย
// ============================================================

const appConfig: AppConfig = {
  // ===== App Info =====
  name: "Maid Management System",
  description: "Maid Management System",

  // ===== App Switcher (Sidebar Header) =====
  // ควบคุม header ที่อยู่บนสุดของ sidebar
  //
  // enabled: false → ซ่อน header ทั้งหมด
  // mode: "single" → แสดงชื่อ app อย่างเดียว ไม่มี dropdown
  // mode: "multiple" → dropdown เลือก app (SSO-style)
  //
  // ── ตัวอย่าง mode: "multiple" (SSO) ──────────────────────
  // appSwitcher: {
  //   enabled: true,
  //   mode: "multiple",
  //   current: {
  //     id: "maid",
  //     name: "Example Maid",
  //     description: "Maid Management",
  //     url: "http://maid.example.com",
  //     icon: "dashboard",
  //   },
  //   apps: [
  //     {
  //       id: "maid",
  //       name: "Example Maid",
  //       description: "Maid Management",
  //       url: "http://maid.example.com",
  //       icon: "dashboard",
  //     },
  //     {
  //       id: "hr",
  //       name: "Example HR",
  //       description: "Human Resource Management",
  //       url: "http://hr.example.com",
  //       icon: "users",
  //     },
  //     {
  //       id: "it",
  //       name: "Example IT",
  //       description: "IT Management System",
  //       url: "http://it.example.com",
  //       icon: "settings",
  //     },
  //   ],
  // },
  // ──────────────────────────────────────────────────────────
  appSwitcher: {
    enabled: true,
    mode: "single",
    current: {
      id: "maid",
      name: "Example Maid",
      description: "Maid Management System",
      url: "/dashboard",
      icon: "dashboard",
    },
  },

  // ===== Sidebar Menu =====
  // แต่ละ section มี label + items
  //
  // Item types:
  //   { text, url, icon?, active?, permissions? }          → เมนูตรง (ไม่มี submenu)
  //   { text, icon?, active?, permissions?, items: [...] } → เมนูมี submenu (ไม่ต้องใส่ url)
  //   { header: "..." }                                    → หัวข้อกลุ่ม
  //   { divider: true }                                    → เส้นคั่น
  //
  // permissions: ถ้าไม่ใส่ → แสดงทุกคน
  //              ถ้าใส่ → user ต้องมีอย่างน้อย 1 permission (จาก Spatie)
  menu: [
    // ── ตัวอย่างเมนูเพิ่มเติม ──────────────────────────────
    // {
    //   label: "Management",
    //   items: [
    //     {
    //       text: "Employees",
    //       icon: "users",
    //       active: ["/employees", "/employees/*"],
    //       permissions: ["view-employees"],
    //       items: [
    //         { text: "All Employees", url: "/employees" },
    //         { text: "Add Employee", url: "/employees/create",
    //           permissions: ["create-employees"] },
    //       ],
    //     },
    //   ],
    // },
    // {
    //   label: "System",
    //   items: [
    //     { header: "Configuration" },
    //     {
    //       text: "Settings",
    //       url: "/settings",
    //       icon: "settings",
    //       permissions: ["manage-settings"],
    //     },
    //     { divider: true },
    //     {
    //       text: "Logs",
    //       url: "/logs",
    //       icon: "settings",
    //     },
    //   ],
    // },
    // ────────────────────────────────────────────────────────
    {
      label: "เมนูหลัก",
      items: [
        {
          text: "แดชบอร์ด",
          url: "/dashboard",
          icon: "dashboard",
          active: ["/dashboard"],
        },
        {
          text: "สรุปรายรับ-รายจ่าย",
          url: "/financial-reports",
          icon: "report",
          active: ["/financial-reports", "/financial-reports/*"],
          permissions: ["incomes.view"],
        },
      ],
    },
    {
      label: "ข้อมูลงาน",
      items: [
        {
          text: "กลุ่มพนักงาน",
          url: "/group-employees",
          icon: "group_employee",
          active: ["/group-employees", "/group-employees/*"],
          permissions: ["group_employees.view"],
        },
        {
          text: "เข้างาน",
          url: "/time-attendances",
          icon: "time_attendance",
          active: ["/time-attendances", "/time-attendances/*"],
          permissions: ["time_attendances.view"],
        },
      ],
    },
    {
      label: "ข้อมูลแจ้งลางาน-วันหยุด",
      items: [
        {
          text: "แจ้งลา",
          url: "/leave-days",
          icon: "leave_day",
          active: ["/leave-days", "/leave-days/*"],
          permissions: ["leave_days.view"],
        },
        {
          text: "วันหยุดนักขัตฤกษ์",
          url: "/public-holidays",
          icon: "public_holiday",
          active: ["/public-holidays", "/public-holidays/*"],
          permissions: ["public_holidays.view"],
        },
        {
          text: "ประเภทการลา",
          url: "/leave-types",
          icon: "leave_type",
          active: ["/leave-types", "/leave-types/*"],
          permissions: ["leave_types.view"],
        },
      ],
    },
    {
      label: "ลูกค้า",
      items: [
        {
          text: "ลูกค้า",
          url: "/customers",
          icon: "customer",
          active: ["/customers", "/customers/*"],
          permissions: ["customers.view"],
        },
        {
          text: "สัญญาจ้าง",
          url: "/customer-contracts",
          icon: "contract",
          active: ["/customer-contracts", "/customer-contracts/*"],
          permissions: ["customer_contracts.view"],
        },
      ],
    },
    {
      label: "ข้อมูลรายรับ-รายจ่าย",
      items: [
        {
          text: "หมวดหมู่รายรับ-รายจ่าย",
          url: "/income-expense-categories",
          icon: "income_expense_category",
          active: [
            "/income-expense-categories",
            "/income-expense-categories/*",
          ],
          permissions: ["income_expense_categories.view"],
        },
        {
          text: "รายรับ",
          url: "/incomes",
          icon: "income",
          active: ["/incomes", "/incomes/*"],
          permissions: ["incomes.view"],
        },
        {
          text: "รายจ่าย",
          url: "/expenses",
          icon: "expense",
          active: ["/expenses", "/expenses/*"],
          permissions: ["expenses.view"],
        },
      ],
    },
    {
      label: "เงินเดือน",
      items: [
        {
          text: "สลิปเงินเดือน",
          url: "/pay-slips",
          icon: "pay_slip",
          active: ["/pay-slips", "/pay-slips/*"],
          permissions: ["pay_slips.view"],
        },
      ],
    },
    {
      label: "พนักงาน",
      items: [
        {
          text: "พนักงาน",
          url: "/employees",
          icon: "employee",
          active: ["/employees", "/employees/*"],
          permissions: ["employees.view"],
        },
        {
          text: "ตารางการทำงาน",
          url: "/schedules",
          icon: "schedule",
          active: ["/schedules", "/schedules/*"],
          permissions: [], // Add permissions if needed
        },
        {
          text: "จัดการกะ",
          url: "/shifts",
          icon: "settings",
          active: ["/shifts", "/shifts/*"],
          permissions: [], // Add permissions if needed
        },
        {
          text: "คำนำหน้าชื่อ",
          url: "/prefixes",
          icon: "prefix",
          active: ["/prefixes", "/prefixes/*"],
          permissions: ["prefixes.view"],
        },
        {
          text: "เพศ",
          url: "/genders",
          icon: "gender",
          active: ["/genders", "/genders/*"],
          permissions: ["genders.view"],
        },
        {
          text: "ธนาคาร",
          url: "/banks",
          icon: "bank",
          active: ["/banks", "/banks/*"],
          permissions: ["banks.view"],
        },
        {
          text: "ระดับการศึกษา",
          url: "/education-levels",
          icon: "education_level",
          active: ["/education-levels", "/education-levels/*"],
          permissions: ["education_levels.view"],
        },
        {
          text: "ตำแหน่ง",
          url: "/positions",
          icon: "position",
          active: ["/positions", "/positions/*"],
          permissions: ["positions.view"],
        },
      ],
    },
    {
      label: "ตั้งค่าระบบ",
      items: [
        {
          text: "ผู้ใช้งาน",
          url: "/users",
          icon: "users",
          active: ["/users", "/users/*"],
          permissions: ["users.view"],
        },
        {
          text: "บทบาท",
          url: "/roles",
          icon: "roles",
          active: ["/roles", "/roles/*"],
          permissions: ["roles.view"],
        },
        {
          text: "สิทธิ์",
          url: "/permissions",
          icon: "permissions",
          active: ["/permissions", "/permissions/*"],
          permissions: ["permissions.view"],
        },
        {
          text: "ตั้งค่าเว็บไซต์",
          url: "/settings",
          icon: "settings",
          active: ["/settings"],
        },
      ],
    },
  ],

  // ===== User Menu (dropdown ซ้ายล่าง) =====
  // แต่ละ array = 1 group (คั่นด้วย separator)
  // แต่ละ item ใส่ text, url, icon (ชื่อจาก iconRegistry)
  // { divider: true } = เส้นคั่นภายใน group
  //
  // ⚠️ ปุ่ม "Log out" จะแสดงอัตโนมัติเสมอ (ไม่ต้องใส่ใน config)
  userMenu: [
    // ── Group 1 ──
    // [
    //   { text: "Upgrade to Pro", url: "/upgrade", icon: "sparkles" },
    // ],
    // ── Group 2 ──
    [
      { text: "โปรไฟล์", url: "/profile", icon: "account" },
      { text: "นัดหมาย", url: "/schedule-notifications", icon: "schedule" },
    ],
  ],

  // ===== Layout =====
  layout: {
    sidebarCollapsed: false, // เริ่มต้นหุบ sidebar
    sidebarToggleable: true, // แสดงปุ่ม toggle
    showBreadcrumbs: true,
    showFooter: false,
    footerText: "© 2026 Maid",
  },

  // ===== Auth Pages =====
  // ควบคุม UI ของหน้า login
  //
  // registerUrl: null → ซ่อนลิงก์ "Sign up"
  // forgotPasswordUrl: null → ซ่อนลิงก์ "Forgot password?"
  // rememberMe: false → ซ่อน checkbox
  //
  // socialLogin: เพิ่ม object ใน array → แสดงปุ่ม social login
  //   url: null → ซ่อนปุ่มนั้น (เตรียมไว้ก่อนแต่ยังไม่เปิด)
  auth: {
    registerUrl: null,
    forgotPasswordUrl: "/forgot-password",
    rememberMe: true,
    socialLogin: [
      // { name: "Google", icon: "/images/google.svg", url: null },
      // { name: "Github", icon: "/images/github.svg", url: null },
    ],
  },
};

export default appConfig;
