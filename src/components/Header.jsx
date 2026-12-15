import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';

const pawPath =
  'M16 28c-4 0-8-2-8-6 0-2 2-4 4-4 1 0 2 1 3 1s2-1 3-1c2 0 4 2 4 4 0 4-4 6-8 6zM8 14c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3zm16 0c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3zm-8-4c-1.5 0-3-1.5-3-3s1.5-3 3-3 3 1.5 3 3-1.5 3-3 3z';

export default function Header() {
  const { cartCount, theme, toggleTheme, favorites } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const updateHeight = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          '--navbar-height',
          `${headerRef.current.offsetHeight}px`,
        );
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (headerRef.current) observer.observe(headerRef.current);
    window.addEventListener('resize', updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const isCatalog = location.pathname === '/catalog' || location.pathname.startsWith('/product/');
  const icon = theme === 'dark' ? '☀️' : '🌙';
  const themeLabel = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';

  return (
    <header className="site-header" ref={headerRef}>
      <nav className="navbar navbar-expand-lg navbar-dark" aria-label="Основная навигация">
        <div className="container align-items-center">
          <Link className="navbar-brand" to="/" onClick={() => setMenuOpen(false)}>
            <span className="navbar-brand__paw" aria-hidden="true">
              <svg className="paw-icon" viewBox="0 0 32 32" fill="currentColor" focusable="false">
                <path d={pawPath} />
              </svg>
            </span>
            <span>
              Лапки и Хвосты<span className="navbar-brand__sub">зоомагазин</span>
            </span>
          </Link>

          <div className="header-controls ms-auto order-lg-3">
            <Link
              className="cart-link cart-link--compact d-lg-none"
              to="/cart"
            >
              <span className="cart-link__icon" aria-hidden="true">🛒</span>
              <span className="visually-hidden">Корзина</span>
              {cartCount > 0 && <span className="cart-link__count">{cartCount}</span>}
            </Link>
            <div className="d-none d-lg-flex align-items-center gap-2">
              <Link className="cart-link" to="/cart">
                <span className="cart-link__icon" aria-hidden="true">🛒</span>
                <span className="cart-link__text">Корзина</span>
                {cartCount > 0 && <span className="cart-link__count">{cartCount}</span>}
              </Link>
              <Link className="header-icon-link" to="/favorites" title="Избранное">
                <span aria-hidden="true">♡</span>
                <span className="visually-hidden">
                  Избранное{favorites.length ? `, товаров: ${favorites.length}` : ''}
                </span>
                {favorites.length > 0 && <span className="header-icon-count">{favorites.length}</span>}
              </Link>
              <Link className="header-icon-link" to="/account" title="Личный кабинет">
                <span aria-hidden="true">👤</span>
                <span className="visually-hidden">Личный кабинет</span>
              </Link>
              <button
                type="button"
                className="theme-toggle"
                aria-label={themeLabel}
                aria-pressed={theme === 'dark'}
                onClick={toggleTheme}
              >
                <span aria-hidden="true">{icon}</span>
              </button>
            </div>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="main-nav"
              aria-expanded={menuOpen}
              aria-label="Переключить навигацию"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="navbar-toggler-icon" aria-hidden="true" />
            </button>
          </div>

          <div
            className={`collapse navbar-collapse order-lg-2${menuOpen ? ' show' : ''}`}
            id="main-nav"
          >
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>
                  Главная
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  className={`nav-link${isCatalog ? ' active' : ''}`}
                  to="/catalog"
                  aria-current={isCatalog ? 'page' : undefined}
                >
                  Каталог
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/contacts">
                  Контакты
                </NavLink>
              </li>
              <li className="nav-item d-lg-none">
                <NavLink className="nav-link" to="/favorites">
                  Избранное{favorites.length > 0 ? ` (${favorites.length})` : ''}
                </NavLink>
              </li>
              <li className="nav-item d-lg-none">
                <NavLink className="nav-link" to="/account">
                  Личный кабинет
                </NavLink>
              </li>
            </ul>
            <div className="d-flex d-lg-none align-items-center gap-2 pt-3 mt-2">
              <button
                type="button"
                className="theme-toggle"
                aria-label={themeLabel}
                aria-pressed={theme === 'dark'}
                onClick={toggleTheme}
              >
                <span aria-hidden="true">{icon}</span>
              </button>
              <span className="text-white-50 small">Светлая / тёмная тема</span>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
