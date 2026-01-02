const mongoose = require('mongoose');
const Schema = mongoose.Schema;

let loadSchema = new Schema({
  created_by: {
    type: String
  },
  logs: {
    type: Map,
    of: String
  },
  assigned_to: {
    type:  String
  },
  status: {
    type: String,
    default: 'POSTED'
  },
  state: {
    type: String,
    default: 'New'
  },
  dimensions: {
    type: Object,
    of: Number
  },
  payload: {
    type: Number
  },
  pickupLocation: {
    type: String
  },
  deliveryLocation: {
    type: String
  },
  description: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  history: [{
    status: String,
    state: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }]
}, {
    collection: 'loads'
  })

module.exports = mongoose.model('load', loadSchema)