import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BONUS_RATE,
  PROMO_CODES,
  useShop,
} from '../context/ShopContext.jsx';
import { formatPrice } from '../data/site.js';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AccountPage() {
  const {
    profile,
    updateProfile,
    orders,
    favorites,
    bonusBalance,
    bonusHistory,
    showToast,
  } = useShop();
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim() && form.name.trim().length < 2) {
      next.name = 'Имя должно быть не короче 2 символов.';
    }
    if (form.phone.trim() && !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(form.phone.trim())) {
      next.phone = 'Формат: +7 (999) 346-78-91.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Введите корректный e-mail.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    updateProfile(form);
    showToast('Данные профиля сохранены');
  };

  const displayName = profile.name.trim() || 'Гость';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'Г';

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Личный кабинет</li>
          </ol>
        </nav>
        <h1 className="page-title">Личный кабинет</h1>
        <p className="page-subtitle">
          Контактные данные, заказы, бонусы и избранные товары — всё в одном месте.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <section className="surface-card p-4 h-100" aria-labelledby="profile-title">
            <div className="account-head">
              <span className="account-avatar" aria-hidden="true">{initials}</span>
              <div>
                <h2 className="h4 mb-1" id="profile-title">{displayName}</h2>
                <p className="text-muted small mb-0">Профиль покупателя</p>
              </div>
            </div>

            <form className="mt-3" onSubmit={saveProfile} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="account-name">Имя</label>
                <input
                  className={`form-control${errors.name ? ' is-invalid' : ''}`}
                  id="account-name"
                  value={form.name}
                  onChange={(event) => setField('name', event.target.value)}
                  autoComplete="name"
                />
                {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="account-phone">Телефон</label>
                <input
                  className={`form-control${errors.phone ? ' is-invalid' : ''}`}
                  id="account-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setField('phone', event.target.value)}
                  placeholder="+7 (999) 346-78-91"
                  autoComplete="tel"
                />
                {errors.phone && <div className="invalid-feedback d-block">{errors.phone}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="account-email">E-mail</label>
                <input
                  className={`form-control${errors.email ? ' is-invalid' : ''}`}
                  id="account-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setField('email', event.target.value)}
                  placeholder="example@mail.ru"
                  autoComplete="email"
                />
                {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="account-birthday">День рождения</label>
                <input
                  className="form-control"
                  id="account-birthday"
                  type="date"
                  value={form.birthday}
                  onChange={(event) => setField('birthday', event.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">Сохранить данные</button>
            </form>
          </section>
        </div>

        <div className="col-lg-7">
          <section className="account-bonus" aria-labelledby="bonus-title">
            <span className="section-eyebrow">Программа лояльности</span>
            <h2 className="section-title" id="bonus-title">Бонусный счёт</h2>
            <div className="account-bonus__balance">{formatPrice(bonusBalance)}</div>
            <p className="text-muted small mb-3">
              Начисляем {Math.round(BONUS_RATE * 100)}% от суммы товаров за каждый заказ.
              Бонусами можно оплатить до 50% следующей покупки.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-primary" to="/cart">Перейти в корзину</Link>
              <Link className="btn btn-outline-primary" to="/favorites">
                Избранное{favorites.length ? ` (${favorites.length})` : ''}
              </Link>
            </div>
          </section>

          <section className="surface-card p-4 mt-4" aria-labelledby="promos-title">
            <h2 className="h4 mb-3" id="promos-title">Промокоды магазина</h2>
            <div className="promo-list">
              {Object.values(PROMO_CODES).map((promo) => (
                <div className="promo-list__item" key={promo.code}>
                  <code>{promo.code}</code>
                  <span>{promo.title}</span>
                </div>
              ))}
            </div>
            <p className="summary-note mb-0">
              Введите код в корзине. Промокод и бонусы можно использовать вместе.
            </p>
          </section>
        </div>
      </div>

      <div className="row g-4 mt-1 mt-lg-2">
        <div className="col-lg-8">
          <section className="surface-card p-4" aria-labelledby="orders-title">
            <h2 className="h4 mb-3" id="orders-title">История заказов</h2>
            {orders.length === 0 ? (
              <p className="text-muted mb-3">Заказов пока нет. Оформите первый — он появится здесь.</p>
            ) : (
              <div className="order-history">
                {orders.map((order) => (
                  <details className="order-history__item" key={order.number}>
                    <summary>
                      <span>
                        <strong>{order.number}</strong>
                        <small>{formatDate(order.createdAt)}</small>
                      </span>
                      <span className="order-history__sum">{formatPrice(order.total)}</span>
                    </summary>
                    <div className="order-history__body">
                      <ul>
                        {order.items.map((item) => (
                          <li key={item.slug}>
                            {item.name} × {item.qty} — {formatPrice(item.price * item.qty)}
                          </li>
                        ))}
                      </ul>
                      <div className="small text-muted">
                        Доставка: {order.delivery?.label || '—'}; статус: {order.status || 'Принят'}.
                        {order.promoCode ? ` Промокод: ${order.promoCode}.` : ''}
                        {order.bonusUsed ? ` Списано бонусов: ${formatPrice(order.bonusUsed)}.` : ''}
                        {order.bonusEarned ? ` Начислено бонусов: ${formatPrice(order.bonusEarned)}.` : ''}
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="col-lg-4">
          <section className="surface-card p-4" aria-labelledby="history-title">
            <h2 className="h4 mb-3" id="history-title">История бонусов</h2>
            {bonusHistory.length === 0 ? (
              <p className="text-muted mb-0">Операций пока нет.</p>
            ) : (
              <ul className="bonus-history">
                {bonusHistory.slice(0, 10).map((entry) => (
                  <li key={entry.id}>
                    <span>
                      {entry.reason}
                      <small>{formatDate(entry.date)}</small>
                    </span>
                    <strong className={entry.amount < 0 ? 'is-minus' : 'is-plus'}>
                      {entry.amount > 0 ? '+' : ''}{formatPrice(entry.amount)}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
