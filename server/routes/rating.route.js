const express = require('express'),
      router = express.Router();
      withAuth = require('../middleware');

// Models
let ratingSchema = require('../Models/Rating');
let loadSchema = require('../Models/Load');

// Create a rating
router.post('/', withAuth, async (req, res) => {
  try {
    // Check if load exists and is completed
    const load = await loadSchema.findById(req.body.loadId);
    if (!load) {
      return res.status(404).send("Load not found");
    }

    if (load.status !== 'SHIPPED') {
      return res.status(400).send("Can only rate completed loads");
    }

    // Check if user already rated this load
    const existingRating = await ratingSchema.findOne({
      loadId: req.body.loadId,
      ratedBy: req.body.ratedBy
    });

    if (existingRating) {
      return res.status(400).send("You have already rated this load");
    }

    const rating = new ratingSchema({
      loadId: req.body.loadId,
      ratedBy: req.body.ratedBy,
      ratedTo: req.body.ratedTo,
      rating: req.body.rating,
      comment: req.body.comment
    });

    const savedRating = await rating.save();
    res.json(savedRating);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get ratings for a user
router.get('/user/:userId', withAuth, async (req, res) => {
  try {
    const ratings = await ratingSchema.find({ ratedTo: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('ratedBy', 'name email')
      .limit(20);
    
    res.json(ratings);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get rating for a specific load
router.get('/load/:loadId', withAuth, async (req, res) => {
  try {
    const rating = await ratingSchema.findOne({ loadId: req.params.loadId });
    res.json(rating || {});
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get average rating for a user
router.get('/average/:userId', withAuth, async (req, res) => {
  try {
    const ratings = await ratingSchema.find({ ratedTo: req.params.userId });
    const avgRating = ratings.length > 0 
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
      : 0;
    
    res.json({ 
      average: avgRating.toFixed(1), 
      count: ratings.length 
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;

