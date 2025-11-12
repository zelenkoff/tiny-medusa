# Medusa Admin UI Design Guide for Tenant Dashboard

## Overview

This guide provides comprehensive instructions for building a tenant admin dashboard that follows Medusa's design system and UI conventions. Use this as reference when implementing UI components.

---

## 🎨 Design Principles

### Core Philosophy

- **Simplicity**: Keep components simple and composable
- **Consistency**: Match Medusa Admin's design conventions
- **Accessibility**: Use semantic HTML and proper ARIA labels
- **Responsiveness**: Support mobile and desktop layouts

### Visual Style

- Clean, minimal interface
- Consistent spacing and typography
- Subtle shadows and borders
- Smooth transitions and interactions

---

## 📦 Package Structure

### Required Packages

```json
{
  "@medusajs/ui": "^3.x.x",
  "@medusajs/icons": "^1.x.x",
  "@medusajs/admin-sdk": "^2.x.x"
}
```

### Import Pattern

```typescript
// UI Components
import {
  Container,
  Heading,
  Text,
  Button,
  Input,
  Label,
  Table,
  Badge,
} from "@medusajs/ui";

// Icons
import { Plus, Pencil, Trash, Building } from "@medusajs/icons";

// Admin SDK
import { defineRouteConfig } from "@medusajs/admin-sdk";
```

---

## 🏗️ Layout System

### 1. Single Column Layout

Use for most pages (list views, forms, etc.)

**File:** `src/admin/layouts/single-column.tsx`

```typescript
export type SingleColumnLayoutProps = {
  children: React.ReactNode;
};

export const SingleColumnLayout = ({ children }: SingleColumnLayoutProps) => {
  return <div className="flex flex-col gap-y-3">{children}</div>;
};
```

**Usage:**

```typescript
<SingleColumnLayout>
  <Container>{/* Your content */}</Container>
</SingleColumnLayout>
```

---

### 2. Two Column Layout

Use for detail pages with sidebar (product details, order details, etc.)

**File:** `src/admin/layouts/two-column.tsx`

```typescript
export type TwoColumnLayoutProps = {
  firstCol: React.ReactNode;
  secondCol: React.ReactNode;
};

export const TwoColumnLayout = ({
  firstCol,
  secondCol,
}: TwoColumnLayoutProps) => {
  return (
    <div className="flex flex-col gap-x-4 gap-y-3 xl:flex-row xl:items-start">
      <div className="flex w-full flex-col gap-y-3">{firstCol}</div>
      <div className="flex w-full max-w-[100%] flex-col gap-y-3 xl:mt-0 xl:max-w-[440px]">
        {secondCol}
      </div>
    </div>
  );
};
```

**Usage:**

```typescript
<TwoColumnLayout
  firstCol={<Container>{/* Main content */}</Container>}
  secondCol={<Container>{/* Sidebar content */}</Container>}
/>
```

---

## 🧩 Core Components

### 1. Container

Wraps all content sections with consistent styling.

**File:** `src/admin/components/container.tsx`

```typescript
import { Container as UiContainer, clx } from "@medusajs/ui";

type ContainerProps = React.ComponentProps<typeof UiContainer>;

export const Container = (props: ContainerProps) => {
  return (
    <UiContainer {...props} className={clx("divide-y p-0", props.className)} />
  );
};
```

**Usage:**

```typescript
<Container>
  <Header title="My Page" />
  {/* Content sections, each automatically divided */}
</Container>
```

**Key Features:**

- Automatic dividers between sections
- Zero padding (sections add their own)
- Consistent borders and shadows

---

### 2. Header

Page/section headers with title, subtitle, and actions.

**File:** `src/admin/components/header.tsx`

