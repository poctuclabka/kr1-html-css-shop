import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  charityGoal,
  formatPrice,
  productBySlug,
  productImageBySlug,
} from '../data/site.js';

const CART_KEY = 'lhp-cart-v2';
const DELIVERY_KEY = 'lhp-delivery-v1';
const RECENT_KEY = 'lhp-recent-v2';
const THEME_KEY = 'lhp-theme';
const CHARITY_KEY = 'lhp-charity-donated';

export const CITIES = [
  { id: 'moscow', label: 'Москва', base: 299, freeFrom: 3000 },
  { id: 'spb', label: 'Санкт-Петербург', base: 399, freeFrom: 5000 },
  { id: 'russia', label: 'Другой город', base: 499, freeFrom: null },
];

export const METHODS = [
  { id: 'courier', label: 'Курьером до двери', extra: 0 },
  { id: 'pvz', label: 'Пункт выдачи', extra: 150 },
  { id: 'pickup', label: 'Самовывоз из магазина', extra: 0 },
];

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* приватный режим: данные проживут до перезагрузки */
  }
}

function clampQuantity(value) {
  return Math.min(99, Math.max(1, Math.round(Number(value) || 1)));
}

function normalizeCart(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item && item.slug && Number(item.price) > 0)
    .map((item) => ({
      slug: String(item.slug),
      name: String(item.name || 'Товар'),
      price: Number(item.price) || 0,
      image:
        productImageBySlug.get(String(item.slug)) ||
        String(item.image || 'images/placeholder-product.jpg'),
      category: String(item.category || ''),
      type: String(item.type || ''),
      qty: clampQuantity(item.qty),
    }));
}

export function getDeliveryInfo(cityId, methodId, subtotal) {
  const city = CITIES.find((item) => item.id === cityId) || CITIES[0];
  const method = METHODS.find((item) => item.id === methodId) || METHODS[0];
  if (method.id === 'pickup') {
    return { cost: 0, freeFrom: 0, remaining: 0, method, city, free: true };
  }
  const extra = Number(method.extra) || 0;
  const base = city.base + extra;
  if (city.freeFrom && subtotal >= city.freeFrom) {
    return { cost: 0, freeFrom: city.freeFrom, remaining: 0, method, city, free: true };
  }
  const remaining = city.freeFrom ? Math.max(0, city.freeFrom - subtotal) : 0;
  return { cost: base, freeFrom: city.freeFrom, remaining, method, city, free: false };
}

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => normalizeCart(readStorage(CART_KEY, [])));
  const [delivery, setDelivery] = useState(() => {
    const saved = readStorage(DELIVERY_KEY, {});
    return {
      city: CITIES.some((item) => item.id === saved.city) ? saved.city : 'moscow',
      method: METHODS.some((item) => item.id === saved.method)
        ? saved.method
        : 'courier',
    };
  });
  const [recent, setRecent] = useState(() => {
    const saved = readStorage(RECENT_KEY, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter((slug) => productBySlug.has(slug)).slice(0, 4);
  });
  const [charity, setCharity] = useState(() => {
    const saved = Number(readStorage(CHARITY_KEY, 23500));
    return Number.isFinite(saved) && saved >= 0 ? Math.min(saved, charityGoal) : 23500;
  });
  const [theme, setTheme] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (error) {
      /* ignore */
    }
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  });
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    writeStorage(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(DELIVERY_KEY, delivery);
  }, [delivery]);

  useEffect(() => {
    writeStorage(RECENT_KEY, recent);
  }, [recent]);

  useEffect(() => {
    writeStorage(CHARITY_KEY, charity);
  }, [charity]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* ignore */
    }
  }, [theme]);

  const dismissToast = useCallback((id) => {
    setToasts((items) => items.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = toastId.current + 1;
      toastId.current = id;
      setToasts((items) => [...items, { id, message, type }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  const addToCart = useCallback(
    (productOrSlug, quantity = 1) => {
      const product =
        typeof productOrSlug === 'string'
          ? productBySlug.get(productOrSlug)
          : productOrSlug;
      if (!product) return;
      const qty = clampQuantity(quantity);
      setCart((items) => {
        const existing = items.find((item) => item.slug === product.slug);
        if (existing) {
          return items.map((item) =>
            item.slug === product.slug
              ? { ...item, qty: clampQuantity(item.qty + qty) }
              : item,
          );
        }
        return [
          ...items,
          {
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            type: product.type,
            qty,
          },
        ];
      });
      showToast(`«${product.name}» добавлен в корзину`);
    },
    [showToast],
  );

  const updateQuantity = useCallback((slug, quantity) => {
    setCart((items) =>
      items.map((item) =>
        item.slug === slug ? { ...item, qty: clampQuantity(quantity) } : item,
      ),
    );
  }, []);

  const removeFromCart = useCallback(
    (slug) => {
      setCart((items) => items.filter((item) => item.slug !== slug));
      showToast('Товар удалён из корзины', 'info');
    },
    [showToast],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    showToast('Корзина очищена', 'info');
  }, [showToast]);

  const addRecent = useCallback((slug) => {
    if (!productBySlug.has(slug)) return;
    setRecent((items) => [slug, ...items.filter((item) => item !== slug)].slice(0, 4));
  }, []);

  const donate = useCallback(
    (value) => {
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 100) {
        showToast('Введите сумму от 100 ₽', 'danger');
        return;
      }
      setCharity((current) => Math.min(charityGoal, current + Math.round(amount)));
      showToast(`Спасибо! Помощь на ${formatPrice(amount)} принята`);
    },
    [showToast],
  );

  const setCity = useCallback((city) => {
    setDelivery((current) => ({ ...current, city }));
  }, []);

  const setMethod = useCallback((method) => {
    setDelivery((current) => ({ ...current, method }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryInfo = getDeliveryInfo(delivery.city, delivery.method, subtotal);
  const total = subtotal + deliveryInfo.cost;
  const recentProducts = recent
    .map((slug) => productBySlug.get(slug))
    .filter(Boolean);

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      subtotal,
      total,
      delivery,
      deliveryInfo,
      setCity,
      setMethod,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      recentProducts,
      addRecent,
      charity,
      charityGoal,
      donate,
      theme,
      toggleTheme,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      cart,
      cartCount,
      subtotal,
      total,
      delivery,
      deliveryInfo,
      setCity,
      setMethod,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      recentProducts,
      addRecent,
      charity,
      donate,
      theme,
      toggleTheme,
      toasts,
      showToast,
      dismissToast,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used inside ShopProvider');
  }
  return context;
}
