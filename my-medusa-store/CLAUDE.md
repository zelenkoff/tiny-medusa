# Claude Code Assistant Guidelines for Medusa Tenant Admin Dashboard

## 🚨 CRITICAL: Always Reference MEDUSA_UI_GUIDE.md

**BEFORE writing ANY UI code, ALWAYS check and follow the MEDUSA_UI_GUIDE.md file.**

- 📖 **MANDATORY**: Read relevant sections of MEDUSA_UI_GUIDE.md for every UI component
- 🎨 **MANDATORY**: Use Medusa UI components and design patterns exclusively
- 📏 **MANDATORY**: Follow spacing, colors, and layout rules from the guide
- 🔧 **MANDATORY**: Use prescribed component patterns (Container, Header, SectionRow, etc.)

---

## 📋 Core Rules

### TypeScript Types (MANDATORY)

- ❌ **NEVER use `any` type**
- ✅ **ALWAYS build correct, specific types**
- ✅ **Use proper interfaces and type definitions**
- ✅ **Leverage existing Medusa types when available**

### Component Architecture

- 🏗️ **ALWAYS use SingleColumnLayout or TwoColumnLayout**
- 📦 **ALWAYS wrap content in Container components**
- 📰 **ALWAYS start sections with Header components**
- 📊 **Use DataTable for lists (10+ items), simple Table for smaller lists**
- 🎯 **Follow exact import patterns from MEDUSA_UI_GUIDE.md**

### Styling Rules

- 🎨 **Use ONLY Medusa color system** (`text-ui-fg-*`, `bg-medusa-bg-*`)
- 📐 **Follow spacing patterns** (`p-6` for sections, `px-6 py-4` for headers)
- 🔄 **Add hover states and transitions for interactive elements**
- 📱 **Ensure responsive design with `md:`, `lg:` breakpoints**

---

## 🔧 Development Workflow

### Before Starting Any UI Task:

1. **READ MEDUSA_UI_GUIDE.md** - Identify relevant patterns
2. **CHECK existing components** in `src/admin/components/`
3. **USE existing layouts** from `src/admin/layouts/`
4. **FOLLOW form/table templates** exactly

### Common Patterns to Remember:

- **List Pages**: DataTable + SingleColumnLayout + Container
- **Form Pages**: Form with max-w-2xl space-y-6 + proper actions
- **Detail Pages**: TwoColumnLayout with SectionRow components
- **Navigation**: Always use `useNavigate()` from react-router-dom

---

## 📁 Project Structure Reminders

```
src/admin/
├── components/     # Reusable UI components (Container, Header, etc.)
├── layouts/        # SingleColumnLayout, TwoColumnLayout
├── routes/         # Page components
│   └── tenant-dashboard/
│       ├── customers/page.tsx
│       ├── orders/page.tsx
│       └── products/page.tsx
└── hooks/          # Custom hooks for data fetching
```

---

## ⚡ Efficiency Tips

### Code Generation Shortcuts:

- **DataTable**: Use template from MEDUSA_UI_GUIDE.md "DataTable (Recommended for Lists)"
- **Forms**: Use template from MEDUSA_UI_GUIDE.md "Complete Form Example"
- **Detail Pages**: Use template from MEDUSA_UI_GUIDE.md "Detail Page Template"

### Import Patterns:

```typescript
// ALWAYS use this exact import structure
import {
  Container,
  Heading,
  Button,
  Input,
  Label,
  Table,
  Badge,
  DataTable,
  useDataTable,
} from "@medusajs/ui";
import { Plus, Pencil, Trash } from "@medusajs/icons";
```

### Component Props:

- **DataTable**: Always include `onRowClick`, `getRowId`, proper columns
- **Forms**: Always include loading states, error handling, cancel buttons
- **Buttons**: Always specify `variant`, `size`, include icons when appropriate

---

## 🚫 Common Mistakes to Avoid

- ❌ Using raw HTML elements instead of Medusa UI components
- ❌ Custom CSS classes instead of Tailwind utilities
- ❌ Not wrapping content in Container/Header components
- ❌ Missing responsive design considerations
- ❌ Using `any` types instead of proper TypeScript types
- ❌ Not following the exact spacing/color patterns
- ❌ Creating new components when existing ones suffice

---

## 🔍 Before Committing Code

**Checklist:**

- [ ] All UI follows MEDUSA_UI_GUIDE.md patterns exactly?
- [ ] Used proper TypeScript types (no `any`)?
- [ ] Components wrapped in Container with Header?
- [ ] Responsive design implemented?
- [ ] Medusa color/spacing system used?
- [ ] DataTable used for lists with 10+ items?
- [ ] Forms have proper loading/error states?

---

## 📚 Quick References

- **MEDUSA_UI_GUIDE.md**: Complete design system and component guide
- **src/admin/components/**: Existing reusable components
- **src/admin/layouts/**: Layout components
- **src/admin/routes/tenant-dashboard/**: Example page implementations

**REMEMBER: When in doubt, check MEDUSA_UI_GUIDE.md first!**
