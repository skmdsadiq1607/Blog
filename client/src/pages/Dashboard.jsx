import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const Dashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchMyPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts/my-posts');
      setPosts(data.posts);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your posts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const handleDelete = async (postId) => {
    const confirmed = window.confirm('Are you sure you want to delete this blog post?');
    if (!confirmed) return;

    setDeletingId(postId);
    setError('');
    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete post.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <section className="dashboard-header">
        <div>
          <h1>{user?.name}&apos;s Dashboard</h1>
          <p>
            You have published <strong>{posts.length}</strong>{' '}
            {posts.length === 1 ? 'post' : 'posts'}.
          </p>
        </div>
        <Link to="/create" className="btn btn-primary">
          + Create New Post
        </Link>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="state-box">Loading your posts...</div>
      ) : posts.length === 0 ? (
        <div className="state-box">
          <h3>You haven&apos;t written any posts yet</h3>
          <p>Create your first blog post to share your thoughts with everyone.</p>
          <Link to="/create" className="btn btn-primary">
            Write Your First Post
          </Link>
        </div>
      ) : (
        <div className="dashboard-list">
          {posts.map((post) => (
            <div key={post._id} className="dashboard-item">
              <div className="dashboard-item-main">
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt={post.title} className="dashboard-thumb" />
                ) : (
                  <div className="dashboard-thumb">No Image</div>
                )}

                <div className="dashboard-item-info">
                  <h3>{post.title}</h3>
                  <p>{post.description}</p>
                  <div className="dashboard-item-date">
                    Published {formatDate(post.createdAt)}
                  </div>
                </div>
              </div>

              <div className="dashboard-actions">
                <Link to={`/posts/${post._id}`} className="btn btn-outline btn-sm">
                  View
                </Link>
                <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post._id)}
                  disabled={deletingId === post._id}
                  className="btn btn-danger btn-sm"
                >
                  {deletingId === post._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
