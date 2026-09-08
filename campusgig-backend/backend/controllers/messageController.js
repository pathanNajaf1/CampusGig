const asyncHandler = require('express-async-handler');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const createNotification = require('../utils/createNotification');

// @desc    Start (or fetch existing) conversation with another user
// @route   POST /api/messages/conversations
// @access  Private
const startConversation = asyncHandler(async (req, res) => {
  const { recipientId, gigId } = req.body;

  if (!recipientId) {
    res.status(400);
    throw new Error('recipientId is required');
  }

  if (recipientId === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot message yourself');
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, recipientId] },
    gig: gigId || null,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
      gig: gigId || null,
    });
  }

  conversation = await conversation.populate('participants', 'name avatar role');

  res.status(201).json({ success: true, data: conversation });
});

// @desc    Get all conversations for logged-in user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name avatar role')
    .populate('gig', 'title')
    .sort({ lastMessageAt: -1 });

  res.json({ success: true, data: conversations });
});

// @desc    Get messages in a conversation (supports polling with ?after=timestamp)
// @route   GET /api/messages/conversations/:id?after=ISODate
// @access  Private
const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  if (!conversation.participants.map(String).includes(req.user._id.toString())) {
    res.status(403);
    throw new Error('Not authorized to view this conversation');
  }

  const query = { conversation: req.params.id };
  if (req.query.after) {
    query.createdAt = { $gt: new Date(req.query.after) };
  }

  const messages = await Message.find(query)
    .populate('sender', 'name avatar')
    .sort({ createdAt: 1 });

  // Mark fetched messages as read by this user
  await Message.updateMany(
    { conversation: req.params.id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );

  res.json({ success: true, data: messages });
});

// @desc    Send a message in a conversation
// @route   POST /api/messages/conversations/:id
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    res.status(400);
    throw new Error('Message text is required');
  }

  const conversation = await Conversation.findById(req.params.id);

  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  if (!conversation.participants.map(String).includes(req.user._id.toString())) {
    res.status(403);
    throw new Error('Not authorized to message in this conversation');
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text: text.trim(),
    readBy: [req.user._id],
  });

  conversation.lastMessage = text.trim().slice(0, 100);
  conversation.lastMessageAt = new Date();
  await conversation.save();

  const recipientId = conversation.participants.find(
    (p) => p.toString() !== req.user._id.toString()
  );

  await createNotification({
    recipient: recipientId,
    type: 'new_message',
    message: `${req.user.name} sent you a message`,
    link: `/messages/${conversation._id}`,
    relatedUser: req.user._id,
  });

  const populated = await message.populate('sender', 'name avatar');

  res.status(201).json({ success: true, data: populated });
});

// @desc    Get total unread message count across all of the user's conversations
// @route   GET /api/messages/unread-count
// @access  Private
const getUnreadCount = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id }).select('_id');
  const conversationIds = conversations.map((c) => c._id);

  const count = await Message.countDocuments({
    conversation: { $in: conversationIds },
    sender: { $ne: req.user._id },
    readBy: { $ne: req.user._id },
  });

  res.json({ success: true, data: { count } });
});

module.exports = { startConversation, getConversations, getMessages, sendMessage, getUnreadCount };
