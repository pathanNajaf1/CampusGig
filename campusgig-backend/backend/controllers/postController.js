const asyncHandler = require('express-async-handler');
const Post = require('../models/Post');
const createNotification = require('../utils/createNotification');

// @desc    Get the feed (paginated, newest first)
// @route   GET /api/posts?page=&limit=
// @access  Public
const getFeed = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [posts, total] = await Promise.all([
    Post.find()
      .populate('author', 'name role avatar university')
      .populate('comments.author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Post.countDocuments(),
  ]);

  res.json({
    success: true,
    data: posts,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    res.status(400);
    throw new Error('Post content is required');
  }

  const post = await Post.create({
    author: req.user._id,
    content: content.trim(),
  });

  const populated = await post.populate('author', 'name role avatar university');

  res.status(201).json({ success: true, data: populated });
});

// @desc    Toggle like on a post
// @route   PUT /api/posts/:id/like
// @access  Private
const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const alreadyLiked = post.likes.some((id) => id.toString() === req.user._id.toString());

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
  } else {
    post.likes.push(req.user._id);

    if (post.author.toString() !== req.user._id.toString()) {
      await createNotification({
        recipient: post.author,
        type: 'new_like',
        message: `${req.user.name} liked your post`,
        link: '/feed',
        relatedUser: req.user._id,
      });
    }
  }

  await post.save();

  res.json({ success: true, data: { likes: post.likes, liked: !alreadyLiked } });
});

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    res.status(400);
    throw new Error('Comment text is required');
  }

  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  post.comments.push({ author: req.user._id, text: text.trim() });
  await post.save();

  if (post.author.toString() !== req.user._id.toString()) {
    await createNotification({
      recipient: post.author,
      type: 'new_comment',
      message: `${req.user.name} commented on your post`,
      link: '/feed',
      relatedUser: req.user._id,
    });
  }

  const populated = await post.populate('comments.author', 'name avatar');

  res.status(201).json({ success: true, data: populated.comments[populated.comments.length - 1] });
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (author only)
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.author.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this post');
  }

  await post.deleteOne();

  res.json({ success: true, message: 'Post deleted' });
});

module.exports = { getFeed, createPost, toggleLike, addComment, deletePost };
