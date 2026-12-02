import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  categories,
  productTypes,
  products,
  productsLabel,
} from '../data/site.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const sortOptions = [
  { value: 'popular', label: 'Сначала популярные' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'rating', label: 'По рейтингу' },
];

function priceValue(value) {
  return value === '' ? null : Number(value);
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCategory = searchParams.get('category') || 'all';
  const [category, setCategory] = useState(
    categories.some((item) => item.value === queryCategory) ? queryCategory : 'all',
  );
  const [type, setType] = useState('all');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [onlyStock, setOnlyStock] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const { recentProducts } = useShop();

  useEffect(() => {
    setCategory(
      categories.some((item) => item.value === queryCategory) ? queryCategory : 'all',
    );
  }, [queryCategory]);

  const updateCategory = (value) => {
    setCategory(value);
    if (value === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ category: value }, { replace: true });
    }
  };

  const resetFilters = () => {
    setCategory('all');
    setType('all');
    setPriceMin('');
    setPriceMax('');
    setOnlyStock(false);
    setSearch('');
    setSort('popular');
    setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    const min = priceValue(priceMin);
    const max = priceValue(priceMax);
    const term = search.trim().toLowerCase();

    const result = products.filter((product) => {
      if (category !== 'all' && product.categorySlug !== category) return false;
      if (type !== 'all' && product.typeKey !== type) return false;
      if (onlyStock && !product.inStock) return false;
      if (min !== null && product.price < min) return false;
      if (max !== null && product.price > max) return false;
      if (term) {
        const haystack = `${product.name} ${product.category} ${product.type} ${product.description}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      const aHit = a.badges.includes('Хит продаж') ? 1 : 0;
      const bHit = b.badges.includes('Хит продаж') ? 1 : 0;
      if (aHit !== bHit) return bHit - aHit;
      if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
      return b.rating - a.rating;
    });
  }, [category, type, priceMin, priceMax, onlyStock, search, sort]);

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Каталог</li>
          </ol>
        </nav>
        <h1 className="page-title">Каталог товаров</h1>
        <p className="page-subtitle">
          Всё для питомцев в одном месте: фильтруйте по виду животного, категории и цене.
          Не нашли нужное — позвоните, поможем подобрать.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-3">
          <div className="catalog-filters">
            <form className="filter-card" onSubmit={(event) => event.preventDefault()}>
              <fieldset>
                <legend className="filter-title">Питомец</legend>
                <div className="filter-options">
                  {categories.map((item) => (
                    <label className="filter-option" key={item.value}>
                      <input
                        type="radio"
                        name="category"
                        value={item.value}
                        checked={category === item.value}
                        onChange={() => updateCategory(item.value)}
                      />
                      <span>{item.emoji} {item.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-3">
                <label className="filter-title d-block" htmlFor="filter-type">
                  Категория товара
                </label>
                <select
                  className="form-select"
                  id="filter-type"
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                >
                  {productTypes.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>

              <div className="mt-3">
                <span className="filter-title d-block">Цена, ₽</span>
                <div className="filter-price">
                  <label className="visually-hidden" htmlFor="filter-price-min">Минимальная цена</label>
                  <input
                    className="form-control"
                    id="filter-price-min"
                    type="number"
                    min="0"
                    placeholder="от"
                    value={priceMin}
                    onChange={(event) => setPriceMin(event.target.value)}
                  />
                  <label className="visually-hidden" htmlFor="filter-price-max">Максимальная цена</label>
                  <input
                    className="form-control"
                    id="filter-price-max"
                    type="number"
                    min="0"
                    placeholder="до"
                    value={priceMax}
                    onChange={(event) => setPriceMax(event.target.value)}
                  />
                </div>
              </div>

              <div className="form-check mt-3">
                <input
                  className="form-check-input"
                  id="filter-stock"
                  type="checkbox"
                  checked={onlyStock}
                  onChange={(event) => setOnlyStock(event.target.checked)}
                />
                <label className="form-check-label" htmlFor="filter-stock">
                  Только в наличии
                </label>
              </div>

              <button
                type="button"
                className="btn btn-outline-secondary filter-reset"
                onClick={resetFilters}
              >
                Сбросить фильтры
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-9">
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__search">
              <label className="visually-hidden" htmlFor="catalog-search">Поиск по каталогу</label>
              <div className="input-group">
                <span className="input-group-text" aria-hidden="true">🔍</span>
                <input
                  className="form-control"
                  id="catalog-search"
                  type="search"
                  placeholder="Найти корм, игрушку, лежанку…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="catalog-toolbar__sort">
              <label className="visually-hidden" htmlFor="catalog-sort">Сортировка товаров</label>
              <select
                className="form-select"
                id="catalog-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                {sortOptions.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </div>
            <span className="catalog-toolbar__count" aria-live="polite">
              {productsLabel(filtered.length)}
            </span>
          </div>

          {filtered.length > 0 ? (
            <div className="row g-4">
              {filtered.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state__icon" aria-hidden="true">🔎</span>
              <h2>Ничего не нашлось</h2>
              <p>Попробуйте изменить фильтры или поисковый запрос.</p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </div>
      </div>

      {recentProducts.length > 0 && (
        <section className="section" aria-labelledby="recent-title">
          <div className="section-heading">
            <div className="section-heading__text">
              <span className="section-eyebrow">Вы недавно смотрели</span>
              <h2 className="section-title" id="recent-title">Недавно просмотренные</h2>
            </div>
          </div>
          <div className="row g-4">
            {recentProducts.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                columnClass="col-12 col-sm-6 col-lg-3"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
