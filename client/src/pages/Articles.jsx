import ArticleCard from "../components/ArticleCard";
import { LoadingSpinner } from "../components/LoadingOverlay";
import useApi from "../hooks/useApi";
import { Link } from "react-router-dom";

const formatDate = (value) =>
  value ? new Intl.DateTimeFormat("vi-VN").format(new Date(value)) : "";

export default function Articles() {
  const { data: articles, loading, error } = useApi("/api/articles", []);
  const featured = articles[0];
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Cẩm nang LostusTours</p>
          <h1>Chuyện đi & chuyện kể</h1>
          <p>Kinh nghiệm, cảm hứng và những câu chuyện trên khắp nẻo đường.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {featured && (
            <Link
              className="featured-article"
              to={`/articles/${featured.slug}`}
            >
              <div className="featured-art article-image-1">
                {featured.thumbnail && <img src={featured.thumbnail} alt="" />}
              </div>
              <div className="featured-content">
                <span className="article-label">
                  {featured.category} · Nổi bật
                </span>
                <h2>{featured.title}</h2>
                <p className="section-copy">{featured.excerpt}</p>
                <span className="article-date">
                  {formatDate(featured.date)} · {featured.readTime}
                </span>
              </div>
            </Link>
          )}
          <div className="section-heading">
            <div>
              <p className="eyebrow">Bài viết mới</p>
              <h2 className="section-title">Gợi ý cho người mê xê dịch</h2>
            </div>
          </div>
          <div className="article-grid">
            {loading && (
              <LoadingSpinner
                className="grid-loading"
                message="Đang tải bài viết..."
              />
            )}
            {error && <p className="empty-state">{error}</p>}
            {articles.slice(1).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