```typescript
import { Heading, Button, Text } from "@medusajs/ui";
import React from "react";

export type HeaderProps = {
  title: string;
  subtitle?: string;
  actions?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "secondary";
    icon?: React.ReactNode;
  }[];
};

export const Header = ({ title, subtitle, actions = [] }: HeaderProps) => {
  return (
    <div className="flex items-center justify-between px-6 py-4">
      <div>
        <Heading level="h2">{title}</Heading>
        {subtitle && (
          <Text className="text-ui-fg-subtle mt-1" size="small">
            {subtitle}
          </Text>
        )}
      </div>
      {actions.length > 0 && (
        <div className="flex items-center gap-2">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || "primary"}
              size="small"
              onClick={action.onClick}
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
```

**Usage:**

```typescript
<Header
  title="Products"
  subtitle="Manage your product catalog"
  actions={[
    {
      label: "Create Product",
      icon: <Plus />,
      onClick: () => navigate("/products/new"),
    },
  ]}
/>
```

---

### 3. Section Row

Display label-value pairs in a consistent grid.

**File:** `src/admin/components/section-row.tsx`

```typescript
import { Text, clx } from "@medusajs/ui";

export type SectionRowProps = {
  title: string;
  value?: React.ReactNode | string | null;
};

export const SectionRow = ({ title, value }: SectionRowProps) => {
  const isValueString = typeof value === "string" || !value;

  return (
    <div className="grid grid-cols-2 items-center px-6 py-4 text-ui-fg-subtle">
      <Text size="small" weight="plus" leading="compact">
        {title}
      </Text>
      {isValueString ? (
        <Text size="small" leading="compact">
          {value ?? "-"}
        </Text>
      ) : (
        <div className="flex flex-wrap gap-1">{value}</div>
      )}
    </div>
  );
};
```

**Usage:**

```typescript
<Container>
  <Header title="Product Details" />
  <SectionRow title="Title" value={product.title} />
  <SectionRow title="Handle" value={product.handle} />
  <SectionRow title="Status" value={<Badge color="green">Published</Badge>} />
</Container>
```

---

## 📊 Data Display Components

### 1. DataTable (Recommended for Lists)

Advanced table with sorting, filtering, pagination.

**File:** `src/admin/routes/tenant-admin/products/page.tsx`

```typescript
import {
  DataTable,
  useDataTable,
  createDataTableColumnHelper,
  Badge,
  Heading,
} from "@medusajs/ui";
import { Container } from "../../../components/container";
import { SingleColumnLayout } from "../../../layouts/single-column";

const columnHelper = createDataTableColumnHelper<Product>();

const columns = [
  columnHelper.accessor("title", {
    header: "Title",
    enableSorting: true,
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue();
      return (
        <Badge color={status === "published" ? "green" : "orange"}>
          {status}
        </Badge>
      );
    },
  }),
  columnHelper.accessor("created_at", {
    header: "Created",
    cell: ({ getValue }) => {
      return new Date(getValue()).toLocaleDateString();
    },
  }),
];

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch products
    fetchProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const table = useDataTable({
    columns,
    data: products,
    getRowId: (product) => product.id,
    rowCount: products.length,
    isLoading: loading,
    onRowClick: (event, row) => {
      navigate(`/app/tenant-admin/products/${row.id}`);
    },
  });

  return (
    <SingleColumnLayout>
      <Container>
        <DataTable instance={table}>
          <DataTable.Toolbar className="flex items-center justify-between px-6 py-4">
            <Heading level="h2">Products</Heading>
            <div className="flex gap-2">
              <DataTable.Search placeholder="Search products..." />
              <Button
                onClick={() => navigate("/app/tenant-admin/products/new")}
              >
                <Plus /> Create
              </Button>
            </div>
          </DataTable.Toolbar>
          <DataTable.Table />
          <DataTable.Pagination />
        </DataTable>
      </Container>
    </SingleColumnLayout>
  );
};
```

**Key DataTable Features:**

- `enableSorting: true` on column - Enables sorting
- `cell` property - Custom cell rendering
- `onRowClick` - Handle row clicks
- `<DataTable.Search>` - Built-in search
- `<DataTable.Pagination>` - Built-in pagination

