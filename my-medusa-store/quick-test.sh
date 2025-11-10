#!/bin/bash

# Quick Test Script - Assumes you already have authentication tokens
# Use this for rapid testing of entity creation

set -e

BASE_URL="http://localhost:9000"

echo "🚀 Quick Multi-Tenant Creation Test"
echo "==================================="
echo ""
echo "Prerequisites:"
echo "- Server must be running on localhost:9000"
echo "- You must have a valid tenant admin token"
echo ""

# Check if token is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <tenant_admin_token>"
    echo ""
    echo "To get a token, first run the full test script or manually authenticate:"
    echo "1. Create/login as tenant admin"
    echo "2. Copy the token from the response"
    echo "3. Run: $0 <your_token>"
    exit 1
fi

TOKEN="$1"

echo "Using token: ${TOKEN:0:20}..."
echo ""

# Test 1: Create Product
echo "🛍️ Test 1: Creating Product"
echo "============================"
PRODUCT_RESPONSE=$(curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "Quick second Test Product",
        "subtitle": "Product created via quick test",
        "description": "Testing automatic tenant linking",
        "status": "published",
        "options": [
            {
                "title": "Size",
                "values": ["Small", "Medium", "Large"]
            }
        ],
        "variants": [
            {
                "title": "Small Quick Test Product",
                "sku": "QUICKTEST-SS",
                "options": {
                    "Size": "Small"
                },
                "prices": [
                    {
                        "amount": 1000,
                        "currency_code": "usd"
                    }
                ],
                "manage_inventory": true
            },
            {
                "title": "Medium Quick Test Product",
                "sku": "QUICKTEST-M-1",
                "options": {
                    "Size": "Medium"
                },
                "prices": [
                    {
                        "amount": 1200,
                        "currency_code": "usd"
                    }
                ],
                "manage_inventory": true
            }
        ],
        "metadata": {
            "test_type": "quick_test"
        }
    }' \
    "$BASE_URL/tenant/products")

echo "$PRODUCT_RESPONSE" | jq .
PRODUCT_ID=$(echo "$PRODUCT_RESPONSE" | jq -r '.product.id // empty')
echo "Created Product ID: $PRODUCT_ID"
echo ""

# Test 2: Create Customer
echo "👥 Test 2: Creating Customer"
echo "============================"
CUSTOMER_RESPONSE=$(curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "quicktest2@example.com",
        "first_name": "Quick 2",
        "last_name": "Test",
        "phone": "+1234567890"
    }' \
    "$BASE_URL/tenant/customers")

echo "$CUSTOMER_RESPONSE" | jq .
CUSTOMER_ID=$(echo "$CUSTOMER_RESPONSE" | jq -r '.customer.id // empty')
echo "Created Customer ID: $CUSTOMER_ID"
echo ""

# Test 3: List Products (should show the created product)
echo "📋 Test 3: Listing Tenant Products"
echo "=================================="
PRODUCTS_LIST=$(curl -s -X GET \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    "$BASE_URL/tenant/products")

echo "$PRODUCTS_LIST" | jq .
echo ""

# Test 4: List Customers (should show the created customer)
echo "📋 Test 4: Listing Tenant Customers"
echo "==================================="
CUSTOMERS_LIST=$(curl -s -X GET \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    "$BASE_URL/tenant/customers")

echo "$CUSTOMERS_LIST" | jq .
echo ""

echo "✅ Quick test completed!"
echo "======================="
echo "Created entities:"
echo "- Product: $PRODUCT_ID"
echo "- Customer: $CUSTOMER_ID"
echo ""
echo "Check the server logs to see the workflow hook activity!"

Ok, now the product is created, but when I'm making a request to get all products created by this tenant, I get an empty list.