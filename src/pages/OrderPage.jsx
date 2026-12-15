import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CITIES, METHODS, useShop } from '../context/ShopContext.jsx';
import { formatPrice, imageUrl } from '../data/site.js';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  date: '',
  city: 'moscow',
  method: 'courier',
  address: '',
  time: 'any',
  payment: 'card',
  comment: '',
  agreement: false,
};

export default function OrderPage() {
  const {
    cart,
    cartCount,
    subtotal,
    total,
    delivery,
    deliveryInfo,
    setCity,
    setMethod,
    placeOrder,
    showToast,
    promoCode,
    promoDiscount,
    bonusUsed,
    bonusEarned,
    profile,
  } = useShop();
  const [form, setForm] = useState({
    ...initialForm,
    name: profile.name || '',
    phone: profile.phone || '',
    email: profile.email || '',
    city: delivery.city,
    method: delivery.method,
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(null);
  const successRef = useRef(null);

  useEffect(() => {
    if (successRef.current) successRef.current.focus();
  }, [success]);

  if (!cart.length && !success) {
    return (
      <div className="container">
        <div className="page-head">
          <nav aria-label="Хлебные крошки">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
              <li className="breadcrumb-item"><Link to="/cart">Корзина</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Оформление заказа</li>
            </ol>
          </nav>
          <h1 className="page-title">Оформление заказа</h1>
        </div>
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">🛒</span>
          <h2>Корзина пуста</h2>
          <p>Добавьте товары в корзину, чтобы оформить заказ. Мы подскажем, что выбрать для вашего питомца.</p>
          <Link className="btn btn-primary" to="/catalog">Перейти в каталог</Link>
        </div>
      </div>
    );
  }

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const changeCity = (city) => {
    setCity(city);
    setField('city', city);
    if (city !== 'moscow' && form.method === 'pickup') {
      setMethod('courier');
      setField('method', 'courier');
    }
  };

  const changeMethod = (method) => {
    setMethod(method);
    setField('method', method);
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Укажите имя — минимум 2 символа.';
    if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(form.phone.trim())) {
      next.phone = 'Формат: +7 (999) 346-78-91.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Введите корректный e-mail.';
    }
    if (form.address.trim().length < 5) next.address = 'Укажите адрес доставки.';
    if (!form.agreement) next.agreement = 'Подтвердите согласие на обработку данных.';
    setErrors(next);
    return next;
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`order-${first}`)?.focus();
      showToast('Проверьте выделенные поля', 'danger');
      return;
    }
    const order = placeOrder({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      date: form.date,
      time: form.time,
      payment: form.payment,
      comment: form.comment.trim(),
    });
    setSuccess({
      ...order,
      count: cartCount,
      method: deliveryInfo.method.label,
    });
    showToast(`Заказ ${order.number} принят`);
  };

  if (success) {
    return (
      <div className="container">
        <div className="page-head">
          <nav aria-label="Хлебные крошки">
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
              <li className="breadcrumb-item"><Link to="/cart">Корзина</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Заказ принят</li>
            </ol>
          </nav>
        </div>
        <div className="order-success" ref={successRef} tabIndex="-1" aria-labelledby="success-title">
          <span className="order-success__icon" aria-hidden="true">✅</span>
          <h1 className="h2" id="success-title">Заказ {success.number} принят</h1>
          <p>
            Мы позвоним по указанному номеру в течение 15 минут, чтобы подтвердить состав заказа.
            {' '}
            {success.method}.
          </p>
          <div className="summary-row"><span>Товаров</span><strong>{success.count}</strong></div>
          {success.bonusEarned > 0 && (
            <div className="summary-row">
              <span>Начислено бонусов</span>
              <strong>+{formatPrice(success.bonusEarned)}</strong>
            </div>
          )}
          <div className="summary-row summary-row--total"><span>К оплате</span><strong>{formatPrice(success.total)}</strong></div>
          <div className="d-flex flex-wrap gap-2 mt-3">
            <Link className="btn btn-primary" to="/catalog">Продолжить покупки</Link>
            <Link className="btn btn-outline-primary" to="/">На главную</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item"><Link to="/cart">Корзина</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Оформление заказа</li>
          </ol>
        </nav>
        <h1 className="page-title">Оформление заказа</h1>
        <p className="page-subtitle">Заполните контактные данные и выберите удобный способ получения.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <form className="order-card" onSubmit={submit} noValidate>
            <div className="order-form__section">
              <h2>Контактные данные</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-name">Имя</label>
                  <input
                    className={`form-control${errors.name ? ' is-invalid' : ''}`}
                    id="order-name"
                    name="name"
                    type="text"
                    placeholder="Иван"
                    minLength="2"
                    autoComplete="given-name"
                    value={form.name}
                    onChange={(event) => setField('name', event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'order-name-error' : undefined}
                    required
                  />
                  {errors.name && <div className="invalid-feedback d-block" id="order-name-error">{errors.name}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-phone">Телефон</label>
                  <input
                    className={`form-control${errors.phone ? ' is-invalid' : ''}`}
                    id="order-phone"
                    name="phone"
                    type="tel"
                    placeholder="+7 (999) 346-78-91"
                    pattern="^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => setField('phone', event.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'order-phone-error' : undefined}
                    required
                  />
                  {errors.phone && <div className="invalid-feedback d-block" id="order-phone-error">{errors.phone}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-email">E-mail</label>
                  <input
                    className={`form-control${errors.email ? ' is-invalid' : ''}`}
                    id="order-email"
                    name="email"
                    type="email"
                    placeholder="example@mail.ru"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => setField('email', event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'order-email-error' : undefined}
                    required
                  />
                  {errors.email && <div className="invalid-feedback d-block" id="order-email-error">{errors.email}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-date">Дата доставки</label>
                  <input
                    className="form-control"
                    id="order-date"
                    name="date"
                    type="date"
                    value={form.date}
                    onChange={(event) => setField('date', event.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="order-form__section">
              <h2>Доставка</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-city">Город</label>
                  <select
                    className="form-select"
                    id="order-city"
                    value={form.city}
                    onChange={(event) => changeCity(event.target.value)}
                  >
                    {CITIES.map((city) => (
                      <option value={city.id} key={city.id}>{city.label}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-method">Способ получения</label>
                  <select
                    className="form-select"
                    id="order-method"
                    value={form.method}
                    onChange={(event) => changeMethod(event.target.value)}
                  >
                    {METHODS.map((method) => (
                      <option
                        value={method.id}
                        key={method.id}
                        disabled={method.id === 'pickup' && form.city !== 'moscow'}
                      >
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="order-address">Адрес</label>
                  <input
                    className={`form-control${errors.address ? ' is-invalid' : ''}`}
                    id="order-address"
                    name="address"
                    type="text"
                    placeholder="Улица, дом, квартира"
                    minLength="5"
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(event) => setField('address', event.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'order-address-error' : undefined}
                    required
                  />
                  {errors.address && <div className="invalid-feedback d-block" id="order-address-error">{errors.address}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="order-time">Удобное время</label>
                  <select
                    className="form-select"
                    id="order-time"
                    name="time"
                    value={form.time}
                    onChange={(event) => setField('time', event.target.value)}
                  >
                    <option value="any">Любое время</option>
                    <option value="morning">Утро, 10:00–13:00</option>
                    <option value="day">День, 13:00–17:00</option>
                    <option value="evening">Вечер, 17:00–20:00</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <span className="form-label d-block">Стоимость доставки</span>
                  <div className="form-control bg-transparent" aria-live="polite">
                    {deliveryInfo.cost === 0 ? 'Бесплатно' : formatPrice(deliveryInfo.cost)}
                  </div>
                </div>
              </div>
            </div>

            <div className="order-form__section">
              <h2>Оплата и комментарий</h2>
              <fieldset className="mb-3">
                <legend className="form-label">Способ оплаты</legend>
                {[
                  { id: 'card', label: 'Картой онлайн' },
                  { id: 'cash', label: 'Наличными при получении' },
                  { id: 'invoice', label: 'По счёту для юридических лиц' },
                ].map((payment) => (
                  <div className="form-check" key={payment.id}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="payment"
                      id={`payment-${payment.id}`}
                      value={payment.id}
                      checked={form.payment === payment.id}
                      onChange={(event) => setField('payment', event.target.value)}
                    />
                    <label className="form-check-label" htmlFor={`payment-${payment.id}`}>
                      {payment.label}
                    </label>
                  </div>
                ))}
              </fieldset>
              <label className="form-label" htmlFor="order-comment">Комментарий</label>
              <textarea
                className="form-control"
                id="order-comment"
                name="comment"
                rows="3"
                placeholder="Например: позвоните за час до доставки"
                value={form.comment}
                onChange={(event) => setField('comment', event.target.value)}
              />
            </div>

            <div className="order-form__section">
              <div className="form-check">
                <input
                  className={`form-check-input${errors.agreement ? ' is-invalid' : ''}`}
                  id="order-agreement"
                  name="agreement"
                  type="checkbox"
                  checked={form.agreement}
                  onChange={(event) => setField('agreement', event.target.checked)}
                  aria-invalid={Boolean(errors.agreement)}
                  aria-describedby={errors.agreement ? 'order-agreement-error' : undefined}
                  required
                />
                <label className="form-check-label" htmlFor="order-agreement">
                  Согласен на обработку персональных данных
                </label>
                {errors.agreement && <div className="invalid-feedback d-block" id="order-agreement-error">{errors.agreement}</div>}
              </div>
              <button type="submit" className="btn btn-primary btn-lg mt-3">Подтвердить заказ</button>
              <p className="summary-note mt-2">
                Нажимая кнопку, вы подтверждаете состав заказа. Итоговая сумма указана справа.
              </p>
            </div>
          </form>
        </div>

        <div className="col-lg-4">
          <div className="cart-summary cart-summary-sticky">
            <h2>Ваш заказ</h2>
            <ul className="order-summary__items">
              {cart.map((item) => (
                <li key={item.slug}>
                  <img src={imageUrl(item.image)} alt="" width="48" height="48" />
                  <span>{item.name} × {item.qty}</span>
                  <strong>{formatPrice(item.price * item.qty)}</strong>
                </li>
              ))}
            </ul>
            <div className="summary-row"><span>Товары ({cartCount})</span><strong>{formatPrice(subtotal)}</strong></div>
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
            <div className="summary-row"><span>Доставка</span><strong>{deliveryInfo.cost === 0 ? 'Бесплатно' : formatPrice(deliveryInfo.cost)}</strong></div>
            <div className="summary-row summary-row--total"><span>К оплате</span><strong>{formatPrice(total)}</strong></div>
            {bonusEarned > 0 && (
              <p className="summary-note">За этот заказ начислим {formatPrice(bonusEarned)} бонусов.</p>
            )}
            <p className="summary-note">Цена и состав заказа фиксируются после подтверждения менеджером.</p>
            <Link className="btn btn-outline-secondary w-100 mt-2" to="/cart">Изменить корзину</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
