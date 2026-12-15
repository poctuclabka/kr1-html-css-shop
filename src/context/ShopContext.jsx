import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
const FAVORITES_KEY = 'lhp-favorites-v1';
const PROFILE_KEY = 'lhp-profile-v1';
const ORDERS_KEY = 'lhp-orders-v1';
const PROMO_KEY = 'lhp-promo-v1';
const BONUS_KEY = 'lhp-bonus-v1';
const BONUS_HISTORY_KEY = 'lhp-bonus-history-v1';
const USE_BONUSES_KEY = 'lhp-use-bonuses-v1';
const CHAT_KEY = 'lhp-chat-v1';

export const BONUS_RATE = 0.05;
export const BONUS_MAX_SHARE = 0.5;
export const WELCOME_BONUS = 500;

export const PROMO_CODES = {
  LAPKI10: {
    code: 'LAPKI10',
    type: 'percent',
    value: 10,
    min: 0,
    title: '−10% на весь заказ',
  },
  PETS500: {
    code: 'PETS500',
    type: 'fixed',
    value: 500,
    min: 3000,
    title: '−500 ₽ при заказе от 3 000 ₽',
  },
  DOBRO15: {
    code: 'DOBRO15',
    type: 'percent',
    value: 15,
    min: 5000,
    title: '−15% при заказе от 5 000 ₽',
  },
};

const DEFAULT_PROFILE = {
  name: '',
  phone: '',
  email: '',
  birthday: '',
};

const WELCOME_MESSAGE = {
  id: 'welcome',
  from: 'bot',
  text: 'Здравствуйте! Я помощник зоомагазина «Лапки и Хвосты». Помогу с заказом, доставкой и выбором товара.',
  time: null,
};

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

function normalizeProfile(value) {
  if (!value || typeof value !== 'object') return { ...DEFAULT_PROFILE };
  return {
    name: String(value.name || ''),
    phone: String(value.phone || ''),
    email: String(value.email || ''),
    birthday: String(value.birthday || ''),
  };
}

function normalizeOrders(value) {
  return Array.isArray(value) ? value.filter((order) => order && order.number) : [];
}