---

### 2. Simple Table (For Basic Lists)

Use when you don't need sorting/filtering.

```typescript
import { Table } from "@medusajs/ui";

<Table>
  <Table.Header>
    <Table.Row>
      <Table.HeaderCell>Name</Table.HeaderCell>
      <Table.HeaderCell>Email</Table.HeaderCell>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {customers.map((customer) => (
      <Table.Row key={customer.id}>
        <Table.Cell>{customer.name}</Table.Cell>
        <Table.Cell>{customer.email}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>;
```

---

## 📝 Form Components

### Complete Form Example

**File:** `src/admin/routes/tenant-admin/products/new/page.tsx`

```typescript
import {
  Container,
  Heading,
  Button,
  Input,
  Label,
  Textarea,
  Select,
  Text,
} from "@medusajs/ui";
import { SingleColumnLayout } from "../../../../layouts/single-column";
import { Header } from "../../../../components/header";

const CreateProduct = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    handle: "",
    status: "draft",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createProduct(formData);
      navigate("/app/tenant-admin/products");
    } catch (error) {
      alert("Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SingleColumnLayout>
      <Container>
        <Header
          title="Create Product"
          subtitle="Add a new product to your catalog"
        />

        <form onSubmit={handleSubmit} className="p-6">
          <div className="max-w-2xl space-y-6">
            {/* Text Input */}
            <div>
              <Label htmlFor="title">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    title: e.target.value,
                  })
                }
                placeholder="Product title"
                required
              />
            </div>

            {/* Textarea */}
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                placeholder="Product description"
                rows={4}
              />
              <Text className="text-ui-fg-subtle mt-1" size="small">
                Optional product description
              </Text>
            </div>

            {/* Select */}
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    status: value,
                  })
                }
              >
                <Select.Trigger>
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="draft">Draft</Select.Item>
                  <Select.Item value="published">Published</Select.Item>
                </Select.Content>
              </Select>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t">
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Product"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/app/tenant-admin/products")}
              >
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </Container>
    </SingleColumnLayout>
  );
};
```

---

## 🎨 Color System

### Background Colors

```typescript
className = "bg-medusa-bg-base"; // Main background
className = "bg-medusa-bg-subtle"; // Subtle background
className = "bg-medusa-bg-component"; // Component background
```

### Text Colors

```typescript
className = "text-ui-fg-base"; // Primary text
className = "text-ui-fg-subtle"; // Secondary text
className = "text-ui-fg-muted"; // Muted text
className = "text-ui-fg-disabled"; // Disabled text
```

### Border Colors

```typescript
className = "border border-ui-border-base";
className = "border border-ui-border-strong";
```

### Status Colors (for Badge)

```typescript
<Badge color="green">Active</Badge>
<Badge color="red">Failed</Badge>
<Badge color="orange">Pending</Badge>
<Badge color="blue">Info</Badge>
<Badge color="purple">Special</Badge>
<Badge color="grey">Inactive</Badge>
```

---

## 📐 Spacing System

### Container Padding

```typescript
className = "p-6"; // Standard section padding
className = "px-6 py-4"; // Header padding
className = "p-0"; // No padding (for Container wrapper)
```

### Gaps

```typescript
className = "gap-2"; // Small gap (buttons, inline elements)
className = "gap-3"; // Medium gap (sections)
className = "gap-4"; // Large gap (major sections)
className = "gap-6"; // Extra large gap
```

### Spacing

```typescript
className = "space-y-3"; // Vertical spacing (small)
className = "space-y-4"; // Vertical spacing (medium)
className = "space-y-6"; // Vertical spacing (large)
```

---

## 🎯 Common Patterns

### 1. Dashboard Stats Cards

```typescript
<div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
  <div className="border rounded-lg p-6 bg-white shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <Text className="text-gray-500 text-sm font-medium">Products</Text>
        <Heading level="h2" className="mt-2">
          {stats.products}
        </Heading>
      </div>
      <div className="bg-blue-100 p-3 rounded-lg">
        <ShoppingBag className="text-blue-600" size={24} />
      </div>
    </div>
  </div>
</div>
```

