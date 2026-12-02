import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="empty-state">
        <span className="empty-state__icon" aria-hidden="true">🐾</span>
        <h1>Страница не найдена</h1>
        <p>Похоже, эта страница убежала гулять. Вернитесь на главную или откройте каталог.</p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link className="btn btn-primary" to="/">На главную</Link>
          <Link className="btn btn-outline-primary" to="/catalog">В каталог</Link>
        </div>
      </div>
    </div>
  );
}
