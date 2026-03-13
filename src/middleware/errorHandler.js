function errorHandler(err, req, res) {
    console.error('Error:', err);
    
    if (err.message === 'Invalid JSON') {
        res.status(400).json({ error: 'Invalid JSON format' });
    } else if (err.message.includes('not found')) {
        res.status(404).json({ error: err.message });
    } else {
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = errorHandler;