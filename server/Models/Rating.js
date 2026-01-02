const mongoose = require('mongoose');
const Schema = mongoose.Schema;

let ratingSchema = new Schema({
  loadId: {
    type: String,
    required: true
  },
  ratedBy: {
    type: String,
    required: true
  },
  ratedTo: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
    collection: 'ratings'
  })

module.exports = mongoose.model('rating', ratingSchema)

