import { Link, useParams } from 'react-router-dom';
import { imageUrl, stories, storyBySlug } from '../data/site.js';

export default function StoryPage() {
  const { slug } = useParams();
  const story = storyBySlug.get(slug);
  if (!story) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Статья не найдена</h1>
          <p>Возможно, ссылка устарела.</p>
          <Link className="btn btn-primary" to="/">На главную</Link>
        </div>
      </div>
    );
  }

  const otherStories = stories.filter((item) => item.slug !== story.slug);

  return (
    <div className="container">
      <div className="page-head">
        <nav aria-label="Хлебные крошки">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Главная</Link></li>
            <li className="breadcrumb-item"><Link to="/#articles">Статьи</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{story.title}</li>
          </ol>
        </nav>
      </div>

      <div className="row g-4 g-lg-5">
        <div className="col-lg-8">
          <article>
            <div className="article-meta">
              <span>{story.category}</span>
              <span>{story.date}</span>
              <span>{story.reading}</span>
            </div>
            <h1 className="page-title mb-3">{story.title}</h1>
            <p className="lead mb-4">{story.lead}</p>
            <div className="article-hero mb-4">
              <img src={imageUrl(story.image)} alt={story.title} width="1200" height="700" />
            </div>
            <div className="article-body">
              {story.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <div className="d-flex flex-wrap gap-2 mt-4">
              <Link className="btn btn-primary" to="/catalog">Перейти в каталог</Link>
              <Link className="btn btn-outline-primary" to="/">На главную</Link>
            </div>
          </article>
        </div>

        <div className="col-lg-4">
          <aside className="article-aside" aria-labelledby="other-articles-title">
            <h2 id="other-articles-title">Другие статьи</h2>
            <ul>
              {otherStories.map((item) => (
                <li key={item.slug}>
                  <Link to={`/stories/${item.slug}`}>{item.title}</Link>
                  <span>{item.category} · {item.date}</span>
                </li>
              ))}
            </ul>
          </aside>
          <div className="surface-card p-4 mt-4">
            <span className="feature-card__icon" aria-hidden="true">🐾</span>
            <h2 className="h5 mb-2">Нужен совет?</h2>
            <p className="text-muted small mb-3">
              Подскажем, как подобрать корм и аксессуары именно для вашего питомца.
            </p>
            <Link className="btn btn-outline-primary btn-sm" to="/contacts">Связаться с нами</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
