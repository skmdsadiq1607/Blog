import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/posts/${id}`);
        setPost(data.post);
      } catch (err) {
        setError(getErrorMessage(err, 'Could not load this blog post.'));
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this post?');
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.delete(`/posts/${id}`);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete post.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="state-box">Loading post...</div>;
  }

  if (error && !post) {
    return (
      <div className="state-box">
        <h3>Oops!</h3>
        <p>{error}</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  const isAuthor = user && post?.author && user.id === post.author._id;

  return (
    <div>
      <Link to="/" className="back-link">
        ← Back to all posts
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      <article className="post-detail">
        {post.imageUrl && !imgError && (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="post-detail-image"
            onError={() => setImgError(true)}
          />
        )}

        <div className="post-detail-inner">
          <h1 className="post-detail-title">{post.title}</h1>

          <div className="post-detail-meta">
            <div>
              By <strong className="blog-card-author">{post.author?.name || 'Unknown'}</strong> ·{' '}
              {formatDate(post.createdAt)}
            </div>

            {isAuthor && (
              <div className="dashboard-actions">
                <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">
                  Edit Post
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="btn btn-danger btn-sm"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          <p className="post-detail-description">{post.description}</p>

          <div className="post-detail-content">{post.content}</div>
        </div>
      </article>
    </div>
  );
};

export default PostDetail;
