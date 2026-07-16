export default function ArticleCard({ article }) {
  const date = article.date
    ? new Intl.DateTimeFormat("vi-VN").format(new Date(article.date))
    : "";
  return (
    <article className="article-card">
      <div className={`article-image article-image-${article.id}`} />
      <div className="article-body">
        <span className="article-label">{article.category}</span>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        <span className="article-date">
          {date} · {article.readTime}
        </span>
      </div>
    </article>
  );
}
