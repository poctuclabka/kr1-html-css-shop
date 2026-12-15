import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CITIES, METHODS, PROMO_CODES, useShop } from '../context/ShopContext.jsx';
import { formatPrice, imageUrl, productsLabel } from '../data/site.js';

export default function CartPage() {
  const {
    cart,
    cartCount,
    subtotal,
    total,
    delivery,
    deliveryInfo,
    setCity,
    setMethod,
    updateQuantity,
    removeFromCart,
    clearCart,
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
  } = useShop();
  const [promoInput, setPromoInput] = useState('');

  const submitPromo = (event) => {
    event.preventDefault();
    if (applyPromo(promoInput)) setPromoInput('');
  };

  if (!cart.length) {
    return (
      <div className="container">
        <div className="page-head">
          <nav aria-label="Хлебные крошки">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
              <li className="breadcrumb-item"><Link to="/catalog">Каталог</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Корзина</li>
            </ol>
          </nav>
          <h1 className="page-title">Корзина</h1>
          <p className="page-subtitle">
            Проверьте состав заказа и рассчитайте стоимость доставки. Товары сохраняются в браузере.
          </p>
        </div>
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">🛒</span>
          <h2>Пока пусто</h2>
          <p>Добавьте корм, игрушку или лежанку — и возвращайтесь к оформлению. Мы сохраним выбор.</p>
          <Link className="btn btn-primary" to="/catalog">Перейти в каталог</Link>
        </div>
      </div>
    );
  }

  const changeCity = (event) => {
    const city = event.target.value;
    setCity(city);
    if (city !== 'moscow' && delivery.method === 'pickup') {
      setMethod('courier');
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item"><Link to="/catalog">Каталог</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Корзина</li>
          </ol>
        </nav>
        <h1 className="page-title">Корзина</h1>
        <p className="page-subtitle">
          Проверьте состав заказа и рассчитайте стоимость доставки. Товары сохраняются в браузере.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="cart-list">
            {cart.map((item) => (
              <article className="cart-item" key={item.slug}>
                <Link className="cart-item__media" to={`/product/${item.slug}`}>
                  <img src={imageUrl(item.image)} alt={item.name} width="160" height="160" />
                </Link>
                <div className="cart-item__body">
                  <Link className="cart-item__title" to={`/product/${item.slug}`}>
                    {item.name}
                  </Link>
                  <div className="cart-item__meta">
                    {item.category || 'Зоотовары'}{item.type ? ` · ${item.type}` : ''}
                  </div>
                  <div className="cart-item__controls">
                    <div className="qty-control qty-control--sm" role="group" aria-label={`Количество «${item.name}»`}>
                      <button
                        type="button"
                        aria-label={`Уменьшить количество «${item.name}»`}
                        onClick={() => updateQuantity(item.slug, item.qty - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={item.qty}
                        aria-label={`Количество «${item.name}»`}
                        onChange={(event) => updateQuantity(item.slug, event.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={`Увеличить количество «${item.name}»`}
                        onClick={() => updateQuantity(item.slug, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-link cart-item__remove"
                      onClick={() => removeFromCart(item.slug)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
                <div className="cart-item__price">
                  <strong>{formatPrice(item.price * item.qty)}</strong>
                  <span>{formatPrice(item.price)} / шт.</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="cart-aside-sticky">
            <div className="cart-summary">
              <h2>Итого</h2>
              <div className="summary-row">
                <span>Товары ({cartCount})</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              {promoDiscount > 0 && (
                <div className="summary-row summary-row--discount">
                  <span>Промокод {promoCode}</span>
                  <strong>−{formatPrice(promoDiscount)}</strong>
                </div>
              )}
              {bonusUsed > 0 && (
                <div className="summary-row summary-row--discount">
                  <span>Бонусы</span>
                  <strong>−{formatPrice(bonusUsed)}</strong>
                </div>
              )}
              <div className="summary-row">
                <span>Доставка</span>
                <strong>{deliveryInfo.cost === 0 ? 'Бесплатно' : formatPrice(deliveryInfo.cost)}</strong>
              </div>
              <div className="summary-row summary-row--total">
                <span>К оплате</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <div className={`free-delivery${deliveryInfo.cost === 0 ? ' free-delivery--done' : ''}`}>
                {deliveryInfo.cost === 0
                  ? 'Доставка бесплатная'
                  : deliveryInfo.freeFrom
                    ? `До бесплатной доставки — ${formatPrice(deliveryInfo.remaining)}`
                    : 'Стоимость доставки рассчитывается по тарифу города'}
              </div>
              <div className="promo-box">
                <form onSubmit={submitPromo} noValidate>
                  <label className="form-label" htmlFor="promo-code">Промокод</label>
                  <div className="input-group">
                    <input
                      id="promo-code"
                      className="form-control"
                      value={promoInput}
                      onChange={(event) => setPromoInput(event.target.value)}
                      placeholder="Например, LAPKI10"
                      autoComplete="off"
                    />
                    <button type="submit" className="btn btn-outline-primary">Применить</button>
                  </div>
                </form>
                {promoCode && (
                  <div className="promo-applied">
                    <span>
                      {promoDiscount > 0
                        ? `Промокод ${promoCode} применён`
                        : `Промокод ${promoCode} не действует для текущей суммы`}
                    </span>
                    <button type="button" className="btn btn-link btn-sm" onClick={removePromo}>
                      Убрать
                    </button>
                  </div>
                )}
                <p className="promo-hint">
                  Попробуйте: {Object.values(PROMO_CODES).map((item) => item.code).join(', ')}.
                </p>
              </div>

              <div className="bonus-box">
                <label className="bonus-toggle" htmlFor="use-bonuses">
                  <input
                    id="use-bonuses"
                    type="checkbox"
                    checked={useBonuses}
                    onChange={(event) => toggleBonuses(event.target.checked)}
                    disabled={bonusBalance <= 0}
                  />
                  <span>
                    Списать бонусы <strong>−{formatPrice(bonusUsed)}</strong>
                  </span>
                </label>
                <p className="promo-hint mb-0">
                  Баланс: {formatPrice(bonusBalance)}. Можно списать до {formatPrice(maxBonus)}.
                  За заказ начислим {formatPrice(bonusEarned)} бонусов.
                </p>
              </div>

              <Link className="btn btn-primary w-100 mt-3" to="/order">Перейти к оформлению</Link>
              <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={clearCart}>
                Очистить корзину
              </button>
              <p className="summary-note">
                Итоговая стоимость доставки зависит от города и способа получения. Рассчитайте её ниже.
              </p>
            </div>

            <section className="delivery-calculator" aria-labelledby="delivery-title">
              <h2 id="delivery-title">Калькулятор доставки</h2>
              <p className="delivery-calculator__subtitle">
                Выберите город и способ получения — стоимость сразу появится в итоге.
              </p>
              <div className="row g-2">
                <div className="col-12 col-sm-6">
                  <label className="form-label small" htmlFor="delivery-city">Город</label>
                  <select
                    className="form-select"
                    id="delivery-city"
                    value={delivery.city}
                    onChange={changeCity}
                  >
                    {CITIES.map((city) => (
                      <option value={city.id} key={city.id}>{city.label}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label small" htmlFor="delivery-method">Способ получения</label>
                  <select
                    className="form-select"
                    id="delivery-method"
                    value={delivery.method}
                    onChange={(event) => setMethod(event.target.value)}
                  >
                    {METHODS.map((method) => (
                      <option
                        value={method.id}
                        key={method.id}
                        disabled={method.id === 'pickup' && delivery.city !== 'moscow'}
                      >
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="delivery-result" aria-live="polite">
                <span>Стоимость доставки</span>
                <strong>{deliveryInfo.cost === 0 ? 'Бесплатно' : formatPrice(deliveryInfo.cost)}</strong>
              </div>
              <p className="summary-note">
                {deliveryInfo.free
                  ? deliveryInfo.method.id === 'pickup'
                    ? 'Самовывоз бесплатный, заберите заказ по адресу магазина.'
                    : 'Бесплатная доставка уже действует.'
                  : deliveryInfo.freeFrom
                    ? `До бесплатной доставки не хватает ${formatPrice(deliveryInfo.remaining)}.`
                    : 'Для этого города действует фиксированный тариф.'}
              </p>
            </section>
          </div>
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {productsLabel(cartCount)} в корзине
      </p>
    </div>
  );
}
