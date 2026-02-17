#!/bin/bash

echo "🔍 Checking BeautyHub Backend..."
echo ""

# Check if backend is running
echo "1️⃣  Checking if port 8080 is open..."
if nc -z localhost 8080 2>/dev/null; then
    echo "✅ Port 8080 is open"
else
    echo "❌ Port 8080 is not responding"
    exit 1
fi

echo ""
echo "2️⃣  Checking health endpoint..."
HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/health)
if [ "$HEALTH" = "200" ]; then
    echo "✅ Health endpoint: OK (200)"
else
    echo "❌ Health endpoint failed with status: $HEALTH"
    exit 1
fi

echo ""
echo "3️⃣  Checking products endpoint..."
PRODUCTS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/products)
if [ "$PRODUCTS" = "200" ]; then
    echo "✅ Products endpoint: OK (200)"
else
    echo "❌ Products endpoint failed with status: $PRODUCTS"
    exit 1
fi

echo ""
echo "4️⃣  Checking MongoDB connection..."
RESPONSE=$(curl -s http://localhost:8080/api/products)
if echo "$RESPONSE" | grep -q "error"; then
    echo "❌ MongoDB connection issue:"
    echo "$RESPONSE"
else
    echo "✅ MongoDB connected"
fi

echo ""
echo "=========================================="
echo "✅ All checks passed!"
echo "==========================================="
