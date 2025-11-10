#!/bin/bash

# Multi-Tenant Creation Test Script
# Tests product, order, and customer creation with automatic tenant linking

set -e  # Exit on any error

BASE_URL="http://localhost:9000"
TENANT_EMAIL="tenant@example.com"
TENANT_PASSWORD="password123"
SUPER_ADMIN_EMAIL="admin@medusa-test.com"
SUPER_ADMIN_PASSWORD="supersecret"

echo "🚀 Multi-Tenant Creation Test Script"
echo "===================================="
echo ""

# Function to extract token from response
extract_token() {
    echo "$1" | jq -r '.token // empty'
}

# Function to make authenticated request
auth_request() {
    local method="$1"
    local endpoint="$2"
    local token="$3"
    local data="$4"

    if [ -n "$data" ]; then
        curl -s -X "$method" \
             -H "Authorization: Bearer $token" \
             -H "Content-Type: application/json" \
             -d "$data" \
             "$BASE_URL$endpoint"
    else
        curl -s -X "$method" \
             -H "Authorization: Bearer $token" \
             -H "Content-Type: application/json" \
             "$BASE_URL$endpoint"
    fi
}

echo "📋 Step 1: Create Super Admin User"
echo "--------------------------------"
SUPER_ADMIN_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$SUPER_ADMIN_EMAIL'",
        "password": "'$SUPER_ADMIN_PASSWORD'"
    }' \
    "$BASE_URL/auth/user/emailpass")

echo "Super Admin Creation Response:"
echo "$SUPER_ADMIN_RESPONSE" | jq .
echo ""

echo "📋 Step 2: Login as Super Admin"
echo "------------------------------"
SUPER_ADMIN_LOGIN=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$SUPER_ADMIN_EMAIL'",
        "password": "'$SUPER_ADMIN_PASSWORD'"
    }' \
    "$BASE_URL/auth/user/emailpass/callback")

SUPER_ADMIN_TOKEN=$(extract_token "$SUPER_ADMIN_LOGIN")
echo "Super Admin Login Response:"
echo "$SUPER_ADMIN_LOGIN" | jq .
echo "Super Admin Token: $SUPER_ADMIN_TOKEN"
echo ""

if [ -z "$SUPER_ADMIN_TOKEN" ]; then
    echo "❌ Failed to get super admin token"
    exit 1
fi

echo "📋 Step 3: Create Tenant as Super Admin"
echo "--------------------------------------"
TENANT_CREATION=$(auth_request "POST" "/tenant/tenants" "$SUPER_ADMIN_TOKEN" '{
    "name": "Test Tenant Company",
    "status": "active",
    "metadata": {
        "industry": "retail",
        "size": "small"
    }
}')

echo "Tenant Creation Response:"
echo "$TENANT_CREATION" | jq .

TENANT_ID=$(echo "$TENANT_CREATION" | jq -r '.tenant.id // empty')
echo "Created Tenant ID: $TENANT_ID"
echo ""

if [ -z "$TENANT_ID" ]; then
    echo "❌ Failed to create tenant"
    exit 1
fi

echo "📋 Step 4: Create Tenant Admin User"
echo "----------------------------------"
TENANT_ADMIN_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$TENANT_EMAIL'",
        "password": "'$TENANT_PASSWORD'",
        "tenant_id": "'$TENANT_ID'"
    }' \
    "$BASE_URL/tenant-admin")

echo "Tenant Admin Creation Response:"
echo "$TENANT_ADMIN_RESPONSE" | jq .
echo ""

echo "📋 Step 5: Login as Tenant Admin"
echo "-------------------------------"
TENANT_ADMIN_LOGIN=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$TENANT_EMAIL'",
        "password": "'$TENANT_PASSWORD'"
    }' \
    "$BASE_URL/auth/tenant_admin/emailpass/callback")

TENANT_ADMIN_TOKEN=$(extract_token "$TENANT_ADMIN_LOGIN")
echo "Tenant Admin Login Response:"
echo "$TENANT_ADMIN_LOGIN" | jq .
echo "Tenant Admin Token: $TENANT_ADMIN_TOKEN"
echo ""

if [ -z "$TENANT_ADMIN_TOKEN" ]; then
    echo "❌ Failed to get tenant admin token"
    exit 1
fi

