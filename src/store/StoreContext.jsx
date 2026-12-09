import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSettings } from "../lib/api/settings";
import { DEFAULT_SETTINGS } from "../lib/seed";
import { track } from "../lib/api/analytics";

const StoreContext = createContext(null);
const CART_KEY = "casacrumb:cart";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [cart, setCart] = useState(loadCart);
  const [isCartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const value = useMemo(() => {
    const count = cart.reduce((n, i) => n + i.quantity, 0);
    const subtotal = cart.reduce((n, i) => n + i.price * i.quantity, 0);
    const deliveryFee =
      cart.length === 0 || subtotal >= Number(settings.free_delivery_min)
        ? 0
        : Number(settings.delivery_fee) || 0;

    return {
      settings,
      cart,
      count,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      isCartOpen,
      setCartOpen,
      addToCart(product, quantity = 1) {
        track("add_to_cart", { product_id: product.id, value: Number(product.price) * quantity });
        setCart((prev) => {
          const existing = prev.find((i) => i.product_id === product.id);
          if (existing) {
            return prev.map((i) =>
              i.product_id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
            );
          }
          return [
            ...prev,
            {
              product_id: product.id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              quantity,
            },
          ];
        });
      },
      setQuantity(productId, quantity) {
        setCart((prev) =>
          quantity <= 0
            ? prev.filter((i) => i.product_id !== productId)
            : prev.map((i) => (i.product_id === productId ? { ...i, quantity } : i)),
        );
      },
      removeFromCart(productId) {
        setCart((prev) => prev.filter((i) => i.product_id !== productId));
      },
      clearCart() {
        setCart([]);
      },
    };
  }, [cart, settings, isCartOpen]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
