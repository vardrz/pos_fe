import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],

            addToCart: (product, variant = null, qty = 1) => {
                const { items } = get();
                const variantKey = variant?.ID ?? (variant ? variant.name : 'base');
                const maxStock = (variant && typeof variant.stock === 'number')
                    ? variant.stock
                    : (typeof product.stock === 'number' ? product.stock : Infinity);

                const existingItemIndex = items.findIndex(
                    (item) => item.product.ID === product.ID && item.variantKey === variantKey
                );

                if (existingItemIndex > -1) {
                    const newItems = [...items];
                    const currentQty = newItems[existingItemIndex].qty;
                    const nextQty = Math.min(currentQty + qty, maxStock);
                    newItems[existingItemIndex].qty = nextQty;
                    set({ items: newItems });
                } else {
                    const price = variant ? variant.price : product.default_price;
                    const initialQty = Math.min(qty, maxStock);
                    if (initialQty <= 0) return;
                    set({
                        items: [
                            ...items,
                            {
                                product,
                                variant,
                                variantKey,
                                qty: initialQty,
                                price
                            }
                        ]
                    });
                }
            },

            removeFromCart: (index) => {
                set((state) => ({
                    items: state.items.filter((_, i) => i !== index),
                }));
            },

            updateQty: (index, qty) => {
                if (qty <= 0) {
                    get().removeFromCart(index);
                    return;
                }
                set((state) => {
                    const newItems = [...state.items];
                    const item = newItems[index];
                    const maxStock = item.variant && typeof item.variant.stock === 'number'
                        ? item.variant.stock
                        : (typeof item.product.stock === 'number' ? item.product.stock : Infinity);
                    newItems[index].qty = Math.min(qty, maxStock);
                    return { items: newItems };
                });
            },

            clearCart: () => set({ items: [] }),

            // Computed totals could be derived in components or here
        }),
        {
            name: 'pos-cart-storage',
        }
    )
);

export default useCartStore;