echo "🛍️ Step 6: Create Product as Tenant Admin"
echo "==========================================="
PRODUCT_CREATION=$(auth_request "POST" "/tenant/products" "$TENANT_ADMIN_TOKEN" '{
    "title": "Tenant Test Product",
    "subtitle": "A product created by tenant admin",
    "description": "This product should automatically be linked to the tenant",
    "status": "published",
    "options": [
        {
            "title": "Color",
            "values": ["Red", "Blue", "Green"]
        }
    ],
    "variants": [
        {
            "title": "Red Tenant Test Product",
            "sku": "TENANT-RED",
            "options": {
                "Color": "Red"
            },
            "prices": [
                {
                    "amount": 2000,
                    "currency_code": "usd"
                }
            ],
            "manage_inventory": true
        }
    ],
    "metadata": {
        "test": true,
        "created_by": "tenant_admin"
    }
}')

echo "Product Creation Response:"
echo "$PRODUCT_CREATION" | jq .

PRODUCT_ID=$(echo "$PRODUCT_CREATION" | jq -r '.product.id // empty')
echo "Created Product ID: $PRODUCT_ID"
echo ""

if [ -z "$PRODUCT_ID" ]; then
    echo "❌ Failed to create product"
    exit 1
fi

echo "👥 Step 7: Create Customer as Tenant Admin"
echo "=========================================="
CUSTOMER_CREATION=$(auth_request "POST" "/tenant/customers" "$TENANT_ADMIN_TOKEN" '{
    "email": "customer@tenant.com",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890"
}')

echo "Customer Creation Response:"
echo "$CUSTOMER_CREATION" | jq .

CUSTOMER_ID=$(echo "$CUSTOMER_CREATION" | jq -r '.customer.id // empty')
echo "Created Customer ID: $CUSTOMER_ID"
echo ""

if [ -z "$CUSTOMER_ID" ]; then
    echo "❌ Failed to create customer"
    exit 1
fi

echo "📦 Step 8: Create Order as Tenant Admin (if possible)"
echo "===================================================="
echo "Note: Order creation typically requires more complex setup (cart, items, etc.)"
echo "This is a simplified test - in real usage you'd create a full order workflow"

ORDER_CREATION=$(auth_request "POST" "/tenant/orders" "$TENANT_ADMIN_TOKEN" '{
    "email": "customer@tenant.com",
    "customer_id": "'$CUSTOMER_ID'",
    "currency_code": "usd",
    "metadata": {
        "test": true,
        "created_by": "tenant_admin"
    }
}')

echo "Order Creation Response:"
echo "$ORDER_CREATION" | jq .

ORDER_ID=$(echo "$ORDER_CREATION" | jq -r '.order.id // empty')
echo "Created Order ID: $ORDER_ID"
echo ""

echo "🔍 Step 9: Verify Tenant Admin Can See Their Data"
echo "================================================"

echo "📋 Checking Tenant's Products:"
TENANT_PRODUCTS=$(auth_request "GET" "/tenant/products" "$TENANT_ADMIN_TOKEN")
echo "$TENANT_PRODUCTS" | jq .
echo ""

echo "📋 Checking Tenant's Customers:"
TENANT_CUSTOMERS=$(auth_request "GET" "/tenant/customers" "$TENANT_ADMIN_TOKEN")
echo "$TENANT_CUSTOMERS" | jq .
echo ""

echo "📋 Checking Tenant's Orders:"
TENANT_ORDERS=$(auth_request "GET" "/tenant/orders" "$TENANT_ADMIN_TOKEN")
echo "$TENANT_ORDERS" | jq .
echo ""

echo "🔐 Step 10: Verify Super Admin Can See All Data"
echo "=============================================="

echo "📋 Super Admin checking all products:"
ALL_PRODUCTS=$(auth_request "GET" "/tenant/products" "$SUPER_ADMIN_TOKEN")
echo "$ALL_PRODUCTS" | jq .
echo ""

echo "📋 Super Admin checking all customers:"
ALL_CUSTOMERS=$(auth_request "GET" "/tenant/customers" "$SUPER_ADMIN_TOKEN")
echo "$ALL_CUSTOMERS" | jq .
echo ""

echo "📋 Super Admin checking all orders:"
ALL_ORDERS=$(auth_request "GET" "/tenant/orders" "$SUPER_ADMIN_TOKEN")
echo "$ALL_ORDERS" | jq .
echo ""

echo "✅ Test completed!"
echo "=================="
echo "Summary of created entities:"
echo "- Tenant ID: $TENANT_ID"
echo "- Product ID: $PRODUCT_ID"
echo "- Customer ID: $CUSTOMER_ID"
echo "- Order ID: $ORDER_ID"
echo ""
echo "🔗 Expected behavior:"
echo "- Tenant admin should only see entities they created"
echo "- Super admin should see all entities"
echo "- All entities should be automatically linked to the tenant via workflow hooks"