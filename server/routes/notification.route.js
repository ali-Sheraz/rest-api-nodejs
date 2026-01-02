const express = require('express'),
      router = express.Router();
      withAuth = require('../middleware');

// Models
let notificationSchema = require('../Models/Notification');

// Get all notifications for a user
router.get('/:userId', withAuth, async (req, res) => {
  try {
    const notifications = await notificationSchema.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(notifications);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get unread notifications count
router.get('/unread/:userId', withAuth, async (req, res) => {
  try {
    const count = await notificationSchema.countDocuments({ 
      userId: req.params.userId, 
      read: false 
    });
    
    res.json({ count });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Mark notification as read
router.put('/read/:id', withAuth, async (req, res) => {
  try {
    const notification = await notificationSchema.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).send("Notification not found");
    }
    
    res.json(notification);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Mark all notifications as read
router.put('/read-all/:userId', withAuth, async (req, res) => {
  try {
    const result = await notificationSchema.updateMany(
      { userId: req.params.userId, read: false },
      { read: true }
    );
    
    res.json({ updated: result.modifiedCount });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Create notification (internal use)
router.post('/', async (req, res) => {
  try {
    const notification = new notificationSchema({
      userId: req.body.userId,
      title: req.body.title,
      message: req.body.message,
      type: req.body.type || 'system',
      relatedLoadId: req.body.relatedLoadId
    });

    const savedNotification = await notification.save();
    res.json(savedNotification);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Delete notification
router.delete('/:id', withAuth, async (req, res) => {
  try {
    await notificationSchema.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;

