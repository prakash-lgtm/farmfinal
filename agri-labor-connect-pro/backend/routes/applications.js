const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const { isValidDecision } = require('../lib/validators');
const router = express.Router();

// Apply for a job
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'Worker') {
            return res.status(403).json({ message: 'Only workers can apply' });
        }
        const { jobId } = req.body || {};
        if (!jobId) {
            return res.status(400).json({ message: 'jobId is required' });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const existing = await Application.findOne({ job: jobId, worker: req.user.id });
        if (existing) return res.status(400).json({ message: 'Already applied' });

        const application = new Application({ job: jobId, worker: req.user.id });
        await application.save();

        const io = req.app.get('socketio');
        if (io) {
            io.to(job.farmer.toString()).emit('newApplication', { jobId });
        }

        res.status(201).json(application);
    } catch (err) {
        res.status(500).json({ message: 'Failed to submit application' });
    }
});

// Get applications (farmer sees all for their jobs; worker sees their own)
router.get('/', auth, async (req, res) => {
    try {
        const query = {};
        if (req.user.role === 'Worker') {
            query.worker = req.user.id;
        } else {
            const jobs = await Job.find({ farmer: req.user.id });
            query.job = { $in: jobs.map(j => j._id) };
        }
        const apps = await Application.find(query)
            .populate('job')
            .populate('worker', 'name rating location phone');
        res.json(apps);
    } catch (err) {
        res.status(500).json({ message: 'Failed to load applications' });
    }
});

// Farmer: Accept or Reject a worker's application
router.put('/:id', auth, async (req, res) => {
    try {
        if (!isValidDecision(req.body?.status)) {
            return res.status(400).json({ message: 'Status must be accepted or rejected' });
        }

        const app = await Application.findById(req.params.id).populate('job');
        if (!app || !app.job) return res.status(404).json({ message: 'Application not found' });
        if (app.job.farmer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        app.status = req.body.status;
        await app.save();

        const io = req.app.get('socketio');
        if (io) {
            io.to(app.worker.toString()).emit('applicationStatus', { jobId: app.job._id, status: app.status });
        }

        res.json(app);
    } catch (err) {
        res.status(500).json({ message: 'Failed to update application' });
    }
});

// Worker: Accept or Reject an assigned job
router.put('/:id/worker-response', auth, async (req, res) => {
    try {
        if (req.user.role !== 'Worker') {
            return res.status(403).json({ message: 'Only workers can respond' });
        }
        if (!isValidDecision(req.body?.workerAccepted)) {
            return res.status(400).json({ message: 'workerAccepted must be accepted or rejected' });
        }

        const app = await Application.findById(req.params.id);
        if (!app) return res.status(404).json({ message: 'Application not found' });
        if (app.worker.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        if (app.status !== 'accepted') {
            return res.status(400).json({ message: 'Job not yet accepted by farmer' });
        }

        app.workerAccepted = req.body.workerAccepted;
        await app.save();
        res.json(app);
    } catch (err) {
        res.status(500).json({ message: 'Failed to save response' });
    }
});

module.exports = router;
