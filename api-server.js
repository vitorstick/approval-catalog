const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(express.json());
app.use((req, res, next) => {
    // CORS headers
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// In-memory data store
let items = [];

// Load data from file
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            items = JSON.parse(data);
            console.log(`Loaded ${items.length} items from ${DATA_FILE}`);
        } else {
            console.log('No data file found, starting with empty catalog');
            items = [];
        }
    } catch (error) {
        console.error('Error loading data:', error);
        items = [];
    }
}

// Save data to file
function saveData() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

// Quality score calculation (matching Angular logic)
function calculateScore(title, description, category, tags) {
    let score = 0;

    // Title length (0-20 points)
    if (title.length >= 10 && title.length <= 50) {
        score += 20;
    } else if (title.length > 5) {
        score += 10;
    }

    // Description length (0-30 points)
    if (description.length >= 50 && description.length <= 500) {
        score += 30;
    } else if (description.length >= 20) {
        score += 15;
    }

    // Category (0-20 points)
    const validCategories = ['Tech', 'Home', 'Office', 'Other'];
    if (validCategories.includes(category)) {
        score += 20;
    }

    // Tags (0-30 points)
    const tagCount = tags.length;
    if (tagCount >= 3 && tagCount <= 5) {
        score += 30;
    } else if (tagCount >= 1) {
        score += 15;
    }

    // Determine quality band
    let band;
    if (score >= 85) band = 'Excellent';
    else if (score >= 70) band = 'Good';
    else if (score >= 50) band = 'Fair';
    else band = 'Poor';

    return { score, band };
}

// Routes

// GET /api/items - List all items (with optional filtering)
app.get('/api/items', (req, res) => {
    let result = [...items];

    // Filter by category
    if (req.query.category) {
        result = result.filter(item => item.category === req.query.category);
    }

    // Filter by approval status
    if (req.query.approved !== undefined) {
        const isApproved = req.query.approved === 'true';
        result = result.filter(item => item.isApproved === isApproved);
    }

    // Search by title or description
    if (req.query.search) {
        const searchTerm = req.query.search.toLowerCase();
        result = result.filter(item =>
            item.title.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm)
        );
    }

    res.json(result);
});

// GET /api/items/:id - Get a single item
app.get('/api/items/:id', (req, res) => {
    const item = items.find(i => i.id === req.params.id);
    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
});

// POST /api/items - Create a new item
app.post('/api/items', (req, res) => {
    const { title, description, category, tags } = req.body;

    // Validation
    if (!title || !description || !category) {
        return res.status(400).json({ error: 'Missing required fields: title, description, category' });
    }

    if (!Array.isArray(tags)) {
        return res.status(400).json({ error: 'Tags must be an array' });
    }

    // Calculate quality score
    const { score, band } = calculateScore(title, description, category, tags);

    // Create new item
    const newItem = {
        id: generateId(),
        title,
        description,
        category,
        tags,
        qualityScore: score,
        qualityBand: band,
        isApproved: false,
        createdAt: Date.now()
    };

    items.push(newItem);
    saveData();

    res.status(201).json(newItem);
});

// PUT /api/items/:id - Update an item
app.put('/api/items/:id', (req, res) => {
    const index = items.findIndex(i => i.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    const { title, description, category, tags } = req.body;
    const currentItem = items[index];

    // Update fields if provided
    const updatedTitle = title || currentItem.title;
    const updatedDescription = description || currentItem.description;
    const updatedCategory = category || currentItem.category;
    const updatedTags = tags || currentItem.tags;

    // Recalculate quality score
    const { score, band } = calculateScore(updatedTitle, updatedDescription, updatedCategory, updatedTags);

    items[index] = {
        ...currentItem,
        title: updatedTitle,
        description: updatedDescription,
        category: updatedCategory,
        tags: updatedTags,
        qualityScore: score,
        qualityBand: band
    };

    saveData();
    res.json(items[index]);
});

// DELETE /api/items/:id - Delete an item
app.delete('/api/items/:id', (req, res) => {
    const index = items.findIndex(i => i.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    const deletedItem = items.splice(index, 1)[0];
    saveData();
    res.json({ message: 'Item deleted', item: deletedItem });
});

// POST /api/items/:id/approve - Approve an item
app.post('/api/items/:id/approve', (req, res) => {
    const index = items.findIndex(i => i.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    const item = items[index];

    if (item.qualityScore < 75) {
        return res.status(400).json({
            error: 'Quality score too low for approval',
            message: 'Quality score must be at least 75',
            currentScore: item.qualityScore
        });
    }

    items[index] = { ...item, isApproved: true };
    saveData();
    res.json(items[index]);
});

// Helper function to generate unique IDs
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Initialize and start server
loadData();

app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
    console.log(`Available endpoints:`);
    console.log(`  GET    /api/items`);
    console.log(`  GET    /api/items/:id`);
    console.log(`  POST   /api/items`);
    console.log(`  PUT    /api/items/:id`);
    console.log(`  DELETE /api/items/:id`);
    console.log(`  POST   /api/items/:id/approve`);
});
