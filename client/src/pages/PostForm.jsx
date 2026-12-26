import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const PostForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!isEditing) return;

    const loadPost = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/posts/${id}`);
        const post = data.post;

        if (post.author?._id !== user?.id) {
          setError('You are not allowed to edit this post.');
          setLoading(false);
          return;
        }

        setTitle(post.title);
        setDescription(post.description);
        setContent(post.content);
        setImageUrl(post.imageUrl || '');
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load post for editing.'));
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id, isEditing, user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !content.trim()) {
      setError('Title, description, and content are required.');
      return;
    }

    if (imageUrl.trim() && !isValidHttpUrl(imageUrl.trim())) {
      setError('Image URL must start with http:// or https://');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim(),
      };

      if (isEditing) {
        await api.put(`/posts/${id}`, payload);
        navigate(`/posts/${id}`);
      } else {
        const { data } = await api.post('/posts', payload);
        navigate(`/posts/${data.post._id}`);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save blog post.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="state-box">Loading post editor...</div>;
  }

  return (
    <div>
      <Link to="/dashboard" className="back-link">
        ← Back to Dashboard
      </Link>

      <div className="form-card form-card-lg">
        <h1>{isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}</h1>
        <p className="form-subtitle">
          {isEditing
            ? 'Update your post details and save changes.'
            : 'Write a clear title, a short summary, and your full article below.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              className="input"
              placeholder="e.g. Getting Started with the MERN Stack"
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Short Description</label>
            <textarea
              id="description"
              className="textarea textarea-sm"
              placeholder="A brief summary shown on the home page card..."
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <span className="form-hint">{description.length}/400 characters</span>
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">Cover Image URL (optional)</label>
            <input
              id="imageUrl"
              type="url"
              className="input"
              placeholder="https://images.unsplash.com/photo-..."
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewError(false);
              }}
            />
            {imageUrl.trim() && isValidHttpUrl(imageUrl.trim()) && !previewError && (
              <div className="image-preview">
                <img
                  src={imageUrl.trim()}
                  alt="Cover preview"
                  onError={() => setPreviewError(true)}
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              className="textarea"
              placeholder="Write your full blog post here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Publishing...'
                : isEditing
                  ? 'Save Changes'
                  : 'Publish Post'}
            </button>
            <Link to="/dashboard" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostForm;
