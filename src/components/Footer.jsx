import { Link } from 'react-router-dom';
import { contacts } from '../data/site.js';

const pawPath =
  'M16 28c-4 0-8-2-8-6 0-2 2-4 4-4 1 0 2 1 3 1s2-1 3-1c2 0 4 2 4 4 0 4-4 6-8 6zM8 14c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3zm16 0c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3zm-8-4c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3z';

const footerCategories = [
  { to: '/catalog?category=cats', label: '🐱 Кошки' },
  { to: '/catalog?category=dogs', label: '🐶 Собаки' },
  { to: '/catalog?category=rodents', label: '🐹 Грызуны' },
  { to: '/catalog?category=birds', label: '🦜 Птицы' },
  { to: '/catalog?category=fish', label: '🐠 Рыбы' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <Link to="/" className="footer-brand">
              <svg
                className="footer-brand__paw"
                viewBox="0 0 32 32"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d={pawPath} />
              </svg>{' '}
              Лапки и Хвосты
            </Link>
            <p>
              Зоомагазин для тех, кто заботится о питомцах. Корма, игрушки,
              лежанки и аксессуары — с любовью к каждому хвосту.
            </p>
            <div className="footer-social" aria-label="Социальные сети">
              <a href="https://vk.com" target="_blank" rel="noreferrer" aria-label="ВКонтакте — ВК">
                ВК
              </a>
              <a href="https://t.me" target="_blank" rel="noreferrer" aria-label="Telegram — TG">
                TG
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube — YT">
                YT
              </a>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h2>Каталог</h2>
            <ul className="footer-links">
              {footerCategories.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h2>Покупателям</h2>
            <ul className="footer-links">
              <li><Link to="/catalog">Все товары</Link></li>
              <li><Link to="/cart">Корзина и доставка</Link></li>
              <li><Link to="/order">Оформление заказа</Link></li>
              <li><Link to="/#faq">Частые вопросы</Link></li>
            </ul>
          </div>

          <div className="col-12 col-lg-3">
            <h2>Контакты</h2>
            <ul className="footer-contact">
              <li><span className="footer-contact__icon" aria-hidden="true">📍</span><span>{contacts.address}</span></li>
              <li><span className="footer-contact__icon" aria-hidden="true">📞</span><a href={contacts.phoneHref}>{contacts.phone}</a></li>
              <li><span className="footer-contact__icon" aria-hidden="true">🕒</span><span>{contacts.hours}</span></li>
              <li><span className="footer-contact__icon" aria-hidden="true">📧</span><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 «Лапки и Хвосты». Учебный проект.</span>
        </div>
      </div>
    </footer>
  );
}
