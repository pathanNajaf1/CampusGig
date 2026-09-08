const Notification = require('../models/Notification');

/**
 * Creates a notification document.
 * @param {Object} params
 * @param {String} params.recipient - User ID receiving the notification
 * @param {String} params.type - One of the Notification enum types
 * @param {String} params.message - Human-readable message
 * @param {String} [params.link] - Frontend route to navigate to
 * @param {String} [params.relatedGig] - Gig ID, if applicable
 * @param {String} [params.relatedUser] - User ID, if applicable (e.g. who triggered it)
 */
const createNotification = async ({
  recipient,
  type,
  message,
  link = '',
  relatedGig = null,
  relatedUser = null,
}) => {
  try {
    await Notification.create({
      recipient,
      type,
      message,
      link,
      relatedGig,
      relatedUser,
    });
  } catch (error) {
    // Notification failures shouldn't break the main request flow
    console.error('Failed to create notification:', error.message);
  }
};

module.exports = createNotification;
