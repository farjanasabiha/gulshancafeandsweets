const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com';

export class MenuService {
    static async fetchMenuData() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/menu?limit=1000&cateringOnly=false`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // Transform API data to match the expected format
            return this.transformMenuData(data);
        } catch (error) {
            console.error('Error fetching menu data:', error);

            // Return empty data when API fails - no fallback to static data
            console.log('API failed - returning empty menu data');
            return {
                menuData: {},
                categoryDisplayNames: {},
                isUsingFallback: false
            };
        }
    }


    static transformMenuData(apiData) {
        // Transform dashboard API response to frontend format
        // Dashboard API returns: { ok: true, menuItems: [...], categories: [...] }

        const menuData = {};
        const categoryDisplayNames = {};

        if (apiData && apiData.ok && apiData.menuItems && apiData.categories) {
            // Initialize categories (skip 'All' category)
            const categories = apiData.categories.filter(cat => cat !== 'All');

            categories.forEach(categoryName => {
                const categoryKey = categoryName.replace(/\s+/g, '');
                menuData[categoryKey] = [];
                categoryDisplayNames[categoryKey] = categoryName;
            });

            // Group menu items by category
            apiData.menuItems.forEach(item => {
                // Filter out catering items (items with "tray" in name or "catering" category)
                if (item.name.toLowerCase().includes('tray') ||
                    item.category.toLowerCase().includes('catering')) {
                    return;
                }

                const categoryKey = item.category.replace(/\s+/g, '');
                if (menuData[categoryKey]) {
                    // Transform item to match frontend format
                    const transformedItem = {
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        dineInPrice: item.dineInPrice ?? item.price,
                        onlinePrice: item.onlinePrice ?? item.price,
                        image: item.image || '/images/placeholder-food.jpg', // Cloudinary URL or fallback
                        description: item.description,
                        category: item.category,
                        preparationTime: item.preparationTime,
                        ingredients: item.ingredients,
                        isAvailable: item.isAvailable
                    };
                    menuData[categoryKey].push(transformedItem);
                }
            });
        } else {
            console.warn('Invalid API data format:', apiData);
            // Return empty data structure to prevent crashes
            return {
                menuData: {},
                categoryDisplayNames: {}
            };
        }


        return {
            menuData,
            categoryDisplayNames
        };
    }
}
