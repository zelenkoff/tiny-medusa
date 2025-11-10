# Multi-Tenant Testing Guide

This guide walks you through testing the complete multi-tenant functionality.

## Prerequisites

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Create a super admin user:**
   ```bash
   npx medusa user --email admin@example.com --password supersecret
   ```

## Test Plan

### Phase 1: Basic Setup Testing

#### 1.1 Verify Tenant Module is Working

```bash
# Test tenant service is registered
curl -X GET http://localhost:9000/admin/custom/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <super-admin-jwt>"
```

**Expected:** Should return empty array `{"tenants": []}` or existing tenants.

#### 1.2 Create Test Tenants (Super Admin Only)

```bash
# Create Tenant 1
curl -X POST http://localhost:9000/admin/custom/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <super-admin-jwt>" \
  -d '{
    "name": "Acme Corp",
    "status": "active",
    "metadata": {"industry": "Technology"}
  }'

# Create Tenant 2
curl -X POST http://localhost:9000/admin/custom/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <super-admin-jwt>" \
  -d '{
    "name": "Globex Corp",
    "status": "active",
    "metadata": {"industry": "Manufacturing"}
  }'
```

**Expected:** Returns tenant objects with generated IDs.
**Save the tenant IDs** - you'll need them for next steps.

### Phase 2: Authentication Flow Testing

#### 2.1 Get Super Admin JWT Token

```bash
# Login as super admin
curl -X POST http://localhost:9000/auth/user/emailpass/callback \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "supersecret"
  }'
```

**Expected:** Returns JWT token. **Save this token as SUPER_ADMIN_JWT**.

#### 2.2 Register First Tenant Admin

```bash
# Step 1: Get registration token for tenant_admin
curl -X POST http://localhost:9000/auth/tenant_admin/emailpass/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@acme.com",
    "password": "password123"
  }'
```

**Expected:** Returns registration token. **Save as REGISTRATION_TOKEN_1**.

```bash
# Step 2: Register tenant admin
curl -X POST http://localhost:9000/tenant-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <REGISTRATION_TOKEN_1>" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@acme.com",
    "tenant_id": "<ACME_TENANT_ID>"
  }'
```

**Expected:** Returns tenant admin object.

#### 2.3 Login First Tenant Admin

```bash
# Login tenant admin
curl -X POST http://localhost:9000/auth/tenant_admin/emailpass/callback \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@acme.com",
    "password": "password123"
  }'
```

**Expected:** Returns JWT token. **Save as TENANT_ADMIN_1_JWT**.

#### 2.4 Register Second Tenant Admin

Repeat steps 2.2-2.3 for second tenant:
- Email: `jane@globex.com`
- Tenant ID: `<GLOBEX_TENANT_ID>`
- **Save JWT as TENANT_ADMIN_2_JWT**

#### 2.5 Test Tenant Admin Context

```bash
# Test tenant admin 1 context
curl -X GET http://localhost:9000/tenant-admin/me \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>"

# Test tenant admin 2 context
curl -X GET http://localhost:9000/tenant-admin/me \
  -H "Authorization: Bearer <TENANT_ADMIN_2_JWT>"
```

**Expected:** Each should return their respective tenant_id.

### Phase 3: Data Isolation Testing

#### 3.1 Test Products Access (Demo Route)

```bash
# Super admin can see all (no tenant filtering)
curl -X GET http://localhost:9000/admin/custom/products \
  -H "Authorization: Bearer <SUPER_ADMIN_JWT>"

# Tenant admin 1 sees only their tenant's data
curl -X GET http://localhost:9000/admin/custom/products \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>"

# Tenant admin 2 sees only their tenant's data
curl -X GET http://localhost:9000/admin/custom/products \
  -H "Authorization: Bearer <TENANT_ADMIN_2_JWT>"
```

**Expected Results:**
- Super admin: `context.is_super_admin: true, tenant_id: null`
- Tenant admin 1: `context.is_super_admin: false, tenant_id: <ACME_ID>`
- Tenant admin 2: `context.is_super_admin: false, tenant_id: <GLOBEX_ID>`

#### 3.2 Test Tenant Management Access

```bash
# Tenant admin 1 tries to access tenants (should fail)
curl -X GET http://localhost:9000/admin/custom/tenants \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>"

# Tenant admin 1 tries to create tenant (should fail)
curl -X POST http://localhost:9000/admin/custom/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>" \
  -d '{"name": "Unauthorized Tenant"}'
```

**Expected:** Both should return 403 Forbidden errors.

### Phase 4: Authorization Testing

