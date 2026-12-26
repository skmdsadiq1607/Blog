const mongoose = require('mongoose');
const Post = require('../models/Post');

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

// @desc    Get all blog posts (with optional search)
// @route   GET /api/posts
// @access  Public
const getAllPosts = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const posts = await Post.find(filter)
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts created by the logged-in user
// @route   GET /api/posts/my-posts
// @access  Private
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single blog post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const post = await Post.findById(id).populate('author', 'name email');
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    res.status(200).json({ post });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { title, description, content, imageUrl } = req.body;

    if (!title || !description || !content) {
      return res.status(400).json({ message: 'Title, description, and content are required' });
    }

    const cleanImageUrl = imageUrl ? imageUrl.trim() : '';
    if (!isValidHttpUrl(cleanImageUrl)) {
      return res.status(400).json({ message: 'Image URL must start with http:// or https://' });
    }

    const post = await Post.create({
      title: title.trim(),
      description: description.trim(),
      content: content.trim(),
      imageUrl: cleanImageUrl,
      author: req.user._id,
    });

    const populatedPost = await post.populate('author', 'name email');

    res.status(201).json({
      message: 'Post created successfully',
      post: populatedPost,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing blog post (author only)
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // Only the post author can edit it
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not allowed to edit this post' });
    }

    const { title, description, content, imageUrl } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      post.title = title.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ message: 'Description cannot be empty' });
      }
      post.description = description.trim();
    }

    if (content !== undefined) {
      if (!content.trim()) {
        return res.status(400).json({ message: 'Content cannot be empty' });
      }
      post.content = content.trim();
    }

    if (imageUrl !== undefined) {
      const cleanImageUrl = imageUrl.trim();
      if (!isValidHttpUrl(cleanImageUrl)) {
        return res.status(400).json({ message: 'Image URL must start with http:// or https://' });
      }
      post.imageUrl = cleanImageUrl;
    }

    await post.save();
    const updatedPost = await post.populate('author', 'name email');

    res.status(200).json({
      message: 'Post updated successfully',
      post: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blog post (author only)
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // Only the post author can delete it
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not allowed to delete this post' });
    }

    await post.deleteOne();

    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPosts,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
