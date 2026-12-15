import { Link } from 'react-router-dom';
import { formatPrice, imageUrl, productBadge, discountLabel } from '../data/site.js';
import { useShop } from '../context/ShopContext.jsx';

export default function ProductCard({ product, columnClass = 'col-12 col-sm-6 col-xl-4' }) {
  const { addToCart, favorites, toggleFavorite } = useShop();
  if (!product) return null;
  const badge = productBadge(product);
  const discount = discountLabel(product);
  const isFavorite = favorites.includes(product.slug);

  return (
    <div className={columnClass}>
      <article className="product-card">
        <Link className="product-card__media" to={`/product/${product.slug}`}>
          <img
            src={imageUrl(product.image)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width="640"
            height="480"
          />
          <div className="product-card__badges">
            {badge && <span className={`badge-soft ${badge.className}`}>{badge.text}</span>}
            {discount && <span className="badge-soft badge-soft--sale">{discount}</span>}
          </div>
          {!product.inStock && <span className="product-card__out">Нет в наличии</span>}
        </Link>
        <button
          type="button"
          className={`product-card__favorite${isFavorite ? ' is-active' : ''}`}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Убрать «${product.name}» из избранного` : `Добавить «${product.name}» в избранное`}
          title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
          onClick={() => toggleFavorite(product.slug)}
        >
          <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
        </button>
        <div className="product-card__body">
          <div className="product-card__meta">
            <span>{product.category}</span>
            <span>{product.type}</span>
          </div>
          <h3 className="product-card__title">
            <Link to={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <p className="product-card__description">{product.shortDescription || product.description}</p>
          <div className="rating">
            <span
              className="rating__stars"
              role="img"
              aria-label={`Рейтинг ${product.rating} из 5`}
            >
              ★★★★★
            </span>
            <span className="rating__value">{product.rating.toFixed(1)}</span>
            <span>({product.reviews.length})</span>
          </div>
          <div className="product-card__footer">
            <div className="product-card__price">
              <strong>{formatPrice(product.price)}</strong>
              {product.oldPrice > 0 && <s>{formatPrice(product.oldPrice)}</s>}
            </div>
            <button
              type="button"
              className="product-card__add"
              onClick={() => addToCart(product)}
              disabled={!product.inStock}
              aria-label={`Добавить «${product.name}» в корзину`}
              title={product.inStock ? 'Добавить в корзину' : 'Нет в наличии'}
            >
              {product.inStock ? '+' : '×'}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
