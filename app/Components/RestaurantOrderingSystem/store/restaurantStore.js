import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MenuService } from "../services/menuService";

const isClient = typeof window !== "undefined";

export const useRestaurantStore = create(
  isClient
    ? persist(
        (set, get) => ({
          // State
          cart: [],
          // Menu data state
          menuData: {},
          categoryDisplayNames: {},
          isMenuLoading: false,
          menuError: null,
          isUsingFallbackData: false,
          orderDetails: {
            tableNumber: "",
            name: "",
            phone: "",
            email: "",
            // Billing Address
            billingAddress: {
              street: "",
              city: "",
              state: "",
              zipCode: "",
              country: "USA",
            },
            // Shipping Address
            shippingAddress: {
              street: "",
              city: "",
              state: "",
              zipCode: "",
              country: "USA",
            },
            sameAsBilling: true,
          },
          orderId: null,
          activeCategory: "all",
          searchTerm: "",
          sidebarOpen: false,
          categoryNavOpen: false,
          visibleItems: 8,
          itemsPerPage: 8,
          currentPage: 1,
          // Track source page for order journey
          orderSource: "",

          // Cart actions
          addToCart: (item, category) => {
            set((state) => {
              const existingItem = state.cart.find(
                (cartItem) => cartItem.id === item.id,
              );
              let newCart;

              if (existingItem) {
                newCart = state.cart.map((cartItem) =>
                  cartItem.id === item.id
                    ? { ...cartItem, quantity: cartItem.quantity + 1 }
                    : cartItem,
                );
              } else {
                newCart = [...state.cart, { ...item, quantity: 1 }];
              }

              return { cart: newCart };
            });
          },

          updateQuantity: (id, newQuantity) => {
            set((state) => {
              let newCart;
              if (newQuantity === 0) {
                newCart = state.cart.filter((item) => item.id !== id);
              } else {
                newCart = state.cart.map((item) =>
                  item.id === id ? { ...item, quantity: newQuantity } : item,
                );
              }
              return { cart: newCart };
            });
          },

          removeFromCart: (id) => {
            set((state) => ({
              cart: state.cart.filter((item) => item.id !== id),
            }));
          },

          clearCart: () => {
            set({ cart: [] });
          },

          // Order details actions
          updateOrderDetails: (field, value) => {
            set((state) => {
              if (
                typeof field === "object" &&
                field !== null &&
                !Array.isArray(field)
              ) {
                // If field is a proper object (not array or null), merge it with orderDetails
                return {
                  orderDetails: { ...state.orderDetails, ...field },
                };
              } else if (typeof field === "string") {
                // If field is a string, update that specific field
                return {
                  orderDetails: { ...state.orderDetails, [field]: value },
                };
              } else {
                // Invalid input, return state unchanged
                console.warn("Invalid updateOrderDetails call:", field, value);
                return state;
              }
            });
          },

          // Navigation actions
          setActiveCategory: (category) => {
            set({ activeCategory: category });
          },

          scrollToCategory: (category, categoryRefs) => {
            set({ activeCategory: category, categoryNavOpen: false });

            // If "all" is selected, scroll to top of page
            if (category === "all") {
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            } else if (
              categoryRefs &&
              categoryRefs.current &&
              categoryRefs.current[category]
            ) {
              categoryRefs.current[category].scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }
          },

          setSearchTerm: (term) => {
            set({ searchTerm: term });
          },

          setSidebarOpen: (open) => {
            set({ sidebarOpen: open });
          },

          setCategoryNavOpen: (open) => {
            set({ categoryNavOpen: open });
          },

          setVisibleItems: (count) => {
            set({ visibleItems: count });
          },

          setCurrentPage: (page) => {
            set({ currentPage: page });
          },

          setItemsPerPage: (count) => {
            set({ itemsPerPage: count });
          },

          // Tracking actions
          setOrderSource: (source) => {
            set({ orderSource: source });
          },

          // Order actions
          submitOrder: () => {
            const { cart, orderDetails } = get();
            const generatedId = `12${Math.floor(Math.random() * 1000)}`;

            set({
              orderId: generatedId,
              sidebarOpen: false,
              categoryNavOpen: false,
            });

            console.log("Order submitted:", {
              cart,
              orderDetails,
              orderId: generatedId,
            });
            return generatedId;
          },

          resetOrder: () => {
            set({
              cart: [],
              orderDetails: {
                tableNumber: "",
                name: "",
                phone: "",
                email: "",
              },
              orderId: null,
              sidebarOpen: false,
              categoryNavOpen: false,
              searchTerm: "",
              visibleItems: 20,
              activeCategory: "all",
              itemsPerPage: 8,
              currentPage: 1,
              orderSource: "",
            });
          },

          // Utility functions
          getTotalItems: () => {
            const { cart } = get();
            return cart.reduce((total, item) => total + item.quantity, 0);
          },

          getTotalPrice: () => {
            const { cart } = get();
            return cart.reduce(
              (total, item) => total + item.price * item.quantity,
              0,
            );
          },

          // Cart validation helper
          validateCart: (menuData) => {
            const { cart } = get();
            if (
              !menuData ||
              Object.keys(menuData).length === 0 ||
              !cart ||
              cart.length === 0
            ) {
              return;
            }

            // Get all available item IDs from current menu data
            const availableItemIds = new Set();
            Object.values(menuData).forEach((categoryItems) => {
              if (Array.isArray(categoryItems)) {
                categoryItems.forEach((item) => {
                  if (item.id && item.isAvailable !== false) {
                    availableItemIds.add(item.id);
                  }
                });
              }
            });

            // Filter cart to only include items that exist in current menu data
            const validCartItems = cart.filter((cartItem) => {
              const isValid = availableItemIds.has(cartItem.id);
              if (!isValid) {
                console.log(
                  `Removing unavailable item from cart: ${cartItem.name} (ID: ${cartItem.id})`,
                );
              }
              return isValid;
            });

            // Update cart if any items were removed
            if (validCartItems.length !== cart.length) {
              console.log(
                `Cart validation: Removed ${cart.length - validCartItems.length} unavailable items`,
              );
              set({ cart: validCartItems });
            }
          },

          // Menu data actions
          loadMenuData: async () => {
            set({ isMenuLoading: true, menuError: null });

            try {
              const { menuData, categoryDisplayNames, isUsingFallback } =
                await MenuService.fetchMenuData();

              set({
                menuData,
                categoryDisplayNames,
                isMenuLoading: false,
                menuError: null,
                isUsingFallbackData: isUsingFallback || false,
              });

              // Validate cart after loading menu data
              get().validateCart(menuData);
            } catch (error) {
              console.error("Failed to load menu data:", error);
              set({
                isMenuLoading: false,
                menuError:
                  "Unable to load menu data. Please check your internet connection and try again.",
                isUsingFallbackData: false,
              });
            }
          },

          setMenuData: (menuData, categoryDisplayNames) => {
            set({ menuData, categoryDisplayNames });
            // Validate cart after setting menu data
            get().validateCart(menuData);
          },
        }),
        {
          name: "restaurant-store", // unique name for localStorage key
          partialize: (state) => ({
            cart: state.cart,
            orderDetails: state.orderDetails,
            orderId: state.orderId,
            orderSource: state.orderSource,
          }), // only persist cart and order details
        },
      )
    : (set, get) => ({
        // State (same as above)
        cart: [],
        menuData: {},
        categoryDisplayNames: {},
        isMenuLoading: false,
        menuError: null,
        isUsingFallbackData: false,
        orderDetails: {
          tableNumber: "",
          name: "",
          phone: "",
          email: "",
          billingAddress: {
            street: "",
            city: "",
            state: "",
            zipCode: "",
            country: "USA",
          },
          shippingAddress: {
            street: "",
            city: "",
            state: "",
            zipCode: "",
            country: "USA",
          },
          sameAsBilling: true,
        },
        orderId: null,
        activeCategory: "all",
        searchTerm: "",
        sidebarOpen: false,
        categoryNavOpen: false,
        visibleItems: 8,
        itemsPerPage: 8,
        currentPage: 1,
        orderSource: "",

        // Cart actions
        addToCart: (item, category) => {
          set((state) => {
            const existingItem = state.cart.find(
              (cartItem) => cartItem.id === item.id,
            );
            let newCart;

            if (existingItem) {
              newCart = state.cart.map((cartItem) =>
                cartItem.id === item.id
                  ? { ...cartItem, quantity: cartItem.quantity + 1 }
                  : cartItem,
              );
            } else {
              newCart = [...state.cart, { ...item, quantity: 1 }];
            }

            return { cart: newCart };
          });
        },

        updateQuantity: (id, newQuantity) => {
          set((state) => {
            let newCart;
            if (newQuantity === 0) {
              newCart = state.cart.filter((item) => item.id !== id);
            } else {
              newCart = state.cart.map((item) =>
                item.id === id ? { ...item, quantity: newQuantity } : item,
              );
            }
            return { cart: newCart };
          });
        },

        removeFromCart: (id) => {
          set((state) => ({
            cart: state.cart.filter((item) => item.id !== id),
          }));
        },

        clearCart: () => {
          set({ cart: [] });
        },

        // Order details actions
        updateOrderDetails: (field, value) => {
          set((state) => {
            if (
              typeof field === "object" &&
              field !== null &&
              !Array.isArray(field)
            ) {
              return {
                orderDetails: { ...state.orderDetails, ...field },
              };
            } else if (typeof field === "string") {
              return {
                orderDetails: { ...state.orderDetails, [field]: value },
              };
            } else {
              console.warn("Invalid updateOrderDetails call:", field, value);
              return state;
            }
          });
        },

        // Navigation actions
        setActiveCategory: (category) => {
          set({ activeCategory: category });
        },

        scrollToCategory: (category, categoryRefs) => {
          set({ activeCategory: category, categoryNavOpen: false });

          if (category === "all") {
            if (typeof window !== "undefined") {
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }
          } else if (
            categoryRefs &&
            categoryRefs.current &&
            categoryRefs.current[category]
          ) {
            categoryRefs.current[category].scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }
        },

        setSearchTerm: (term) => {
          set({ searchTerm: term });
        },

        setSidebarOpen: (open) => {
          set({ sidebarOpen: open });
        },

        setCategoryNavOpen: (open) => {
          set({ categoryNavOpen: open });
        },

        setVisibleItems: (count) => {
          set({ visibleItems: count });
        },

        setCurrentPage: (page) => {
          set({ currentPage: page });
        },

        setItemsPerPage: (count) => {
          set({ itemsPerPage: count });
        },

        // Tracking actions
        setOrderSource: (source) => {
          set({ orderSource: source });
        },

        // Order actions
        submitOrder: () => {
          const { cart, orderDetails } = get();
          const generatedId = `12${Math.floor(Math.random() * 1000)}`;

          set({
            orderId: generatedId,
            sidebarOpen: false,
            categoryNavOpen: false,
          });

          console.log("Order submitted:", {
            cart,
            orderDetails,
            orderId: generatedId,
          });
          return generatedId;
        },

        resetOrder: () => {
          set({
            cart: [],
            orderDetails: {
              tableNumber: "",
              name: "",
              phone: "",
              email: "",
            },
            orderId: null,
            sidebarOpen: false,
            categoryNavOpen: false,
            searchTerm: "",
            visibleItems: 20,
            activeCategory: "all",
            itemsPerPage: 8,
            currentPage: 1,
            orderSource: "",
          });
        },

        // Utility functions
        getTotalItems: () => {
          const { cart } = get();
          return cart.reduce((total, item) => total + item.quantity, 0);
        },

        getTotalPrice: () => {
          const { cart } = get();
          return cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0,
          );
        },

        // Cart validation helper
        validateCart: (menuData) => {
          const { cart } = get();
          if (
            !menuData ||
            Object.keys(menuData).length === 0 ||
            !cart ||
            cart.length === 0
          ) {
            return;
          }

          const availableItemIds = new Set();
          Object.values(menuData).forEach((categoryItems) => {
            if (Array.isArray(categoryItems)) {
              categoryItems.forEach((item) => {
                if (item.id && item.isAvailable !== false) {
                  availableItemIds.add(item.id);
                }
              });
            }
          });

          const validCartItems = cart.filter((cartItem) => {
            const isValid = availableItemIds.has(cartItem.id);
            if (!isValid) {
              console.log(
                `Removing unavailable item from cart: ${cartItem.name} (ID: ${cartItem.id})`,
              );
            }
            return isValid;
          });

          if (validCartItems.length !== cart.length) {
            console.log(
              `Cart validation: Removed ${cart.length - validCartItems.length} unavailable items`,
            );
            set({ cart: validCartItems });
          }
        },

        // Menu data actions
        loadMenuData: async () => {
          set({ isMenuLoading: true, menuError: null });

          try {
            const { menuData, categoryDisplayNames, isUsingFallback } =
              await MenuService.fetchMenuData();

            set({
              menuData,
              categoryDisplayNames,
              isMenuLoading: false,
              menuError: null,
              isUsingFallbackData: isUsingFallback || false,
            });

            get().validateCart(menuData);
          } catch (error) {
            console.error("Failed to load menu data:", error);
            set({
              isMenuLoading: false,
              menuError:
                "Unable to load menu data. Please check your internet connection and try again.",
              isUsingFallbackData: false,
            });
          }
        },

        setMenuData: (menuData, categoryDisplayNames) => {
          set({ menuData, categoryDisplayNames });
          get().validateCart(menuData);
        },
      }),
);
