#!/bin/bash
# Multi-Tenant Test Automation Script

set -e  # Exit on any error

BASE_URL="http://localhost:9000"
echo "🧪 Starting Multi-Tenant Test Suite for $BASE_URL"
echo "======================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results
PASSED=0
FAILED=0

# Helper functions
log_test() {
    echo -e "${BLUE}🔄 Testing: $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED++))
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED++))
}

log_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Test if server is running
log_test "Server connectivity"
if curl -s -f "$BASE_URL/health" > /dev/null 2>&1; then
    log_success "Server is running"
else
    log_error "Server is not running at $BASE_URL"
    log_info "Please start server with: npm run dev"
    exit 1
fi

# Step 1: Get Super Admin Token
log_test "Super admin authentication"
SUPER_ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/user/emailpass/callback" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"supersecret"}' 2>/dev/null || echo "")

if [[ $SUPER_ADMIN_RESPONSE == *"token"* ]]; then
    SUPER_ADMIN_JWT=$(echo $SUPER_ADMIN_RESPONSE | jq -r '.token' 2>/dev/null || echo "")
    if [[ -n "$SUPER_ADMIN_JWT" && "$SUPER_ADMIN_JWT" != "null" ]]; then
        log_success "Super admin login successful"
        log_info "JWT: ${SUPER_ADMIN_JWT:0:20}..."
    else
        log_error "Could not extract super admin JWT token"
        log_info "Please create super admin: npx medusa user --email admin@example.com --password supersecret"
        exit 1
    fi
else
    log_error "Super admin login failed"
    log_info "Response: $SUPER_ADMIN_RESPONSE"
    log_info "Please create super admin: npx medusa user --email admin@example.com --password supersecret"
    exit 1
fi

# Step 2: Test Tenant Management
log_test "Tenant management (Super Admin)"
TENANTS_RESPONSE=$(curl -s -X GET "$BASE_URL/admin/custom/tenants" \
  -H "Authorization: Bearer $SUPER_ADMIN_JWT" 2>/dev/null || echo "")

if [[ $TENANTS_RESPONSE == *"tenants"* ]]; then
    log_success "Tenant list endpoint accessible"
else
    log_error "Cannot access tenant management"
    log_info "Response: $TENANTS_RESPONSE"
fi

# Step 3: Create Test Tenants
log_test "Creating test tenants"
TENANT1_RESPONSE=$(curl -s -X POST "$BASE_URL/admin/custom/tenants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPER_ADMIN_JWT" \
  -d '{"name":"Test Acme Corp","status":"active","metadata":{"industry":"Technology"}}' 2>/dev/null || echo "")

if [[ $TENANT1_RESPONSE == *"tenant"* ]]; then
    TENANT1_ID=$(echo $TENANT1_RESPONSE | jq -r '.tenant.id' 2>/dev/null || echo "")
    log_success "Created Tenant 1: $TENANT1_ID"
else
    log_error "Failed to create tenant 1"
    log_info "Response: $TENANT1_RESPONSE"
fi

TENANT2_RESPONSE=$(curl -s -X POST "$BASE_URL/admin/custom/tenants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPER_ADMIN_JWT" \
  -d '{"name":"Test Globex Corp","status":"active","metadata":{"industry":"Manufacturing"}}' 2>/dev/null || echo "")

if [[ $TENANT2_RESPONSE == *"tenant"* ]]; then
    TENANT2_ID=$(echo $TENANT2_RESPONSE | jq -r '.tenant.id' 2>/dev/null || echo "")
    log_success "Created Tenant 2: $TENANT2_ID"
else
    log_error "Failed to create tenant 2"
    log_info "Response: $TENANT2_RESPONSE"
fi

# Only continue if we have tenant IDs
if [[ -z "$TENANT1_ID" || "$TENANT1_ID" == "null" ]]; then
    log_error "Cannot continue without Tenant 1 ID"
    exit 1
fi

# Step 4: Test Tenant Admin Registration
log_test "Tenant admin registration flow"

# Get registration token
REG_TOKEN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/tenant_admin/emailpass/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@testacme.com","password":"password123"}' 2>/dev/null || echo "")

if [[ $REG_TOKEN_RESPONSE == *"token"* ]]; then
    REG_TOKEN=$(echo $REG_TOKEN_RESPONSE | jq -r '.token' 2>/dev/null || echo "")
    log_success "Got tenant admin registration token"
else
    log_error "Failed to get registration token"
    log_info "Response: $REG_TOKEN_RESPONSE"
fi

if [[ -n "$REG_TOKEN" && "$REG_TOKEN" != "null" ]]; then
    # Register tenant admin
    TENANT_ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/tenant-admin" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $REG_TOKEN" \
      -d "{\"first_name\":\"John\",\"last_name\":\"Doe\",\"email\":\"john@testacme.com\",\"tenant_id\":\"$TENANT1_ID\"}" 2>/dev/null || echo "")

    if [[ $TENANT_ADMIN_RESPONSE == *"tenant_admin"* ]]; then
        log_success "Tenant admin registration successful"
    else
        log_error "Tenant admin registration failed"
        log_info "Response: $TENANT_ADMIN_RESPONSE"
    fi
