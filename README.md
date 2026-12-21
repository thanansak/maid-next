# Maid — Frontend (Next.js)

ระบบจัดการแม่บ้าน — ฝั่ง Frontend UI

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, React 19) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Library | shadcn/ui (Radix UI + CVA) |
| Icons | Hugeicons (Free) |
| Table | TanStack React Table |
| Drag & Drop | dnd-kit |
| HTTP Client | Axios |
| Auth | Laravel Sanctum (cookie-based SPA) |
| Font | Kanit (Google Fonts — Thai + Latin) |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) เพื่อเข้าใช้งาน

> Backend API ต้องรันที่ `http://localhost:8000` (ดู root `README.md` สำหรับ Docker setup)

## Project Structure

```
meeting-maid-next/
├── app/
│   ├── (app)/                  # Back office pages (sidebar + auth guard)
│   │   ├── dashboard/
│   │   ├── employees/          # CRUD + detail view + edit (tabbed)
│   │   ├── customers/          # CRUD + expanding rows (properties)
│   │   ├── customer-contracts/
│   │   ├── group-employees/    # Card grid + manage dialog
│   │   ├── time-attendances/   # Daily check-in (inline editing)
│   │   ├── leave-days/
│   │   ├── public-holidays/    # Table + calendar view
│   │   ├── incomes/            # CRUD + advanced search
│   │   ├── expenses/           # CRUD + advanced search
│   │   ├── income-expense-categories/
│   │   ├── schedule-notifications/ # Calendar + grouped list
│   │   ├── users/
│   │   ├── roles/              # CRUD + permission picker
│   │   ├── permissions/        # Batch create + CRUD
│   │   ├── settings/           # Website settings + media upload
│   │   ├── profile/
│   │   └── (master data)       # prefixes, genders, banks,
│   │                           # education-levels, positions,
│   │                           # leave-types
│   ├── (auth)/                 # Auth pages (login, forgot password)
│   └── layout.tsx              # Root layout (fonts, providers)
│
├── components/
│   ├── shared/                 # Reusable components
│   │   ├── data-table.tsx        # TanStack Table wrapper
│   │   ├── sortable-data-table.tsx # DnD reorder table
│   │   ├── content-card.tsx      # Card wrapper
│   │   ├── content-tabs.tsx      # Config-driven tabs
│   │   ├── form-dialog.tsx       # Modal form wrapper
│   │   ├── confirm-dialog.tsx    # Delete confirmation
│   │   ├── action-buttons.tsx    # Edit/Delete/View icon buttons
│   │   ├── combobox-select.tsx   # Searchable dropdown
│   │   ├── date-picker.tsx       # Calendar date picker
│   │   ├── avatar-upload.tsx     # FilePond avatar upload
│   │   ├── permission-picker.tsx # Permission checkbox groups
│   │   ├── logo-cell.tsx         # Logo thumbnail + fallback
│   │   ├── address-fields.tsx    # Thai address form (auto-fill)
│   │   ├── detail-field.tsx      # Label + value display
│   │   ├── document-file-list.tsx # Document attachment list (preview + download)
│   │   └── file-preview-modal.tsx # Image/PDF preview modal (mobile-aware)
│   ├── form/                   # Form primitives
│   │   ├── form-container.tsx    # Form submit + error handling
│   │   ├── form-input.tsx        # Label + Input + error
│   │   ├── form-select.tsx       # Label + Select + hidden input
│   │   └── submit-button.tsx     # Loading submit button
│   ├── sidebar/                # Sidebar components
│   ├── ui/                     # shadcn/ui primitives
│   └── (module)/               # Module-specific components
│       ├── employees/
│       ├── customers/
│       ├── incomes/
│       ├── schedule-notifications/ # calendar, form-dialog, item, list-panel, utils
│       └── ...
│
├── config/
│   └── app.ts                  # Centralized app config (menu, layout, auth)
│
├── contexts/
│   └── auth-context.tsx        # AuthProvider (user, permissions)
│
├── hooks/
│   ├── use-crud.ts             # Generic CRUD state management
│   ├── use-permission.ts       # Permission guard (can, canAny)
│   ├── use-thai-address.ts     # Thai zip code auto-fill
│   └── useAuth.ts              # Auth context consumer
│
├── lib/
│   ├── axios.ts                # Axios instance (withCredentials + XSRF)
│   ├── create-service.ts       # CRUD service factory
│   ├── create-media-service.ts # Media upload service factory
│   ├── format.ts               # formatThaiDate, formatCurrency, formatThaiAddress
│   └── parse-field-errors.ts   # Laravel 422 error parser
│
├── services/                   # API service layer (1 file per resource)
│   ├── auth.ts
│   ├── employee.ts
│   ├── customer.ts
│   ├── income.ts
│   ├── expense.ts
│   └── ... (29 service files)
│
├── types/                      # TypeScript interfaces
│   ├── shared.ts                 # ComboboxOption, SelectOption, PageContentProps
│   ├── config.ts                 # AppConfig, MenuItem, IconRegistry
│   ├── employee.ts
│   └── ... (per-module types)
│
└── middleware.ts               # Route protection
```

## Patterns & Conventions

### CRUD Service Factory

ทุก module ใช้ `createCrudService<TData, TFormData>(basePath)` สร้าง service layer:

```ts
export const prefixService = createCrudService<PrefixData, PrefixFormData>("/api/prefixes");
// → getAll, create, update, delete, sort, publish
```

### useCrud Hook

จัดการ CRUD state ทั้งหมดใน hook เดียว:

```ts
const { items, isLoading, dialogOpen, handleCreate, handleEdit, handleSubmit, ... } =
  useCrud<PrefixData, PrefixFormData>({ service: prefixService });
```

### Permission Guard

```ts
const { can } = usePermission();
if (can("employees.create")) { /* show button */ }
```

### Config-Driven Menu

Sidebar menu กำหนดใน `config/app.ts` — ไม่ต้องแตะ component เลย