function chatReply(text) {
  const query = text.toLowerCase();
  if (/достав|курьер|самовывоз|пвз/.test(query)) {
    return 'Доставка по Москве — 299 ₽, бесплатно от 3 000 ₽. В Санкт-Петербург — 399 ₽, бесплатно от 5 000 ₽. В другие города — от 499 ₽. Способ и город можно выбрать в корзине.';
  }
  if (/заказ|оформ|оплат|корзин/.test(query)) {
    return 'Добавьте товары в корзину, выберите доставку и перейдите к оформлению. После подтверждения мы позвоним в течение 15 минут. Оплатить можно картой, наличными или по счёту.';
  }
  if (/корм|питан|выбор|подбор/.test(query)) {
    return 'Для подбора корма учитывайте вид питомца, возраст и образ жизни. В каталоге есть фильтры по животному и категории, а на странице товара — состав и характеристики.';
  }
  if (/бонус|промокод|скидк/.test(query)) {
    return 'Промокоды: LAPKI10 — −10%, PETS500 — −500 ₽ от 3 000 ₽, DOBRO15 — −15% от 5 000 ₽. Бонусами можно оплатить до 50% суммы товаров, а за заказ начисляется 5% бонусов.';
  }
  if (/аквариум|рыб|попуга|птиц|хомяк|грызун/.test(query)) {
    return 'У нас есть товары для кошек, собак, грызунов, птиц и рыб. Откройте каталог и выберите нужного питомца — фильтры сразу покажут подходящие товары.';
  }
  if (/привет|здравств|добрый/.test(query)) {
    return 'Здравствуйте! Чем помочь? Можете спросить про доставку, оформление заказа, корма или промокоды.';
  }
  return 'Я пока учусь, но могу подсказать про доставку, оформление заказа, подбор корма, промокоды и бонусы. Напишите, что вас интересует.';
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
    const city = CITIES.some((item) => item.id === saved.city) ? saved.city : 'moscow';
    const method = METHODS.some((item) => item.id === saved.method)
      ? saved.method
      : 'courier';
    return {
      city,
      method: city !== 'moscow' && method === 'pickup' ? 'courier' : method,
    };
  });
  const [recent, setRecent] = useState(() => {
    const saved = readStorage(RECENT_KEY, []);
    if (!Array.isArray(saved)) return [];
    return saved.filter((slug) => productBySlug.has(slug)).slice(0, 4);
  });
  const [favorites, setFavorites] = useState(() => {
    const saved = readStorage(FAVORITES_KEY, []);
    if (!Array.isArray(saved)) return [];
    return [...new Set(saved)].filter((slug) => productBySlug.has(slug));
  });
  const [profile, setProfile] = useState(() =>
    normalizeProfile(readStorage(PROFILE_KEY, DEFAULT_PROFILE)),
  );
  const [orders, setOrders] = useState(() =>
    normalizeOrders(readStorage(ORDERS_KEY, [])),
  );
  const [promoCode, setPromoCode] = useState(() => {
    const saved = readStorage(PROMO_KEY, null);
    return saved && PROMO_CODES[saved] ? saved : null;
  });
  const [useBonuses, setUseBonuses] = useState(
    () => Boolean(readStorage(USE_BONUSES_KEY, false)),
  );
  const [bonusBalance, setBonusBalance] = useState(() => {
    const saved = Number(readStorage(BONUS_KEY, WELCOME_BONUS));
    return Number.isFinite(saved) && saved >= 0 ? Math.round(saved) : WELCOME_BONUS;
  });
  const [bonusHistory, setBonusHistory] = useState(() => {
    const saved = readStorage(BONUS_HISTORY_KEY, null);
    if (Array.isArray(saved)) return saved;
    return [
      {
        id: 'welcome',
        date: new Date().toISOString(),
        amount: WELCOME_BONUS,
        reason: 'Приветственный бонус',
      },
    ];
  });
  const [chatMessages, setChatMessages] = useState(() => {
    const saved = readStorage(CHAT_KEY, []);
    if (!Array.isArray(saved) || !saved.length) {
      return [{ ...WELCOME_MESSAGE, time: new Date().toISOString() }];
    }
    return saved.slice(-40);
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
  const chatId = useRef(0);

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
    writeStorage(FAVORITES_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(PROFILE_KEY, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(ORDERS_KEY, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(PROMO_KEY, promoCode);
  }, [promoCode]);

  useEffect(() => {
    writeStorage(USE_BONUSES_KEY, useBonuses);
  }, [useBonuses]);

  useEffect(() => {
    writeStorage(BONUS_KEY, bonusBalance);
  }, [bonusBalance]);

  useEffect(() => {
    writeStorage(BONUS_HISTORY_KEY, bonusHistory);
  }, [bonusHistory]);

  useEffect(() => {
    writeStorage(CHAT_KEY, chatMessages);
  }, [chatMessages]);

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

  useEffect(() => {
    if (!cart.length && (promoCode || useBonuses)) {
      setPromoCode(null);
      setUseBonuses(false);
    }
  }, [cart.length, promoCode, useBonuses]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const promo = promoCode ? PROMO_CODES[promoCode] : null;
  const promoEligible = Boolean(
    promo && subtotal > 0 && (!promo.min || subtotal >= promo.min),
  );
  const promoDiscount = promoEligible
    ? promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(subtotal, promo.value)
    : 0;
  const maxBonus = Math.floor(Math.max(0, subtotal - promoDiscount) * BONUS_MAX_SHARE);
  const bonusUsed = useBonuses ? Math.min(bonusBalance, maxBonus) : 0;
  const payable = Math.max(0, subtotal - promoDiscount - bonusUsed);
  const deliveryInfo = getDeliveryInfo(delivery.city, delivery.method, subtotal);
  const total = payable + deliveryInfo.cost;
  const bonusEarned = Math.round(payable * BONUS_RATE);
  const recentProducts = recent
    .map((slug) => productBySlug.get(slug))
    .filter(Boolean);
  const favoriteProducts = favorites
    .map((slug) => productBySlug.get(slug))
    .filter(Boolean);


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
    setPromoCode(null);
    setUseBonuses(false);
    showToast('Корзина очищена', 'info');
  }, [showToast]);

  const addRecent = useCallback((slug) => {
    if (!productBySlug.has(slug)) return;
    setRecent((items) => [slug, ...items.filter((item) => item !== slug)].slice(0, 4));
  }, []);

  const toggleFavorite = useCallback(
    (slug) => {
      if (!productBySlug.has(slug)) return;
      const exists = favorites.includes(slug);
      setFavorites((items) =>
        exists ? items.filter((item) => item !== slug) : [...items, slug],
      );
      showToast(
        exists ? 'Товар удалён из избранного' : 'Товар добавлен в избранное',
        exists ? 'info' : 'success',
      );
    },
    [favorites, showToast],
  );

  const updateProfile = useCallback((patch) => {
    setProfile((current) => normalizeProfile({ ...current, ...patch }));
  }, []);

  const applyPromo = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim().toUpperCase();
      const def = PROMO_CODES[code];
      if (!def) {
        showToast('Промокод не найден', 'danger');
        return false;
      }
      if (!cart.length) {
        showToast('Сначала добавьте товары в корзину', 'danger');
        return false;
      }
      if (def.min && subtotal < def.min) {
        showToast(`Промокод действует при заказе от ${formatPrice(def.min)}`, 'danger');
        return false;
      }
      setPromoCode(code);
      showToast(`Промокод ${code} применён`);
      return true;
    },
    [cart.length, subtotal, showToast],
  );

  const removePromo = useCallback(() => {
    setPromoCode(null);
    showToast('Промокод удалён', 'info');
  }, [showToast]);

  const toggleBonuses = useCallback(
    (value) => {
      if (value && bonusBalance <= 0) {
        showToast('У вас пока нет бонусов', 'danger');
        return;
      }
      if (value && !cart.length) {
        showToast('Сначала добавьте товары в корзину', 'danger');
        return;
      }
      setUseBonuses(Boolean(value));
    },
    [bonusBalance, cart.length, showToast],
  );

  const placeOrder = useCallback(
    (details) => {
      const number = `LHP-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const order = {
        number,
        createdAt: new Date().toISOString(),
        items: cart.map((item) => ({ ...item })),
        customer: {
          name: details.name,
          phone: details.phone,
          email: details.email,
          address: details.address,
        },
        delivery: {
          city: delivery.city,
          method: delivery.method,
          label: deliveryInfo.method.label,
          cost: deliveryInfo.cost,
          address: details.address,
          date: details.date,
          time: details.time,
        },
        payment: details.payment,
        comment: details.comment,
        subtotal,
        promoCode: promoCode || null,
        promoDiscount,
        bonusUsed,
        bonusEarned,
        total,
        status: 'Принят',
      };
      setOrders((items) => [order, ...items].slice(0, 30));
      setBonusBalance((current) => Math.max(0, current - bonusUsed + bonusEarned));
      const historyEntries = [];
      if (bonusUsed > 0) {
        historyEntries.push({
          id: `${number}-used`,
          date: order.createdAt,
          amount: -bonusUsed,
          reason: `Оплата заказа ${number}`,
        });
      }
      if (bonusEarned > 0) {
        historyEntries.push({
          id: `${number}-earned`,
          date: order.createdAt,
          amount: bonusEarned,
          reason: `Начисление за заказ ${number}`,
        });
      }
      if (historyEntries.length) {
        setBonusHistory((items) => [...historyEntries, ...items].slice(0, 60));
      }
      setCart([]);
      setPromoCode(null);
      setUseBonuses(false);
      return order;
    },
    [
      cart,
      delivery,
      deliveryInfo,
      subtotal,
      promoCode,
      promoDiscount,
      bonusUsed,
      bonusEarned,
      total,
    ],
  );

  const sendChatMessage = useCallback((rawText) => {
    const text = String(rawText || '').trim();
    if (!text) return;
    const now = new Date().toISOString();
    const id = `${Date.now()}-user-${chatId.current + 1}`;
    chatId.current += 1;
    setChatMessages((items) => [
      ...items,
      { id, from: 'user', text, time: now },
    ]);
    window.setTimeout(() => {
      const botId = `${Date.now()}-bot-${chatId.current + 1}`;
      chatId.current += 1;
      setChatMessages((items) => [
        ...items,
        { id: botId, from: 'bot', text: chatReply(text), time: new Date().toISOString() },
      ]);
    }, 450);
  }, []);

  const clearChat = useCallback(() => {
    setChatMessages([{ ...WELCOME_MESSAGE, time: new Date().toISOString() }]);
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


  const value = {
    cart,
    cartCount,
    subtotal,
    total,
    payable,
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
    favorites,
    favoriteProducts,
    toggleFavorite,
    profile,
    updateProfile,
    orders,
    promo,
    promoCode,
    promoDiscount,
    applyPromo,
    removePromo,
    useBonuses,
    toggleBonuses,
    bonusBalance,
    bonusUsed,
    maxBonus,
    bonusEarned,
    bonusHistory,
    placeOrder,
    chatMessages,
    sendChatMessage,
    clearChat,
    charity,
    charityGoal,
    donate,
    theme,
    toggleTheme,
    toasts,
    showToast,
    dismissToast,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used inside ShopProvider');
  }
  return context;
}