### 2. Empty States

```typescript
<div className="text-center py-12 border rounded-lg bg-gray-50">
  <Text className="text-gray-500 mb-4">
    No products found. Create your first product!
  </Text>
  <Button onClick={handleCreate}>
    <Plus /> Create Product
  </Button>
</div>
```

### 3. Loading States

```typescript
if (loading) {
  return (
    <Container className="p-6">
      <Text>Loading...</Text>
    </Container>
  );
}
```

### 4. Error Messages

```typescript
{
  error && (
    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
      {error}
    </div>
  );
}
```

### 5. Success Messages

```typescript
{
  success && (
    <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4">
      {success}
    </div>
  );
}
```

---

## 🔤 Typography

### Headings

```typescript
<Heading level="h1">Main Page Title</Heading>  // Use sparingly
<Heading level="h2">Section Title</Heading>    // Most common
<Heading level="h3">Subsection</Heading>       // For subsections
```

### Text Sizes

```typescript
<Text size="xlarge">Extra Large Text</Text>
<Text size="large">Large Text</Text>
<Text size="base">Base Text (default)</Text>
<Text size="small">Small Text</Text>
<Text size="xsmall">Extra Small Text</Text>
```

### Text Weight

```typescript
<Text weight="plus">Semi-bold</Text>
<Text weight="regular">Regular (default)</Text>
```

---

## 🔘 Button Patterns

### Button Variants

```typescript
<Button variant="primary">Primary Action</Button>
<Button variant="secondary">Secondary Action</Button>
<Button variant="transparent">Transparent Button</Button>
<Button variant="danger">Delete Action</Button>
```

### Button Sizes

```typescript
<Button size="small">Small</Button>
<Button size="base">Base (default)</Button>
<Button size="large">Large</Button>
```

### Button with Icon

```typescript
<Button>
  <Plus /> Create Product
</Button>
```

### Icon-only Button

```typescript
<Button variant="secondary" size="small">
  <Pencil size={16} />
</Button>
```

---

## 📱 Responsive Design

### Breakpoint Classes

```typescript
// Mobile first approach
className = "flex flex-col md:flex-row"; // Stack on mobile, row on tablet+
className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
className = "max-w-md lg:max-w-2xl"; // Responsive max-width
```

### Common Responsive Patterns

```typescript
// Hide on mobile
className = "hidden md:block";

// Show only on mobile
className = "block md:hidden";

// Responsive padding
className = "p-4 md:p-6";

// Responsive text
className = "text-sm md:text-base";
```

---

## ✅ Best Practices Checklist

### Component Structure

- [ ] Use `SingleColumnLayout` for list and form pages
- [ ] Use `TwoColumnLayout` for detail pages
- [ ] Wrap content in `Container` component
- [ ] Start each section with `Header` component
- [ ] Use `SectionRow` for label-value pairs

### Styling

- [ ] Use Tailwind utility classes
- [ ] Use Medusa color system (`text-ui-fg-*`, `bg-medusa-bg-*`)
- [ ] Follow spacing patterns (`p-6` for sections, `px-6 py-4` for headers)
- [ ] Add hover states for interactive elements
- [ ] Use transitions for smooth interactions

### Accessibility

- [ ] Use semantic HTML (`<form>`, `<button>`, `<label>`)
- [ ] Include proper labels with `htmlFor` attribute
- [ ] Mark required fields with asterisk
- [ ] Provide helpful error messages
- [ ] Ensure keyboard navigation works

### Forms

- [ ] Wrap in `<form>` with `onSubmit` handler
- [ ] Use `Label` with `htmlFor` for all inputs
- [ ] Add placeholder text for guidance
- [ ] Show loading state during submission
- [ ] Display error messages clearly
- [ ] Provide cancel button to go back

### Tables

