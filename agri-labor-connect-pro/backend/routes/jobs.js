const express = require('express');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const { escapeRegExp, pickJobFields, isValidJobStatus } = require('../lib/validators');
const router = express.Router();

// Post a job
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'Farmer') {
            return res.status(403).json({ message: 'Only farmers can post jobs' });
        }
        const jobData = pickJobFields(req.body);
        const job = new Job({ ...jobData, farmer: req.user.id });
        await job.save();

        const io = req.app.get('socketio');
        if (io) io.emit('newJob', job);

        res.status(201).json(job);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get all jobs with filters
router.get('/', async (req, res) => {
    try {
        const { location, workType, isUrgent } = req.query;
        const query = { status: 'open' };
        if (location) query.location = new RegExp(escapeRegExp(location), 'i');
        if (workType) query.workType = String(workType);
        if (isUrgent === 'true') query.isUrgent = true;

        const jobs = await Job.find(query).populate('farmer', 'name rating').sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ message: 'Failed to load jobs' });
    }
});

// Get single job
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('farmer', 'name rating email');
        if (!job) return res.status(404).json({ message: 'Job not found' });
        res.json(job);
    } catch (err) {
        res.status(400).json({ message: 'Invalid job ID' });
    }
});

// Update entire job
router.put('/:id', auth, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.farmer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const updates = pickJobFields(req.body);
        Object.assign(job, updates);

        await job.save();
        res.json(job);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update job status
router.put('/:id/status', auth, async (req, res) => {
    try {
        if (!isValidJobStatus(req.body?.status)) {
            return res.status(400).json({ message: 'Invalid job status' });
        }
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.farmer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        job.status = req.body.status;
        await job.save();
        res.json(job);
    } catch (err) {
        res.status(500).json({ message: 'Failed to update job status' });
    }
});

module.exports = router;