fi

# Step 5: Test Tenant Admin Login
log_test "Tenant admin authentication"
TENANT_LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/tenant_admin/emailpass/callback" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@testacme.com","password":"password123"}' 2>/dev/null || echo "")

if [[ $TENANT_LOGIN_RESPONSE == *"token"* ]]; then
    TENANT_ADMIN_JWT=$(echo $TENANT_LOGIN_RESPONSE | jq -r '.token' 2>/dev/null || echo "")
    log_success "Tenant admin login successful"
    log_info "JWT: ${TENANT_ADMIN_JWT:0:20}..."
else
    log_error "Tenant admin login failed"
    log_info "Response: $TENANT_LOGIN_RESPONSE"
fi

# Step 6: Test Tenant Context
if [[ -n "$TENANT_ADMIN_JWT" && "$TENANT_ADMIN_JWT" != "null" ]]; then
    log_test "Tenant admin context verification"
    CONTEXT_RESPONSE=$(curl -s -X GET "$BASE_URL/tenant-admin/me" \
      -H "Authorization: Bearer $TENANT_ADMIN_JWT" 2>/dev/null || echo "")

    if [[ $CONTEXT_RESPONSE == *"tenant_id"* ]]; then
        RETRIEVED_TENANT_ID=$(echo $CONTEXT_RESPONSE | jq -r '.tenant_id' 2>/dev/null || echo "")
        if [[ "$RETRIEVED_TENANT_ID" == "$TENANT1_ID" ]]; then
            log_success "Tenant context is correct: $RETRIEVED_TENANT_ID"
        else
            log_error "Tenant context mismatch. Expected: $TENANT1_ID, Got: $RETRIEVED_TENANT_ID"
        fi
    else
        log_error "Cannot retrieve tenant context"
        log_info "Response: $CONTEXT_RESPONSE"
    fi
fi

# Step 7: Test Data Isolation
log_test "Data isolation verification"

# Super admin access
SUPER_PRODUCTS_RESPONSE=$(curl -s -X GET "$BASE_URL/admin/custom/products" \
  -H "Authorization: Bearer $SUPER_ADMIN_JWT" 2>/dev/null || echo "")

if [[ $SUPER_PRODUCTS_RESPONSE == *"is_super_admin"* ]]; then
    IS_SUPER=$(echo $SUPER_PRODUCTS_RESPONSE | jq -r '.context.is_super_admin' 2>/dev/null || echo "")
    if [[ "$IS_SUPER" == "true" ]]; then
        log_success "Super admin has unrestricted access"
    else
        log_error "Super admin context incorrect"
    fi
else
    log_error "Cannot access products endpoint as super admin"
    log_info "Response: $SUPER_PRODUCTS_RESPONSE"
fi

# Tenant admin access
if [[ -n "$TENANT_ADMIN_JWT" && "$TENANT_ADMIN_JWT" != "null" ]]; then
    TENANT_PRODUCTS_RESPONSE=$(curl -s -X GET "$BASE_URL/admin/custom/products" \
      -H "Authorization: Bearer $TENANT_ADMIN_JWT" 2>/dev/null || echo "")

    if [[ $TENANT_PRODUCTS_RESPONSE == *"is_super_admin"* ]]; then
        IS_SUPER=$(echo $TENANT_PRODUCTS_RESPONSE | jq -r '.context.is_super_admin' 2>/dev/null || echo "")
        TENANT_ID=$(echo $TENANT_PRODUCTS_RESPONSE | jq -r '.context.tenant_id' 2>/dev/null || echo "")

        if [[ "$IS_SUPER" == "false" && "$TENANT_ID" == "$TENANT1_ID" ]]; then
            log_success "Tenant admin has restricted access to tenant: $TENANT_ID"
        else
            log_error "Tenant admin context incorrect. is_super_admin: $IS_SUPER, tenant_id: $TENANT_ID"
        fi
    else
        log_error "Cannot access products endpoint as tenant admin"
        log_info "Response: $TENANT_PRODUCTS_RESPONSE"
    fi
fi

# Step 8: Test Authorization Controls
log_test "Authorization controls"

if [[ -n "$TENANT_ADMIN_JWT" && "$TENANT_ADMIN_JWT" != "null" ]]; then
    # Tenant admin should not access tenant management
    FORBIDDEN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE_URL/admin/custom/tenants" \
      -H "Authorization: Bearer $TENANT_ADMIN_JWT" 2>/dev/null || echo "000")

    if [[ "$FORBIDDEN_RESPONSE" == "403" ]]; then
        log_success "Tenant admin correctly forbidden from tenant management"
    else
        log_error "Tenant admin should not access tenant management (HTTP $FORBIDDEN_RESPONSE)"
    fi
fi

# Final Results
echo ""
echo "======================================================="
echo -e "${GREEN}✅ Tests Passed: $PASSED${NC}"
echo -e "${RED}❌ Tests Failed: $FAILED${NC}"
echo "======================================================="

if [[ $FAILED -eq 0 ]]; then
    echo -e "${GREEN}🎉 All tests passed! Multi-tenant setup is working correctly.${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Check the output above for details.${NC}"
    exit 1
fi