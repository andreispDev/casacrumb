import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSettings } from "../lib/api/settings";
import { DEFAULT_SETTINGS } from "../lib/seed";
import { track } from "../lib/api/analytics";
import { deliveryQuote } from "../lib/zones";
import { productImage } from "../lib/api/products";
import { checkDiscount, discountAmount, discountProblem } from "../lib/api/discounts";

const StoreContext = createContext(null);
const CART_KEY = "casacrumb:cart";
const TOWN_KEY = "casacrumb:town";
const CODE_KEY = "casacrumb:discount";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]").map((i) => ({ ...i, image_url: productImage(i.image_url) }));
  } catch {
    return [];
  }
}

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [cart, setCart] = useState(loadCart);
  const [isCartOpen, setCartOpen] = useState(false);
  const [town, setTownState] = useState(() => {
    try {
      return localStorage.getItem(TOWN_KEY) || "";
    } catch {
      return "";
    }
  });
  const [discount, setDiscountState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CODE_KEY) || "null");
    } catch {
      return null;
    }
  });
  const setDiscount = (d) => {
    setDiscountState(d);
    try {
      if (d) localStorage.setItem(CODE_KEY, JSON.stringify(d));
      else localStorage.removeItem(CODE_KEY);
    } catch {
      /* ignore */
    }
  };
  const setTown = (t) => {
    setTownState(t || "");
    try {
      localStorage.setItem(TOWN_KEY, t || "");
    } catch {
      /* ignore */
    }
  };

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
    const minCookies = Number(settings.min_order_cookies ?? 6);
    const cookiesShort = Math.max(0, minCookies - count);
    const subtotal = cart.reduce((n, i) => n + i.price * i.quantity, 0);
    // Delivery depends on the town; until one is chosen the fee is unknown (null).
    const delivery = cart.length ? deliveryQuote({ town, subtotal, settings }) : { fee: 0 };
    const deliveryFee = delivery.fee ?? 0;
    // A code stays applied but only counts while the bag meets its minimum.
    const discountIssue = discount ? discountProblem(discount, subtotal) : null;
    const discountOff = discount && !discountIssue ? discountAmount(discount, subtotal) : 0;

    return {
      settings,
      cart,
      count,
      minCookies,
      cookiesShort,
      subtotal,
      town,
      setTown,
      delivery,
      deliveryFee,
      discount,
      discountIssue,
      discountOff,
      async applyDiscount(code) {
        const d = await checkDiscount(code, subtotal);
        setDiscount(d);
        track("discount_applied", { code: d.code });
        return d;
      },
      removeDiscount: () => setDiscount(null),
      total: subtotal - discountOff + deliveryFee,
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
        setDiscount(null);
      },
    };
  }, [cart, settings, isCartOpen, town, discount]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
