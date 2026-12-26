import { useState } from 'react';
import { Link } from 'react-router-dom';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const BlogCard = ({ post }) => {
  const [imgError, setImgError] = useState(false);
  const showImage = post.imageUrl && !imgError;

  return (
    <article className="blog-card">
      <Link to={`/posts/${post._id}`} className="blog-card-image-wrap">
        {showImage ? (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="blog-card-image"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="blog-card-placeholder">BlueInk Article</div>
        )}
      </Link>

      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span className="blog-card-author">{post.author?.name || 'Unknown Author'}</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>

        <Link to={`/posts/${post._id}`}>
          <h2 className="blog-card-title">{post.title}</h2>
        </Link>

        <p className="blog-card-desc">{post.description}</p>

        <div className="blog-card-footer">
          <Link to={`/posts/${post._id}`} className="read-more">
            Read more →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