- [ ] Use `DataTable` for lists with 10+ items
- [ ] Use simple `Table` for smaller lists
- [ ] Enable sorting on relevant columns
- [ ] Add search functionality
- [ ] Include pagination for large datasets
- [ ] Make rows clickable for details

### Navigation

- [ ] Use `useNavigate()` from react-router-dom
- [ ] Navigate to detail pages on row click
- [ ] Provide back button or breadcrumbs
- [ ] Show current page in sidebar (via route config)

---

## 🚀 Page Templates

### 1. List Page Template

```typescript
import { defineRouteConfig } from "@medusajs/admin-sdk";
import {
  DataTable,
  useDataTable,
  createDataTableColumnHelper,
} from "@medusajs/ui";
import { Plus } from "@medusajs/icons";
import { SingleColumnLayout } from "../../../layouts/single-column";
import { Container } from "../../../components/container";

const columns = [
  /* Define columns */
];

const ListPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const table = useDataTable({
    columns,
    data,
    getRowId: (item) => item.id,
    rowCount: data.length,
    isLoading: loading,
    onRowClick: (event, row) => navigate(`/path/${row.id}`),
  });

  return (
    <SingleColumnLayout>
      <Container>
        <DataTable instance={table}>
          <DataTable.Toolbar>
            <Heading>Items</Heading>
            <Button onClick={() => navigate("/path/new")}>
              <Plus /> Create
            </Button>
          </DataTable.Toolbar>
          <DataTable.Table />
          <DataTable.Pagination />
        </DataTable>
      </Container>
    </SingleColumnLayout>
  );
};

export const config = defineRouteConfig({
  label: "Items",
  icon: IconComponent,
});

export default ListPage;
```

### 2. Form Page Template

```typescript
const FormPage = () => {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveData(formData);
      navigate("/path/list");
    } catch (error) {
      alert("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SingleColumnLayout>
      <Container>
        <Header title="Create Item" />
        <form onSubmit={handleSubmit} className="p-6">
          <div className="max-w-2xl space-y-6">
            {/* Form fields */}
            <div className="flex gap-3 pt-4 border-t">
              <Button type="submit" disabled={loading}>
                Save
              </Button>
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </Container>
    </SingleColumnLayout>
  );
};
```

### 3. Detail Page Template

```typescript
const DetailPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail(id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <Container className="p-6">
        <Text>Loading...</Text>
      </Container>
    );
  if (!data)
    return (
      <Container className="p-6">
        <Text>Not found</Text>
      </Container>
    );

  return (
    <TwoColumnLayout
      firstCol={
        <Container>
          <Header title={data.title} />
          <SectionRow title="Field 1" value={data.field1} />
          <SectionRow title="Field 2" value={data.field2} />
        </Container>
      }
      secondCol={
        <Container>
          <Header title="Actions" />
          {/* Side panel content */}
        </Container>
      }
    />
  );
};
```

---

## 🎓 Key Takeaways

1. **Always use layouts** - `SingleColumnLayout` or `TwoColumnLayout`
2. **Container wraps everything** - It provides borders and shadows
3. **Header comes first** - Every section starts with a header
4. **Consistent padding** - `p-6` for sections, `px-6 py-4` for headers
5. **Use DataTable** - For any list with 10+ items
6. **Follow color system** - Use `text-ui-fg-*` and `bg-medusa-bg-*`
7. **Responsive by default** - Use `md:` and `lg:` breakpoints
8. **Keep it simple** - Don't over-style, follow the patterns

---

## 📚 Additional Resources

- [Medusa UI Documentation](https://docs.medusajs.com/ui)
- [Medusa Admin Components](https://docs.medusajs.com/resources/admin-components)
- [Medusa Icons](https://docs.medusajs.com/ui/icons/overview)
- [Medusa Colors](https://docs.medusajs.com/ui/colors/overview)
- [Figma Design System](https://www.figma.com/community/file/1278648465968635936/medusa-ui)

---

**END OF GUIDE**
