import { Fragment, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Link2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ArticleCard from "../components/ArticleCard";
import { LoadingSpinner } from "../components/LoadingOverlay";
import useApi from "../hooks/useApi";

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date(value))
    : "";

const isSafeUrl = (value = "") =>
  /^(https?:|mailto:|tel:|\/|#)/i.test(value.trim());

function renderHtmlNode(node, key) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;

  const tag = node.tagName.toLowerCase();
  const children = Array.from(node.childNodes).map((child, index) =>
    renderHtmlNode(child, `${key}-${index}`),
  );

  switch (tag) {
    case "p":
      return <p key={key}>{children}</p>;
    case "h1":
    case "h2":
      return <h2 key={key}>{children}</h2>;
    case "h3":
    case "h4":
    case "h5":
    case "h6":
      return <h3 key={key}>{children}</h3>;
    case "ul":
      return <ul key={key}>{children}</ul>;
    case "ol":
      return <ol key={key}>{children}</ol>;
    case "li":
      return <li key={key}>{children}</li>;
    case "strong":
    case "b":
      return <strong key={key}>{children}</strong>;
    case "em":
    case "i":
      return <em key={key}>{children}</em>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "br":
      return <br key={key} />;
    case "a": {
      const href = node.getAttribute("href") || "";
      const external = /^https?:/i.test(href);
      return isSafeUrl(href) ? (
        <a
          key={key}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
        >
          {children}
        </a>
      ) : (
        <Fragment key={key}>{children}</Fragment>
      );
    }
    case "img": {
      const src = node.getAttribute("src") || "";
      return isSafeUrl(src) ? (
        <img
          key={key}
          src={src}
          alt={node.getAttribute("alt") || "Hình minh họa bài viết"}
          loading="lazy"
        />
      ) : null;
    }
    default:
      return <Fragment key={key}>{children}</Fragment>;
  }
}

