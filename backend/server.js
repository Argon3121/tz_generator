const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const DATA_FILE = path.join(__dirname, 'data', 'projects.json');
if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/sync', (req, res) => {
    if (fs.existsSync(DATA_FILE)) {
        return res.json(JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')));
    }
    res.json([]);
});

app.post('/api/sync', (req, res) => {
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Invalid data' });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));