const express = require('express'),
      router = express.Router();
      withAuth = require('../middleware');

// Models
let loadSchema = require('../Models/Load');
let truckSchema = require('../Models/Truck');
let notificationSchema = require('../Models/Notification');

// Create a new load
router.post('/', withAuth, async (req, res) => {
  try {
    const load = new loadSchema({
      created_by: req.body.created_by,
      status: 'POSTED',
      state: 'New',
      dimensions: req.body.dimensions,
      payload: req.body.payload,
      pickupLocation: req.body.pickupLocation,
      deliveryLocation: req.body.deliveryLocation,
      description: req.body.description,
      history: [{
        status: 'POSTED',
        state: 'New',
        note: 'Load created'
      }]
    });

    const savedLoad = await load.save();
    
    // Create notification for shipper
    const notification = new notificationSchema({
      userId: req.body.created_by,
      title: 'Load Created',
      message: `Your load has been posted successfully`,
      type: 'system',
      relatedLoadId: savedLoad._id.toString()
    });
    await notification.save();

    res.json(savedLoad);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get all loads
router.get('/', withAuth, async (req, res) => {
  try {
    const loads = await loadSchema.find().sort({ createdAt: -1 });
    res.json(loads);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get load by ID
router.get('/:id', withAuth, async (req, res) => {
  try {
    const load = await loadSchema.findById(req.params.id);
    if (!load) {
      return res.status(404).send("Load not found");
    }
    res.json(load);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Update load status
router.put('/status/:id', withAuth, async (req, res) => {
  try {
    const load = await loadSchema.findById(req.params.id);
    if (!load) {
      return res.status(404).send("Load not found");
    }

    const oldStatus = load.status;
    const oldState = load.state;

    load.status = req.body.status || load.status;
    load.state = req.body.state || load.state;
    load.updatedAt = new Date();

    // Add to history
    if (!load.history) {
      load.history = [];
    }
    load.history.push({
      status: load.status,
      state: load.state,
      note: req.body.note || `Status changed from ${oldStatus} to ${load.status}`
    });

    await load.save();

    // Create notifications
    if (load.created_by) {
      const notification = new notificationSchema({
        userId: load.created_by,
        title: 'Load Status Updated',
        message: `Your load status has been updated to ${load.status}`,
        type: 'status_update',
        relatedLoadId: load._id.toString()
      });
      await notification.save();
    }

    if (load.assigned_to) {
      const notification = new notificationSchema({
        userId: load.assigned_to,
        title: 'Load Status Updated',
        message: `Assigned load status has been updated to ${load.status}`,
        type: 'status_update',
        relatedLoadId: load._id.toString()
      });
      await notification.save();
    }

    res.json(load);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Search truck for load with status "POSTED" and change status to "OL", load - "ASSIGNED"
router.put('/', async (req, res) => {
  const load = await loadSchema.findOne({ status: "POSTED" });
  const truck = await truckSchema.findOne({ status: "IS"}).$where('this.assigned_to.length > 4');

  if (load == null ) {
    res.status(400).send("The is no posted load.")
  }

  if (truck == null ) {
    res.status(400).send("The is no truck in service.")
  } else {
    let loadPayload = Object.entries({load: load.payload})[0][1];

    let sizes = Object.entries({load: load.dimensions})[0][1];
    let loadWidth = Object.entries(sizes)[0][1];
    let loadLength = Object.entries(sizes)[1][1];
    let loadHeight = Object.entries(sizes)[2][1];

    let truckType = Object.entries({truck: truck.type})[0][1];

    // console.log(truckStatus, loadStatus);
    if (truckType == "Sprinter") {
      let truckLength = 300;
      let truckHeight = 250;
      let truckWidth = 170;
      let truckPayload = 1700;

      if (loadWidth < truckWidth 
          && loadLength < truckLength 
          && loadHeight < truckHeight
          && loadPayload < truckPayload) {
            try {
              const oldStatus = load.status;
              load.status = "ASSIGNED";
              load.state = "En route to Pick Up";
              load.assigned_to = truck._id;
              load.logs = { time: new Date()};
              load.updatedAt = new Date();
              
              // Add to history
              if (!load.history) {
                load.history = [];
              }
              load.history.push({
                status: "ASSIGNED",
                state: "En route to Pick Up",
                note: `Load assigned to truck ${truck._id}`
              });

              truck.status = "OL";
              await truck.save();
              await load.save();

              // Create notifications
              if (load.created_by) {
                const shipperNotification = new notificationSchema({
                  userId: load.created_by,
                  title: 'Load Assigned',
                  message: `Your load has been assigned to a driver`,
                  type: 'load_assigned',
                  relatedLoadId: load._id.toString()
                });
                await shipperNotification.save();
              }

              if (truck.assigned_to) {
                const driverNotification = new notificationSchema({
                  userId: truck.assigned_to,
                  title: 'New Load Assigned',
                  message: `A new load has been assigned to you`,
                  type: 'load_assigned',
                  relatedLoadId: load._id.toString()
                });
                await driverNotification.save();
              }

              res.json({load, truck});
            } catch(err) {
              res.status(500).send(err);
            }
      }
    } else if (truckType == "Small Straight") {
      let truckLength = 500;
      let truckHeight = 250;
      let truckWidth = 170;
      let truckPayload = 2500;

      if (loadWidth < truckWidth 
        && loadLength < truckLength 
        && loadHeight < truckHeight
        && loadPayload < truckPayload) {
          try {
            const oldStatus = load.status;
            load.status = "ASSIGNED";
            load.state = "En route to Pick Up";
            load.assigned_to = truck._id;
            load.logs = { time: new Date()};
            load.updatedAt = new Date();
            
            // Add to history
            if (!load.history) {
              load.history = [];
            }
            load.history.push({
              status: "ASSIGNED",
              state: "En route to Pick Up",
              note: `Load assigned to truck ${truck._id}`
            });

            truck.status = "OL";
            await truck.save();
            await load.save();

            // Create notifications
            if (load.created_by) {
              const shipperNotification = new notificationSchema({
                userId: load.created_by,
                title: 'Load Assigned',
                message: `Your load has been assigned to a driver`,
                type: 'load_assigned',
                relatedLoadId: load._id.toString()
              });
              await shipperNotification.save();
            }

            if (truck.assigned_to) {
              const driverNotification = new notificationSchema({
                userId: truck.assigned_to,
                title: 'New Load Assigned',
                message: `A new load has been assigned to you`,
                type: 'load_assigned',
                relatedLoadId: load._id.toString()
              });
              await driverNotification.save();
            }

            res.json({load, truck});
          } catch(err) {
            res.status(500).send(err);
          }
      }
    } else if (truckType == "Large Straight") {
      let truckLength = 700;
      let truckHeight = 350;
      let truckWidth = 200;
      let truckPayload = 4000;

      if (loadWidth < truckWidth 
        && loadLength < truckLength 
        && loadHeight < truckHeight
        && loadPayload < truckPayload) {
          try {
            const oldStatus = load.status;
            load.status = "ASSIGNED";
            load.state = "En route to Pick Up";
            load.assigned_to = truck._id;
            load.logs = { time: new Date()};
            load.updatedAt = new Date();
            
            // Add to history
            if (!load.history) {
              load.history = [];
            }
            load.history.push({
              status: "ASSIGNED",
              state: "En route to Pick Up",
              note: `Load assigned to truck ${truck._id}`
            });

            truck.status = "OL";
            await truck.save();
            await load.save();

            // Create notifications
            if (load.created_by) {
              const shipperNotification = new notificationSchema({
                userId: load.created_by,
                title: 'Load Assigned',
                message: `Your load has been assigned to a driver`,
                type: 'load_assigned',
                relatedLoadId: load._id.toString()
              });
              await shipperNotification.save();
            }

            if (truck.assigned_to) {
              const driverNotification = new notificationSchema({
                userId: truck.assigned_to,
                title: 'New Load Assigned',
                message: `A new load has been assigned to you`,
                type: 'load_assigned',
                relatedLoadId: load._id.toString()
              });
              await driverNotification.save();
            }

            res.json({load, truck});
          } catch(err) {
            res.status(500).send(err);
          }
      } 
    }
    // res.json({load,  truck})
  }
})

// delivered load change status to "SHIPPED", id - asssigned_to
router.put('/finish/:id', async (req, res) => {
  const load = await loadSchema.findOne({ state: "Arrived to delivery" });
  const truck = await truckSchema.findById(req.params.id);

  try {
    load.status = "SHIPPED";
    load.updatedAt = new Date();
    
    // Add to history
    if (!load.history) {
      load.history = [];
    }
    load.history.push({
      status: "SHIPPED",
      state: "Delivered",
      note: "Load delivered successfully"
    });

    truck.status = "IS";
    await truck.save();
    await load.save();

    // Create notifications
    if (load.created_by) {
      const shipperNotification = new notificationSchema({
        userId: load.created_by,
        title: 'Load Completed',
        message: `Your load has been delivered successfully`,
        type: 'load_completed',
        relatedLoadId: load._id.toString()
      });
      await shipperNotification.save();
    }

    if (load.assigned_to) {
      const driverNotification = new notificationSchema({
        userId: load.assigned_to,
        title: 'Load Completed',
        message: `You have successfully delivered the load`,
        type: 'load_completed',
        relatedLoadId: load._id.toString()
      });
      await driverNotification.save();
    }

    res.json({load, truck});
  } catch(err) {
    res.status(500).send(err);
  }
})

module.exports = router;