function renderPlainContent(content) {
  return String(content || "")
    .split(/\n\s*\n/)
    .filter((block) => block.trim())
    .map((block, index) => {
      const text = block.trim();
      const heading = text.match(/^(#{1,3})\s+(.+)/);
      if (heading) {
        const HeadingTag = heading[1].length === 1 ? "h2" : "h3";
        return <HeadingTag key={index}>{heading[2]}</HeadingTag>;
      }

      const lines = text.split(/\r?\n/).map((line) => line.trim());
      if (lines.every((line) => /^[-•]\s+/.test(line))) {
        return (
          <ul key={index}>
            {lines.map((line, lineIndex) => (
              <li key={lineIndex}>{line.replace(/^[-•]\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      if (text.startsWith("> "))
        return <blockquote key={index}>{text.slice(2)}</blockquote>;
      return <p key={index}>{text}</p>;
    });
}

function ArticleContent({ content }) {
  const value = String(content || "").trim();
  if (!value) return <p>Nội dung bài viết đang được cập nhật.</p>;

  if (typeof DOMParser !== "undefined" && /<[a-z][\s\S]*>/i.test(value)) {
    const document = new DOMParser().parseFromString(value, "text/html");
    return Array.from(document.body.childNodes).map((node, index) =>
      renderHtmlNode(node, `content-${index}`),
    );
  }
  return renderPlainContent(value);
}

export default function ArticleDetail() {
  const { slug } = useParams();
  const { data: article, loading, error } = useApi(`/api/articles/${slug}`);
  const { data: articles, loading: articlesLoading } = useApi(
    "/api/articles",
    [],
  );
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const copyArticleLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("Đã sao chép liên kết");
    } catch {
      setCopyStatus(
        "Không thể sao chép. Hãy dùng liên kết trên thanh địa chỉ.",
      );
    }
  };

  if (loading)
    return (
      <div className="container detail-state">
        <LoadingSpinner message="Đang tải bài viết..." />
      </div>
    );

  if (
    error ||
    !article ||
    typeof article !== "object" ||
    Array.isArray(article)
  )
    return (
      <div className="container detail-state">
        <div className="article-error-state">
          <BookOpen size={38} />
          <h1>Chưa tìm thấy bài viết</h1>
          <p>
            {error || "Bài viết này không tồn tại hoặc chưa được xuất bản."}
          </p>
          <Link className="btn btn-primary" to="/articles">
            Xem tất cả bài viết
          </Link>
        </div>
      </div>
    );

  const relatedArticles = articles
    .filter((item) => item.slug !== article.slug)
    .sort(
      (first, second) =>
        Number(second.category === article.category) -
        Number(first.category === article.category),
    )
    .slice(0, 3);
  const imageTone = ((Number(article.id) - 1) % 6) + 1;

  return (
    <>
      <section className={`article-detail-hero article-image-${imageTone}`}>
        {article.thumbnail && (
          <img
            className="article-detail-cover"
            src={article.thumbnail}
            alt={`Ảnh bìa ${article.title}`}
          />
        )}
        <div className="article-detail-overlay" />
        <div className="container article-hero-content">
          <Link to="/articles" className="back-link">
            <ArrowLeft size={17} /> Cẩm nang du lịch
          </Link>
          <span className="article-hero-category">
            {article.category || "Cẩm nang"}
          </span>
          <h1>{article.title}</h1>
          {article.excerpt && (
            <p className="article-hero-lead">{article.excerpt}</p>
          )}
          <div className="article-hero-meta">
            <span>
              <CalendarDays size={17} /> {formatDate(article.date)}
            </span>
            <span>
              <Clock3 size={17} /> {article.readTime}
            </span>
          </div>
        </div>
      </section>

      <section className="section article-detail-section">
        <div className="container article-detail-layout">
          <article className="article-reading-card">
            {article.excerpt && (
              <p className="article-intro">{article.excerpt}</p>
            )}
            <div className="article-prose">
              <ArticleContent content={article.content || article.excerpt} />
            </div>
            <div className="article-inline-cta">
              <div>
                <span>Sẵn sàng lên đường?</span>
                <h2>Biến cảm hứng thành một hành trình đáng nhớ</h2>
                <p>
                  Khám phá những tour được LostusTours chọn lọc và thiết kế chỉn
                  chu.
                </p>
              </div>
              <Link className="btn btn-light" to="/tours">
                Khám phá tour <ArrowRight size={17} />
              </Link>
            </div>
          </article>

          <aside className="article-sidebar">
            <div className="article-sidebar-card">
              <span className="sidebar-eyebrow">Cẩm nang LostusTours</span>
              <h2>Thông tin bài viết</h2>
              <dl className="article-info-list">
                <div>
                  <dt>Chuyên mục</dt>
                  <dd>{article.category || "Cẩm nang"}</dd>
                </div>
                <div>
                  <dt>Ngày đăng</dt>
                  <dd>{formatDate(article.date)}</dd>
                </div>
                <div>
                  <dt>Thời gian đọc</dt>
                  <dd>{article.readTime}</dd>
                </div>
              </dl>
              <button
                className="btn btn-outline article-share-button"
                type="button"
                onClick={copyArticleLink}
              >
                <Link2 size={17} /> Sao chép liên kết
              </button>
              <p className="copy-status" aria-live="polite">
                {copyStatus}
              </p>
            </div>
          </aside>
        </div>
      </section>

      {(articlesLoading || relatedArticles.length > 0) && (
        <section className="section article-related-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Đọc tiếp</p>
                <h2 className="section-title">Có thể bạn sẽ thích</h2>
              </div>
              <Link className="btn btn-outline" to="/articles">
                Tất cả bài viết <ArrowRight size={17} />
              </Link>
            </div>
            <div className="article-grid">
              {articlesLoading ? (
                <LoadingSpinner
                  className="grid-loading"
                  message="Đang tải bài viết liên quan..."
                />
              ) : (
                relatedArticles.map((item) => (
                  <ArticleCard key={item.id} article={item} />
                ))
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
