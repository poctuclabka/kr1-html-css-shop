import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  formatPrice,
  imageUrl,
  productBySlug,
  reviewsLabel,
  starsFor,
} from '../data/site.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const categoryEmoji = {
  cats: '🐱',
  dogs: '🐶',
  rodents: '🐹',
  birds: '🦜',
  fish: '🐠',
};

function loadReviews(slug) {
  try {
    const saved = JSON.parse(localStorage.getItem(`lhp-reviews-${slug}`) || 'null');
    return Array.isArray(saved) ? saved : null;
  } catch (error) {
    return null;
  }
}

function saveReviews(slug, reviews) {
  try {
    localStorage.setItem(`lhp-reviews-${slug}`, JSON.stringify(reviews));
  } catch (error) {
    /* ignore */
  }
}

function Stars({ rating, label }) {
  return (
    <span className="rating__stars" role="img" aria-label={label || `Рейтинг ${rating} из 5`}>
      {starsFor(rating)}
    </span>
  );
}

function QuickOrderModal({ open, onClose, product, quantity }) {
  const { addToCart } = useShop();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    document.body.classList.add('modal-open');
    const timer = window.setTimeout(() => nameRef.current?.focus(), 50);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button, input, [href], select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('modal-open');
      window.clearTimeout(timer);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя — минимум 2 символа.';
    if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phone.trim())) {
      nextErrors.phone = 'Укажите телефон в формате +7 (999) 346-78-91.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    addToCart(product, quantity);
    onClose();
  };

  return (
    <div className="modal fade show d-block" role="dialog" aria-modal="true" aria-labelledby="quick-order-title">
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content" ref={dialogRef}>
          <div className="modal-header">
            <h2 className="modal-title h5" id="quick-order-title">Быстрый заказ</h2>
            <button type="button" className="btn-close" aria-label="Закрыть окно" onClick={onClose} />
          </div>
          <form onSubmit={submit} noValidate>
            <div className="modal-body">
              <p className="small text-muted">
                {product.name} — {formatPrice(product.price * quantity)}
              </p>
              <div className="mb-3">
                <label className="form-label" htmlFor="quick-name">Ваше имя</label>
                <input
                  className={`form-control${errors.name ? ' is-invalid' : ''}`}
                  id="quick-name"
                  ref={nameRef}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'quick-name-error' : undefined}
                />
                {errors.name && <div className="invalid-feedback d-block" id="quick-name-error">{errors.name}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="quick-phone">Телефон</label>
                <input
                  className={`form-control${errors.phone ? ' is-invalid' : ''}`}
                  id="quick-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+7 (999) 346-78-91"
                  autoComplete="tel"
                  required
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'quick-phone-error' : undefined}
                />
                {errors.phone && <div className="invalid-feedback d-block" id="quick-phone-error">{errors.phone}</div>}
              </div>
              <p className="small text-muted mb-0">Перезвоним в течение 15 минут и подтвердим заказ.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Отмена</button>
              <button type="submit" className="btn btn-primary">Заказать</button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" aria-hidden="true" onClick={onClose} />
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const product = productBySlug.get(slug);
  const { addToCart, addRecent, showToast, favorites, toggleFavorite } = useShop();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [quickOpen, setQuickOpen] = useState(false);
  const [reviews, setReviews] = useState(() => (product ? loadReviews(slug) || product.reviews : []));
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setReviews(loadReviews(slug) || product.reviews);
    setName('');
    setText('');
    setRating(5);
    setErrors({});
    addRecent(slug);
  }, [slug, product, addRecent]);

  if (!product) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Товар не найден</h1>
          <p>Возможно, ссылка устарела или товар больше не продаётся.</p>
          <Link className="btn btn-primary" to="/catalog">Перейти в каталог</Link>
        </div>
      </div>
    );
  }

  const isFavorite = favorites.includes(product.slug);
  const reviewAverage = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length
    : 0;
  const related = product.related
    .map((relatedSlug) => productBySlug.get(relatedSlug))
    .filter(Boolean);

  const submitReview = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя (минимум 2 символа).';
    if (text.trim().length < 10) nextErrors.text = 'Расскажите чуть подробнее — минимум 10 символов.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const nextReviews = [
      ...reviews,
      {
        author: name.trim(),
        date: 'Сегодня',
        rating,
        text: text.trim(),
      },
    ];
    setReviews(nextReviews);
    saveReviews(slug, nextReviews);
    setName('');
    setText('');
    setRating(5);
    showToast('Спасибо! Ваш отзыв опубликован.');
  };

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item"><Link to="/catalog">Каталог</Link></li>
            <li className="breadcrumb-item">
              <Link to={`/catalog?category=${product.categorySlug}`}>{product.category}</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
          </ol>
        </nav>
      </div>

      <div className="product-detail">
        <div className="row g-4 g-lg-5">
          <div className="col-lg-6">
            <div className="product-media-sticky">
              <div className="product-media">
                <img src={imageUrl(product.image)} alt={product.name} width="800" height="800" fetchPriority="high" decoding="async" />
                <div className="product-media__badges">
                  {product.badges.map((badge) => (
                    <span
                      key={badge}
                      className={`badge-soft ${
                        badge === 'Новинка'
                          ? 'badge-soft--new'
                          : badge === 'Хит продаж'
                            ? 'badge-soft--hit'
                            : 'badge-soft--sale'
                      }`}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="product-info">
              <span className="product-info__category">
                {categoryEmoji[product.categorySlug]} {product.category} · {product.type}
              </span>
              <button
                type="button"
                className={`product-favorite${isFavorite ? ' is-active' : ''}`}
                aria-pressed={isFavorite}
                onClick={() => toggleFavorite(product.slug)}
              >
                <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
                {isFavorite ? ' В избранном' : ' В избранное'}
              </button>
              <h1 className="product-info__title">{product.name}</h1>
              <div className="product-info__rating">
                <Stars rating={reviewAverage} label={`Рейтинг ${reviewAverage.toFixed(1)} из 5`} />
                <span className="rating__value">{reviewAverage.toFixed(1)}</span>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  {reviewsLabel(reviews.length)}
                </button>
                <span aria-hidden="true">·</span>
                <span>Бренд: {product.brand}</span>
              </div>

              <div className="product-price">
                <span className="product-price__current">{formatPrice(product.price)}</span>
                {product.oldPrice > 0 && (
                  <span className="product-price__old">{formatPrice(product.oldPrice)}</span>
                )}
                {product.oldPrice > 0 && (
                  <span className="product-price__discount">
                    Выгода {Math.round(100 - (product.price / product.oldPrice) * 100)}%
                  </span>
                )}
              </div>

              <p className="product-info__description">{product.description}</p>
              <p className={`stock-status ${product.inStock ? 'stock-status--in' : 'stock-status--out'}`}>
                <span aria-hidden="true">●</span>{' '}
                {product.inStock ? 'Есть в наличии — отправим сегодня' : 'Нет в наличии'}
              </p>

              <div className="product-buy">
                <div className="qty-control" role="group" aria-label="Количество товара">
                  <button
                    type="button"
                    aria-label="Уменьшить количество"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <input
                    id="product-qty"
                    type="number"
                    min="1"
                    max="99"
                    value={quantity}
                    aria-label="Количество товара"
                    onChange={(event) =>
                      setQuantity(Math.min(99, Math.max(1, Number(event.target.value) || 1)))
                    }
                  />
                  <button
                    type="button"
                    aria-label="Увеличить количество"
                    onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={!product.inStock}
                  onClick={() => addToCart(product, quantity)}
                >
                  В корзину
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-lg"
                  disabled={!product.inStock}
                  onClick={() => {
                    addToCart(product, quantity);
                    navigate('/cart');
                  }}
                >
                  Купить сейчас
                </button>
              </div>

              <button type="button" className="btn btn-light" onClick={() => setQuickOpen(true)}>
                ⚡ Быстрый заказ в один клик
              </button>

              <ul className="product-meta">
                <li><span className="product-meta__icon" aria-hidden="true">🚚</span><span>Доставка по Москве за 1–2 часа. Бесплатно при заказе от 3 000 ₽.</span></li>
                <li><span className="product-meta__icon" aria-hidden="true">🏪</span><span>Самовывоз: г. Москва, ул. Кошачья, д. 12.</span></li>
                <li><span className="product-meta__icon" aria-hidden="true">↩️</span><span>Возврат и обмен в течение 14 дней.</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-4 mt-lg-5">
          <div className="col-lg-6">
            <section className="specs-card" aria-labelledby="specs-title">
              <h2 id="specs-title">Характеристики</h2>
              <div className="table-responsive">
                <table className="table specs-table">
                  <tbody>
                    {product.specs.map((spec) => (
                      <tr key={spec.label}>
                        <th scope="row">{spec.label}</th>
                        <td>{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <div className="col-lg-6">
            <div className="surface-card p-4 h-100">
              <span className="feature-card__icon" aria-hidden="true">🐾</span>
              <h2 className="h5">Поможем с выбором</h2>
              <p className="text-muted small mb-3">
                Не уверены, подойдёт ли товар вашему питомцу? Позвоните — расскажем о составе,
                размерах и особенностях ухода.
              </p>
              <a className="btn btn-outline-primary btn-sm" href="tel:+79993467891">
                +7 (999) 346-78-91
              </a>
            </div>
          </div>
        </div>

        <div className="mt-4 mt-lg-5">
          <section className="reviews-card" id="reviews" aria-labelledby="reviews-title">
            <h2 id="reviews-title">Отзывы покупателей</h2>
            <div className="reviews-summary">
              <div>
                <div className="reviews-summary__score">{reviewAverage.toFixed(1)}</div>
                <div className="text-muted small">{reviewsLabel(reviews.length)}</div>
              </div>
              <div>
                <Stars rating={reviewAverage} label={`Средняя оценка ${reviewAverage.toFixed(1)} из 5`} />
                <p className="mb-0 small text-muted">Средняя оценка по всем отзывам</p>
              </div>
            </div>

            <div className="reviews-list">
              {reviews.map((review, index) => (
                <article className="review-item" key={`${review.author}-${review.date}-${index}`}>
                  <div className="review-item__head">
                    <div>
                      <span className="review-item__author">{review.author}</span>
                      <span className="review-item__date"> · {review.date}</span>
                    </div>
                    <span className="review-item__stars" aria-label={`Оценка ${review.rating} из 5`}>
                      {starsFor(review.rating)}
                    </span>
                  </div>
                  <p className="review-item__text">{review.text}</p>
                </article>
              ))}
            </div>

            <form className="review-form" onSubmit={submitReview} noValidate>
              <h3>Оставить отзыв</h3>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="review-name">Ваше имя</label>
                  <input
                    className={`form-control${errors.name ? ' is-invalid' : ''}`}
                    id="review-name"
                    type="text"
                    minLength="2"
                    placeholder="Как к вам обращаться"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'review-name-error' : undefined}
                    required
                  />
                  {errors.name && <div className="invalid-feedback d-block" id="review-name-error">{errors.name}</div>}
                </div>
                <div className="col-12 col-md-6">
                  <span className="form-label d-block" id="rating-label">Оценка</span>
                  <div className="star-picker" role="group" aria-labelledby="rating-label">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`Поставить оценку ${value} из 5`}
                        aria-pressed={rating === value}
                        className={value <= rating ? 'is-active' : ''}
                        onClick={() => setRating(value)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="review-text">Отзыв</label>
                  <textarea
                    className={`form-control${errors.text ? ' is-invalid' : ''}`}
                    id="review-text"
                    rows="3"
                    placeholder="Что понравилось или не понравилось в товаре?"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    aria-invalid={Boolean(errors.text)}
                    aria-describedby={errors.text ? 'review-text-error' : undefined}
                    required
                  />
                  {errors.text && <div className="invalid-feedback d-block" id="review-text-error">{errors.text}</div>}
                </div>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-3 mt-3">
                <button type="submit" className="btn btn-primary">Опубликовать отзыв</button>
                <span className="small text-muted">Отзыв появится сразу и сохранится в этом браузере.</span>
              </div>
            </form>
          </section>
        </div>
      </div>

      <section className="section" aria-labelledby="related-title">
        <div className="section-heading">
          <div className="section-heading__text">
            <span className="section-eyebrow">С этим часто берут</span>
            <h2 className="section-title" id="related-title">Похожие товары</h2>
          </div>
          <div className="section-heading__action">
            <Link className="btn btn-outline-primary" to={`/catalog?category=${product.categorySlug}`}>
              Вся категория
            </Link>
          </div>
        </div>
        <div className="row g-4">
          {related.map((relatedProduct) => (
            <ProductCard
              key={relatedProduct.slug}
              product={relatedProduct}
              columnClass="col-12 col-md-4"
            />
          ))}
        </div>
      </section>

      <QuickOrderModal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        product={product}
        quantity={quantity}
      />
    </div>
  );
}
