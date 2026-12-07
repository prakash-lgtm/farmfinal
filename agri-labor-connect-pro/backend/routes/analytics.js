const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
    try {
        if (req.user.role === 'Farmer') {
            const totalJobs = await Job.countDocuments({ farmer: req.user.id });
            const completedJobs = await Job.countDocuments({ farmer: req.user.id, status: 'completed' });
            res.json({ totalJobs, completedJobs });
        } else {
            const acceptedApps = await Application.find({
                worker: req.user.id,
                status: 'accepted',
            }).populate('job', 'wage status');

            const completedApps = acceptedApps.filter(
                (app) => app.job && app.job.status === 'completed'
            );
            const totalEarnings = completedApps.reduce(
                (sum, app) => sum + (Number(app.job?.wage) || 0),
                0
            );

            res.json({
                jobsCompleted: completedApps.length,
                acceptedAssignments: acceptedApps.length,
                totalEarnings,
            });
        }
    } catch (err) {
        res.status(500).json({ message: 'Failed to compute analytics' });
    }
});

module.exports = router;
