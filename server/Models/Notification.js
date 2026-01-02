const mongoose = require('mongoose');
const Schema = mongoose.Schema;

let notificationSchema = new Schema({
  userId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['load_assigned', 'load_completed', 'status_update', 'system'],
    default: 'system'
  },
  read: {
    type: Boolean,
    default: false
  },
  relatedLoadId: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
    collection: 'notifications'
  })

module.exports = mongoose.model('notification', notificationSchema)

