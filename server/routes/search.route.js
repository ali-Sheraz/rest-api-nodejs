const express = require('express'),
      router = express.Router();
      withAuth = require('../middleware');

// Models
let loadSchema = require('../Models/Load');

// Search and filter loads
router.get('/', withAuth, async (req, res) => {
  try {
    const { 
      status, 
      state, 
      minPayload, 
      maxPayload,
      pickupLocation,
      deliveryLocation,
      createdBy,
      assignedTo,
      page = 1,
      limit = 10
    } = req.query;

    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by state
    if (state) {
      query.state = state;
    }

    // Filter by payload range
    if (minPayload || maxPayload) {
      query.payload = {};
      if (minPayload) query.payload.$gte = Number(minPayload);
      if (maxPayload) query.payload.$lte = Number(maxPayload);
    }

    // Filter by pickup location
    if (pickupLocation) {
      query.pickupLocation = { $regex: pickupLocation, $options: 'i' };
    }

    // Filter by delivery location
    if (deliveryLocation) {
      query.deliveryLocation = { $regex: deliveryLocation, $options: 'i' };
    }

    // Filter by creator
    if (createdBy) {
      query.created_by = createdBy;
    }

    // Filter by assigned driver
    if (assignedTo) {
      query.assigned_to = assignedTo;
    }

    const skip = (page - 1) * limit;

    const loads = await loadSchema.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await loadSchema.countDocuments(query);

    res.json({
      loads,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;

