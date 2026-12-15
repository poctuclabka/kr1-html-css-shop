import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function FavoritesPage() {
  const { favoriteProducts } = useShop();

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item active" aria-current="page">Избранное</li>
          </ol>
        </nav>
        <h1 className="page-title">Избранное</h1>
        <p className="page-subtitle">
          Товары, которые вы отметили сердечком. Они сохраняются в этом браузере.
        </p>
      </div>

      {favoriteProducts.length > 0 ? (
        <div className="row g-4">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">♡</span>
          <h2>В избранном пока пусто</h2>
          <p>Нажимайте на сердечко в карточке товара, чтобы сохранить его здесь.</p>
          <Link className="btn btn-primary" to="/catalog">Перейти в каталог</Link>
        </div>
      )}
    </div>
  );
}
