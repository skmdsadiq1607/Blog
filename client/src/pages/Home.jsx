import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';

const Home = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts', {
        params: query.trim() ? { search: query.trim() } : {},
      });
      setPosts(data.posts);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load blog posts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveQuery(search);
    fetchPosts(search);
  };

  const handleClear = () => {
    setSearch('');
    setActiveQuery('');
    fetchPosts('');
  };

  return (
    <div>
      <section className="hero">
        <div className="hero-top">
          <div>
            <h1>Ideas worth reading and sharing.</h1>
            <p>
              Discover articles from our community, or sign in to publish and manage your own blog
              posts.
            </p>
          </div>
          {user ? (
            <Link to="/create" className="btn btn-primary">
              + Create New Post
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary">
              Start Writing
            </Link>
          )}
        </div>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="input"
            placeholder="Search posts by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {activeQuery && (
            <button type="button" className="btn btn-outline" onClick={handleClear}>
              Clear
            </button>
          )}
        </form>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="state-box">Loading blog posts...</div>
      ) : posts.length === 0 ? (
        <div className="state-box">
          <h3>{activeQuery ? 'No matching posts found' : 'No blog posts yet'}</h3>
          <p>
            {activeQuery
              ? `Try a different search term than "${activeQuery}".`
              : 'Be the first one to publish a story on BlueInk.'}
          </p>
          {!activeQuery && user && (
            <Link to="/create" className="btn btn-primary">
              Write the First Post
            </Link>
          )}
        </div>
      ) : (
        <section className="posts-grid">
          {posts.map((post) => (
            <BlogCard key={post._id} post={post} />
          ))}
        </section>
      )}
    </div>
  );
};

export default Home;
