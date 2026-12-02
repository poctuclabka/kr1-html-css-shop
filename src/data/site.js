import seed from './seed.json';

const catalogOrder = [
  'cat-food-murlyka',
  'cat-bed-cloud',
  'cat-toy-feather',
  'dog-food-friend',
  'dog-toys-set',
  'dog-bed-ortho',
  'bird-food-grain',
  'bird-cage-comfort',
  'fish-food-flakes',
  'fish-aquarium-60',
  'rodent-food-grain',
  'rodent-wheel',
];

const typeKeys = {
  'Корма': 'food',
  'Игрушки': 'toys',
  'Лежанки и домики': 'comfort',
  'Клетки и аквариумы': 'cages',
  'Уход и аксессуары': 'care',
};

const productMap = new Map(seed.products.map((product) => [product.slug, product]));

export const products = catalogOrder
  .map((slug) => productMap.get(slug))
  .filter(Boolean)
  .map((product) => ({
    ...product,
    typeKey: typeKeys[product.type] || 'other',
    image: product.image || 'images/placeholder-product.jpg',
  }));

export const productBySlug = new Map(products.map((product) => [product.slug, product]));

export const popularProducts = [
  'cat-food-murlyka',
  'dog-food-friend',
  'dog-bed-ortho',
  'fish-aquarium-60',
].map((slug) => productBySlug.get(slug));

export const categories = [
  { value: 'all', label: 'Все питомцы', emoji: '🐾' },
  { value: 'cats', label: 'Кошки', emoji: '🐱' },
  { value: 'dogs', label: 'Собаки', emoji: '🐶' },
  { value: 'rodents', label: 'Грызуны', emoji: '🐹' },
  { value: 'birds', label: 'Птицы', emoji: '🦜' },
  { value: 'fish', label: 'Рыбы', emoji: '🐠' },
];

export const productTypes = [
  { value: 'all', label: 'Все категории' },
  { value: 'food', label: 'Корма' },
  { value: 'toys', label: 'Игрушки' },
  { value: 'comfort', label: 'Лежанки и домики' },
  { value: 'cages', label: 'Клетки и аквариумы' },
  { value: 'care', label: 'Уход и аксессуары' },
];

export const articles = seed.articles.map((article) => ({
  ...article,
  href: `/stories/${article.slug}`,
}));

export const stories = seed.stories;

export const storyBySlug = new Map(stories.map((story) => [story.slug, story]));

export const faqs = seed.faqs;

export const slides = [
  {
    category: 'Кошки',
    title: 'Новинки для усатых хозяев дома',
    text: 'Лежанки-облака, дразнилки и корма с индейкой — всё, чтобы кот чувствовал себя королём квартиры.',
    image: 'images/cat.webp',
    href: '/catalog?category=cats',
    cta: 'Выбрать для кошки',
  },
  {
    category: 'Собаки',
    title: 'Больше прогулок, меньше скуки',
    text: 'Наборы игрушек, ортопедические лежанки и корма для активных собак средних пород.',
    image: 'images/dog.webp',
    href: '/catalog?category=dogs',
    cta: 'Выбрать для собаки',
  },
  {
    category: 'Птицы и грызуны',
    title: 'Маленькие питомцы — большая забота',
    text: 'Зерновые смеси, клетки с жёрдочками и бесшумные колёса для тех, кто никогда не сидит на месте.',
    image: 'images/birds.webp',
    href: '/catalog?category=birds',
    cta: 'Смотреть товары',
  },
];

export const charityGoal = 40000;

export const contacts = {
  phone: '+7 (999) 346-78-91',
  phoneHref: 'tel:+79993467891',
  email: 'hello@lapki-hvosty.ru',
  address: 'г. Москва, ул. Кошачья, д. 12',
  hours: 'Пн–Пт 10:00–20:00, Сб–Вс 10:00–18:00',
};

export const productImageBySlug = new Map(
  products.map((product) => [product.slug, product.image]),
);

export function imageUrl(path) {
  if (!path) return `${import.meta.env.BASE_URL}images/placeholder-product.jpg`;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`;
}

export function formatPrice(value) {
  return `${new Intl.NumberFormat('ru-RU').format(Number(value) || 0)}\u00a0₽`;
}

export function plural(count, one, few, many) {
  const value = Math.abs(Number(count)) % 100;
  const last = value % 10;
  if (value > 10 && value < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function reviewsLabel(count) {
  return `${count} ${plural(count, 'отзыв', 'отзыва', 'отзывов')}`;
}

export function productsLabel(count) {
  return `${count} ${plural(count, 'товар', 'товара', 'товаров')}`;
}

export function starsFor(rating) {
  const full = Math.round(Number(rating) || 0);
  return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
}

export function productBadge(product) {
  if (product.badges.includes('Хит продаж')) {
    return { text: 'Хит продаж', className: 'badge-soft--hit' };
  }
  if (product.badges.includes('Новинка')) {
    return { text: 'Новинка', className: 'badge-soft--new' };
  }
  if (product.oldPrice > 0) {
    return { text: 'Скидка', className: 'badge-soft--sale' };
  }
  return null;
}

export function discountLabel(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return '';
  return `−${Math.round(100 - (product.price / product.oldPrice) * 100)}%`;
}