#### 4.1 Test Route Access Controls

```bash
# Try accessing super admin route with tenant admin token
curl -X GET http://localhost:9000/admin/users \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>"
```

**Expected:** Should fail (401 or 403 error).

#### 4.2 Test Cross-Tenant Access

```bash
# Try to register tenant admin for wrong tenant
curl -X POST http://localhost:9000/auth/tenant_admin/emailpass/register \
  -H "Content-Type: application/json" \
  -d '{"email": "hacker@evil.com", "password": "password123"}'

# Get registration token, then try to register for Acme tenant
curl -X POST http://localhost:9000/tenant-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <EVIL_REGISTRATION_TOKEN>" \
  -d '{
    "first_name": "Hacker",
    "last_name": "Evil",
    "email": "hacker@evil.com",
    "tenant_id": "<ACME_TENANT_ID>"
  }'
```

**Expected:** Should succeed (registration flow allows this). In production, add tenant validation.

### Phase 5: Error Handling Testing

#### 5.1 Test Invalid Tenant ID

```bash
# Try to register admin for non-existent tenant
curl -X POST http://localhost:9000/tenant-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <REGISTRATION_TOKEN>" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test@example.com",
    "tenant_id": "invalid-tenant-id"
  }'
```

**Expected:** Should return error about tenant not found.

#### 5.2 Test Already Registered User

```bash
# Try to register tenant admin that already exists
curl -X POST http://localhost:9000/tenant-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TENANT_ADMIN_1_JWT>" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@acme.com",
    "tenant_id": "<ACME_TENANT_ID>"
  }'
```

**Expected:** Should return error about user already registered.

## Testing Checklist

### ✅ Basic Functionality
- [ ] Tenant module loads correctly
- [ ] Database tables created (tenant, link tables)
- [ ] Tenant CRUD operations work
- [ ] Super admin can manage tenants

### ✅ Authentication Flow
- [ ] Super admin login works
- [ ] Tenant admin registration flow works
- [ ] Tenant admin login works
- [ ] JWT tokens contain correct metadata
- [ ] Tenant context utility returns correct data

### ✅ Authorization & Access Control
- [ ] Super admin can access all routes
- [ ] Tenant admins can only access allowed routes
- [ ] Tenant admins cannot access tenant management
- [ ] Tenant admins cannot access super admin routes

### ✅ Data Isolation
- [ ] Super admin sees all tenant data
- [ ] Tenant admin 1 only sees their tenant's data
- [ ] Tenant admin 2 only sees their tenant's data
- [ ] Cross-tenant data access is prevented

### ✅ Error Handling
- [ ] Invalid tenant IDs are rejected
- [ ] Duplicate registrations are handled
- [ ] Invalid auth tokens are rejected
- [ ] Proper error messages returned

## Test Automation Script

Create this script to run all tests automatically:

```bash
#!/bin/bash
# save as test-multi-tenant.sh

echo "🧪 Starting Multi-Tenant Test Suite..."

# Set base URL
BASE_URL="http://localhost:9000"

# Step 1: Get super admin token
echo "1️⃣ Getting super admin token..."
SUPER_ADMIN_JWT=$(curl -s -X POST $BASE_URL/auth/user/emailpass/callback \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"supersecret"}' \
  | jq -r '.token')

echo "Super admin JWT: ${SUPER_ADMIN_JWT:0:20}..."

# Step 2: Create tenants
echo "2️⃣ Creating test tenants..."
# Add tenant creation calls here...

# Continue with other test steps...
echo "✅ All tests completed!"
```

## Production Considerations

When moving to production, ensure:

1. **Environment Variables**: Use proper JWT secrets, database URLs
2. **Tenant Validation**: Add business logic to validate tenant assignments
3. **Rate Limiting**: Add rate limits on auth endpoints
4. **Audit Logging**: Log all tenant admin actions
5. **Data Backup**: Ensure tenant data is properly backed up
6. **Performance**: Add indexes on tenant_id fields for filtered queries

## Troubleshooting

### Common Issues:

1. **"Service tenant was not found"**
   - Check medusa-config.ts has tenant module configured
   - Run `npx medusa db:migrate`

2. **"Cannot read properties of undefined (reading 'tenant_id')"**
   - Check JWT token contains correct auth metadata
   - Verify tenant admin was registered properly

3. **"403 Forbidden" errors**
   - Check middleware configuration in src/api/middlewares.ts
   - Verify actor type in JWT token

4. **Database connection errors**
   - Check DATABASE_URL environment variable
   - Ensure database is running and accessible