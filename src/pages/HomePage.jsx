import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  articles,
  charityGoal,
  faqs,
  formatPrice,
  imageUrl,
  popularProducts,
  slides,
} from '../data/site.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const features = [
  {
    icon: '🚚',
    title: 'Быстрая доставка',
    text: 'Отправляем заказы в день оформления. По Москве — курьером за 1–2 часа.',
  },
  {
    icon: '🌱',
    title: 'Проверенные бренды',
    text: 'Работаем только с производителями, которые подтвердили качество и состав.',
  },
  {
    icon: '💬',
    title: 'Помощь в выборе',
    text: 'Подскажем, чем кормить питомца и что учесть при выборе аксессуаров.',
  },
  {
    icon: '🤝',
    title: 'Поддержка приютов',
    text: 'Передаём часть выручки и корма животным, которые ищут новый дом.',
  },
];

function StoriesCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (delta) => {
    setIndex((current) => (current + delta + slides.length) % slides.length);
  };

  const slide = slides[index];

  return (
    <section className="section" id="stories" aria-label="Истории и подборки">
      <div
        className="story-carousel"
        role="region"
        aria-roledescription="карусель"
        aria-label="Подборки товаров"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div
          className="story-slide"
          style={{ backgroundImage: `url(${imageUrl(slide.image)})` }}
          role="group"
          aria-roledescription="слайд"
          aria-label={`${index + 1} из ${slides.length}`}
        >
          <div className="story-slide__content">
            <span className="story-slide__eyebrow">{slide.category}</span>
            <h2 className="h3">{slide.title}</h2>
            <p>{slide.text}</p>
            <Link className="btn" to={slide.href}>{slide.cta}</Link>
          </div>
        </div>

        <div className="carousel-indicators" role="group" aria-label="Выбор слайда">
          {slides.map((item, itemIndex) => (
            <button
              key={item.title}
              type="button"
              className={itemIndex === index ? 'active' : ''}
              aria-label={`Слайд ${itemIndex + 1}: ${item.category}`}
              aria-current={itemIndex === index ? 'true' : undefined}
              onClick={() => setIndex(itemIndex)}
            />
          ))}
        </div>
        <button
          className="carousel-control-prev"
          type="button"
          aria-label="Предыдущий слайд"
          onClick={() => go(-1)}
        >
          <span className="carousel-control-prev-icon" aria-hidden="true" />
        </button>
        <button
          className="carousel-control-next"
          type="button"
          aria-label="Следующий слайд"
          onClick={() => go(1)}
        >
          <span className="carousel-control-next-icon" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <span className="section-eyebrow">Вопросы и ответы</span>
      <h2 className="section-title mb-3" id="faq-title">Частые вопросы</h2>
      <div className="accordion faq-accordion">
        {faqs.map((item, index) => {
          const open = openIndex === index;
          return (
            <div className="accordion-item" key={item.q}>
              <h3 className="accordion-header">
                <button
                  className={`accordion-button${open ? '' : ' collapsed'}`}
                  type="button"
                  aria-expanded={open}
                  aria-controls={`faq-panel-${index}`}
                  id={`faq-button-${index}`}
                  onClick={() => setOpenIndex(open ? -1 : index)}
                >
                  {item.q}
                </button>
              </h3>
              <div
                id={`faq-panel-${index}`}
                role="region"
                aria-labelledby={`faq-button-${index}`}
                className={`accordion-collapse collapse${open ? ' show' : ''}`}
              >
                <div className="accordion-body">{item.a}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { charity, donate } = useShop();
  const [amount, setAmount] = useState(500);
  const percent = Math.min(100, Math.round((charity / charityGoal) * 100));
  const remaining = Math.max(0, charityGoal - charity);

  const submitDonation = (event) => {
    event.preventDefault();
    donate(amount);
  };

  return (
    <>
      <div className="container">
        <section className="hero" aria-labelledby="hero-title">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <span className="hero__eyebrow">🐾 Зоомагазин с заботой</span>
              <h1 className="hero__title" id="hero-title">
                Всё для питомца — от корма до <em>уютной лежанки</em>
              </h1>
              <p className="hero__text">
                Подбираем питание, игрушки и аксессуары для кошек, собак, грызунов, птиц и рыб.
                Поможем выбрать и привезём в день заказа.
              </p>
              <div className="hero__actions">
                <Link className="btn btn-primary btn-lg" to="/catalog">Перейти в каталог</Link>
                <button
                  className="btn btn-outline-primary btn-lg"
                  type="button"
                  onClick={() => document.getElementById('charity')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Помочь приюту
                </button>
              </div>
              <div className="hero__stats">
                <div className="hero__stat"><strong>1 200+</strong><span>товаров в наличии</span></div>
                <div className="hero__stat"><strong>4.9 / 5</strong><span>средняя оценка</span></div>
                <div className="hero__stat"><strong>2 часа</strong><span>доставка по Москве</span></div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero__media">
                <img
                  className="hero__image"
                  src={imageUrl('images/cat-hero.webp')}
                  alt="Питомцы зоомагазина «Лапки и Хвосты»"
                  width="900"
                  height="700"
                  fetchPriority="high"
                  decoding="async"
                />
                <div className="hero__float">
                  <span className="hero__float-icon" aria-hidden="true">🚚</span>
                  <span>Бесплатная доставка<small>при заказе от 3 000 ₽</small></span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="container">
        <div className="section section--tight">
          <h2 className="visually-hidden">Преимущества магазина</h2>
          <div className="row g-3 g-lg-4">
            {features.map((feature) => (
              <div className="col-sm-6 col-lg-3" key={feature.title}>
                <article className="feature-card">
                  <span className="feature-card__icon" aria-hidden="true">{feature.icon}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container">
        <section className="section" id="popular" aria-labelledby="popular-title">
          <div className="section-heading">
            <div className="section-heading__text">
              <span className="section-eyebrow">Выбор покупателей</span>
              <h2 className="section-title" id="popular-title">Популярные товары</h2>
              <p className="section-subtitle">
                То, что чаще всего берут для кошек и собак. Все товары есть в наличии.
              </p>
            </div>
            <div className="section-heading__action">
              <Link className="btn btn-outline-primary" to="/catalog">Смотреть все</Link>
            </div>
          </div>
          <div className="row g-4">
            {popularProducts.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                columnClass="col-12 col-sm-6 col-lg-3"
              />
            ))}
          </div>
        </section>
      </div>

      <div className="container">
        <StoriesCarousel />
      </div>

      <div className="container">
        <section className="section" id="charity" aria-labelledby="charity-title">
          <div className="charity-card">
            <span className="charity-card__emoji" aria-hidden="true">🐶</span>
            <div className="charity-card__content">
              <span className="section-eyebrow">Добрые дела</span>
              <h2 className="section-title" id="charity-title">
                Собираем корм для приюта «Добрые лапы»
              </h2>
              <p className="section-subtitle mb-3">
                Часть выручки идёт на закупку корма для животных, которые ищут дом.
                Помогите собрать 40 000 ₽ — этого хватит на месяц питания.
              </p>
              <div className="charity-stats">
                <span>Собрано <strong>{formatPrice(charity)}</strong> из {formatPrice(charityGoal)}</span>
                <span>{percent}%</span>
              </div>
              <div
                className="progress charity-progress"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-label="Прогресс сбора корма для приюта"
              >
                <div className="progress-bar" style={{ width: `${percent}%` }} />
              </div>
              <form className="charity-donation-form" onSubmit={submitDonation}>
                {[300, 500, 1000].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setAmount(value)}
                  >
                    {formatPrice(value)}
                  </button>
                ))}
                <label className="visually-hidden" htmlFor="charity-amount">
                  Сумма помощи в рублях
                </label>
                <input
                  id="charity-amount"
                  className="form-control"
                  type="number"
                  min="100"
                  step="50"
                  placeholder="Своя сумма"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
                <button type="submit" className="btn btn-primary">Поддержать</button>
              </form>
              <p className="charity-note">
                Сбор ведётся вместе с приютом «Добрые лапы». Сумма сохраняется в этом браузере —
                её можно увеличить в любой момент.
                {remaining > 0 && ` Осталось собрать ${formatPrice(remaining)}.`}
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="container">
        <section className="section" id="articles" aria-labelledby="articles-title">
          <div className="section-heading">
            <div className="section-heading__text">
              <span className="section-eyebrow">Полезное</span>
              <h2 className="section-title" id="articles-title">Советы для заботливых хозяев</h2>
              <p className="section-subtitle">
                Короткие статьи, которые помогают выбрать корм, подготовить дом к появлению
                питомца и ухаживать за ним без лишнего стресса.
              </p>
            </div>
          </div>
          <div className="row g-4">
            {articles.map((article) => (
              <div className="col-12 col-md-6 col-lg-4" key={article.slug}>
                <Link className="article-card" to={article.href}>
                  <div className="article-card__media">
                    <img src={imageUrl(article.image)} alt={article.title} width="800" height="500" loading="lazy" decoding="async" />
                  </div>
                  <div className="article-card__body">
                    <span className="article-card__date">
                      {article.category} · {article.date}
                    </span>
                    <h3 className="article-card__title">{article.title}</h3>
                    <p className="article-card__text">{article.excerpt}</p>
                    <span className="article-card__more">Читать статью →</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="container">
        <Faq />
      </div>
    </>
  );
}
