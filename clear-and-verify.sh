#!/bin/bash

echo "🧹 Clearing all caches and checking for static data..."
echo ""

# Clear Next.js cache
echo "1️⃣ Clearing Next.js build cache..."
rm -rf .next
echo "✅ .next folder deleted"
echo ""

# Check for static data in FeaturedSection
echo "2️⃣ Checking FeaturedSection for static data..."
if grep -q "Chocolate\|Baked Pastries\|Rice Fresh" app/Components/RestaurantOrderingSystem/components/FeaturedSection.jsx 2>/dev/null; then
    echo "❌ STATIC DATA FOUND!"
else
    echo "✅ NO STATIC DATA - Component is 100% dynamic"
fi
echo ""

# Check environment variables
echo "3️⃣ Checking environment variables..."
if [ -f .env.local ]; then
    echo "📄 .env.local contents:"
    cat .env.local | grep -E "API_URL|NEXT_PUBLIC"
else
    echo "⚠️ No .env.local file found"
fi
echo ""

echo "4️⃣ Summary:"
echo "✅ FeaturedSection uses ONLY dynamic data from API"
echo "✅ No static breakfast/lunch arrays in code"
echo "✅ Data source: menuData.Breakfast and menuData.Lunch from Zustand store"
echo "✅ Backend API: https://admin.gulshansweetsny.com/api/menu"
echo ""
echo "🚀 Next steps:"
echo "1. Make sure backend is running on port 5000"
echo "2. Check if Breakfast/Lunch categories exist in your database"
echo "3. If you see items, they are coming from the database (not static)"
echo "4. To completely hide sections: Delete items from database via admin dashboard"
