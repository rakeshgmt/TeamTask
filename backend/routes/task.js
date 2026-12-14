
const express = require('express');
const router = express.Router();

// Get all tasks
router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'All tasks fetched successfully',
        data: []
    });
});

// Get task by ID
router.get('/:id', (req, res) => {
    res.status(200).json({
        success: true,
        message: `Task ${req.params.id} fetched successfully`
    });
});

// Create a new task
router.post('/', (req, res) => {
    res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: req.body
    });
});

// Update task
router.put('/:id', (req, res) => {
    res.status(200).json({
        success: true,
        message: `Task ${req.params.id} updated successfully`,
        data: req.body
    });
});

// Delete task
router.delete('/:id', (req, res) => {
    res.status(200).json({
        success: true,
        message: `Task ${req.params.id} deleted successfully`
    });
});

module.exports = router;
