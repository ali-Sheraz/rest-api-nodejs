const express = require('express'),
      router = express.Router();
      withAuth = require('../middleware');

// Models
let loadSchema = require('../Models/Load');
let userSchema = require('../Models/User');
let truckSchema = require('../Models/Truck');
let ratingSchema = require('../Models/Rating');

// Get dashboard statistics
router.get('/stats/:userId', withAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await userSchema.findById(userId);
    
    if (!user) {
      return res.status(404).send("User not found");
    }

    let stats = {};

    if (user.role === 'shipper') {
      // Shipper statistics
      const totalLoads = await loadSchema.countDocuments({ created_by: userId });
      const postedLoads = await loadSchema.countDocuments({ created_by: userId, status: 'POSTED' });
      const assignedLoads = await loadSchema.countDocuments({ created_by: userId, status: 'ASSIGNED' });
      const shippedLoads = await loadSchema.countDocuments({ created_by: userId, status: 'SHIPPED' });
      
      stats = {
        totalLoads,
        postedLoads,
        assignedLoads,
        shippedLoads,
        pendingLoads: postedLoads
      };
    } else if (user.role === 'driver') {
      // Driver statistics
      const totalLoads = await loadSchema.countDocuments({ assigned_to: userId });
      const activeLoads = await loadSchema.countDocuments({ assigned_to: userId, status: 'ASSIGNED' });
      const completedLoads = await loadSchema.countDocuments({ assigned_to: userId, status: 'SHIPPED' });
      
      // Get average rating
      const ratings = await ratingSchema.find({ ratedTo: userId });
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
        : 0;

      stats = {
        totalLoads,
        activeLoads,
        completedLoads,
        averageRating: avgRating.toFixed(1),
        totalRatings: ratings.length
      };
    }

    res.json(stats);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get recent loads
router.get('/recent-loads/:userId', withAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await userSchema.findById(userId);
    
    if (!user) {
      return res.status(404).send("User not found");
    }

    let query = {};
    if (user.role === 'shipper') {
      query = { created_by: userId };
    } else if (user.role === 'driver') {
      query = { assigned_to: userId };
    }

    const recentLoads = await loadSchema.find(query)
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(recentLoads);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;

