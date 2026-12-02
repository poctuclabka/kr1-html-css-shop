import { Link } from 'react-router-dom';
import { contacts } from '../data/site.js';

const hours = [
  ['Пн–Пт', '10:00 – 20:00'],
  ['Сб', '10:00 – 18:00'],
  ['Вс', '11:00 – 16:00'],
];

export default function ContactsPage() {
  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Контакты</li>
          </ol>
        </nav>
        <h1 className="page-title">Контакты</h1>
        <p className="page-subtitle">
          Заходите в магазин за советом и покупками или свяжитесь с нами удобным способом —
          поможем выбрать товар и оформить доставку.
        </p>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <article className="contact-card">
            <span className="contact-card__icon" aria-hidden="true">📞</span>
            <h2>Телефон</h2>
            <a href={contacts.phoneHref}>{contacts.phone}</a>
            <small>Ежедневно с 10:00 до 20:00</small>
          </article>
        </div>
        <div className="col-md-4">
          <article className="contact-card">
            <span className="contact-card__icon" aria-hidden="true">📧</span>
            <h2>E-mail</h2>
            <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
            <small>Ответим в течение рабочего дня</small>
          </article>
        </div>
        <div className="col-md-4">
          <article className="contact-card">
            <span className="contact-card__icon" aria-hidden="true">📍</span>
            <h2>Адрес</h2>
            <p>{contacts.address}</p>
            <small>5 минут от метро</small>
          </article>
        </div>
      </div>

      <div className="row g-4 mt-1 mt-lg-2">
        <div className="col-lg-7">
          <div className="surface-card p-4">
            <h2 className="h4 mb-3">Часы работы</h2>
            <table className="hours-table w-100">
              <tbody>
                {hours.map(([day, time]) => (
                  <tr key={day}><td>{day}</td><td>{time}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="contact-note mt-4">
              <strong>Самовывоз.</strong> Заберите заказ бесплатно по адресу магазина.
              Мы напишем, когда заказ будет собран, — обычно в течение часа.
            </div>
          </div>

          <div className="surface-card p-4 mt-4">
            <h2 className="h4 mb-2">Как добраться</h2>
            <p className="text-muted small mb-2">
              Магазин находится в центре Москвы. Приезжайте на метро или на машине — рядом есть парковка.
            </p>
            <ul className="footer-links text-muted small mb-0">
              <li>📍 ул. Кошачья, 12</li>
              <li>🚌 Остановка «Кошачья»</li>
              <li>🅿️ Бесплатная парковка во дворе дома</li>
            </ul>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-4">
            <Link className="btn btn-primary" to="/order">Оформить заказ</Link>
            <a className="btn btn-outline-primary" href={`mailto:${contacts.email}`}>Написать нам</a>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="surface-card contacts-map-card h-100 overflow-hidden">
            <iframe
              src="https://yandex.ru/map-widget/v1/?um=constructor%3A7a637869421e95aee1f65440c0229c64435a02c64a83cce37de12c7c894b9315&source=constructor"
              width="100%"
              height="100%"
              frameBorder="0"
              title="Карта: г. Москва, ул. Кошачья, д. 12"
              loading="lazy"
            />
            <div className="p-3 text-center small text-muted">{contacts.address}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
