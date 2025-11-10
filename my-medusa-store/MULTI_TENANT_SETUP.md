# Multi-Tenant Medusa Setup

This document explains the multi-tenant architecture implemented in this Medusa application.

## Architecture Overview

The multi-tenant system implements:

1. **Custom Tenant Module** - Manages tenant data
2. **Custom Actor Type** - `tenant_admin` for tenant-specific admin users
3. **Module Links** - Connect Users and Stores to Tenants
4. **Filtered API Routes** - Tenant-isolated data access
5. **Authentication Middleware** - Role-based access control

## Core Components

### 1. Tenant Module (`src/modules/tenant/`)

- **Model**: `tenant.ts` - Defines tenant data structure
- **Service**: `service.ts` - Tenant CRUD operations
- **Module Definition**: `index.ts` - Module registration

#### Tenant Model Fields:
```typescript
{
  id: string (primary key)
  name: string
  status: string (default: "active")
  metadata: Record<string, any> | null
  created_at: DateTime (auto)
  updated_at: DateTime (auto)
}
```

### 2. Module Links (`src/links/`)

- **User ↔ Tenant**: `user-tenant.ts` - Links admin users to tenants
- **Store ↔ Tenant**: `store-tenant.ts` - Links stores to tenants

### 3. Authentication System

#### Custom Actor Type: `tenant_admin`
- Stored in auth metadata: `app_metadata.tenant_id`
- Used alongside default `user` (super admin) actor type

#### Registration Workflow (`src/workflows/create-tenant-admin.ts`)
1. Validates tenant exists
2. Creates tenant admin record
3. Sets auth metadata with `actorType: "tenant_admin"`
4. Links admin to specific tenant

### 4. API Routes

#### Tenant Admin Routes (`src/api/tenant-admin/`)
- **POST** `/tenant-admin` - Register new tenant admin
- **GET** `/tenant-admin/me` - Get current tenant admin info

#### Filtered Admin Routes (`src/api/admin/custom/`)
- **Products**: `/admin/custom/products` - Tenant-filtered product access
- **Tenants**: `/admin/custom/tenants` - Super admin only tenant management

### 5. Middleware Configuration (`src/api/middlewares.ts`)

```typescript
// Tenant admin registration (allows unregistered)
"/tenant-admin" POST -> authenticate("tenant_admin", ["session", "bearer"], { allowUnregistered: true })

// Tenant admin authenticated routes
"/tenant-admin/me*" -> authenticate("tenant_admin", ["session", "bearer"])

// Dual-access routes (super admin OR tenant admin)
"/admin/custom/*" -> authenticate(["user", "tenant_admin"], ["session", "bearer"])

// Super admin only routes
"/admin/*" -> authenticate("user", ["session", "bearer", "api-key"])
```

### 6. Tenant Context Utility (`src/utils/get-tenant-context.ts`)

Determines user context and tenant filtering:
```typescript
interface TenantContext {
  isSuperAdmin: boolean    // true for "user" actor type
  tenantId: string | null  // tenant ID for "tenant_admin" actor type
  actorType: string        // "user" or "tenant_admin"
}
```

## Database Schema

### Tables Created:
- `tenant` - Tenant records
- `user_user_tenant_tenant` - User ↔ Tenant links
- `store_store_tenant_tenant` - Store ↔ Tenant links

## Usage Guide

### 1. Setup and Migration

```bash
# Run migrations to create tenant module and links
npx medusa db:migrate

# Seed sample tenant data
npx medusa exec ./src/scripts/seed-tenant-data.ts
```

### 2. Create Tenant Admin User

```bash
# 1. Get registration token
curl -X POST http://localhost:9000/auth/tenant_admin/register \
  -H "Content-Type: application/json"

# 2. Register tenant admin (use auth token from step 1)
curl -X POST http://localhost:9000/tenant-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <registration-token>" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@acme.com",
    "tenant_id": "<tenant-id>"
  }'

# 3. Login tenant admin
curl -X POST http://localhost:9000/auth/tenant_admin/emailpass/callback \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@acme.com",
    "password": "<password>"
  }'
```

### 3. Test Data Isolation

```bash
# Test as tenant admin (use JWT from login)
curl -X GET http://localhost:9000/admin/custom/products \
  -H "Authorization: Bearer <tenant-admin-jwt>"

# Test as super admin
curl -X GET http://localhost:9000/admin/custom/products \
  -H "Authorization: Bearer <super-admin-jwt>"
```

## Key Decision Points Implemented

### 1. **Resource Isolation**:
Currently implemented for Products demo. To add more resources:
1. Create module links: `Resource ↔ Tenant`
2. Create filtered API routes in `/admin/custom/`
3. Use `getTenantContext()` for filtering

### 2. **Tenant Assignment**:
Manual assignment via registration API. Tenant must exist before creating tenant admin.

### 3. **Super Admin Access**:
Super admins (`user` actor type) have access to all data across tenants.

### 4. **Authentication Flow**:
- Registration: `/auth/tenant_admin/register` → `/tenant-admin` → auth metadata set
- Login: `/auth/tenant_admin/emailpass/callback`

## Next Steps for Production

### 1. Add Resource Links
For each resource needing tenant isolation:
```typescript
// src/links/product-tenant.ts
export default defineLink(
  ProductModule.linkable.product,
  TenantModule.linkable.tenant
)
```

### 2. Create Filtered CRUD Routes
For each resource, create routes in `/admin/custom/` that:
1. Get tenant context with `getTenantContext(req)`
2. Add tenant filtering for tenant admins
3. Allow full access for super admins

### 3. Link Management
When creating/updating resources as tenant admin:
```typescript
// Create resource
const resource = await createResource(data)

// Link to tenant
await link.create({
  [Modules.PRODUCT]: { product_id: resource.id },
  [TENANT_MODULE]: { tenant_id: tenantId }
})
```

### 4. Sales Channel Strategy
Consider how to handle publishable API keys and sales channels per tenant:
- One sales channel per tenant?
- Multiple sales channels per tenant?
- Different publishable keys per tenant?

## Security Considerations

1. **JWT Validation**: Ensure proper JWT validation for tenant_admin tokens
2. **Tenant ID Validation**: Always verify tenant exists before operations
3. **Data Isolation**: Never trust client-provided tenant IDs - always get from auth context
4. **API Key Access**: Currently only super admins can use API keys

## Testing Checklist

- [ ] Tenant creation/management (super admin only)
- [ ] Tenant admin registration and login
- [ ] Data isolation between tenants
- [ ] Super admin access to all data
- [ ] Proper error handling for invalid tenant access
- [ ] JWT token validation and expiration