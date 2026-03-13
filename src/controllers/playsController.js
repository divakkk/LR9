const { readJSONFile, writeJSONFile } = require('../utils/fileHelpers');
const { generateId } = require('../utils/idGenerator');
const path = require('path');

const PLAYS_FILE = path.join(__dirname, '../../data/plays.json');

// Валидация спектакля
function validatePlay(play) {
    const requiredFields = ['title', 'duration', 'isPremiere', 'premiereDate', 'actors'];
    const missingFields = requiredFields.filter(field => !(field in play));
    
    if (missingFields.length > 0) {
        throw new Error(`Missing fields: ${missingFields.join(', ')}`);
    }

    if (typeof play.title !== 'string') throw new Error('title must be string');
    if (typeof play.duration !== 'number') throw new Error('duration must be number');
    if (typeof play.isPremiere !== 'boolean') throw new Error('isPremiere must be boolean');
    if (typeof play.premiereDate !== 'string') throw new Error('premiereDate must be string');
    if (!Array.isArray(play.actors)) throw new Error('actors must be array');
}

// GET /plays
async function getPlays(req, res) {
    try {
        const data = await readJSONFile(PLAYS_FILE);
        res.json(data.plays || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// GET /plays/:id
async function getPlayById(req, res) {
    try {
        const data = await readJSONFile(PLAYS_FILE);
        const play = (data.plays || []).find(p => p.id === req.params.id);
        
        if (!play) {
            return res.status(404).json({ error: 'Play not found' });
        }
        
        res.json(play);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// POST /plays
async function createPlay(req, res) {
    try {
        const playData = req.body;
        
        // Если тело пустое, генерируем случайные данные
        if (Object.keys(playData).length === 0) {
            const titles = ['Гамлет', 'Отелло', 'Ромео и Джульетта', 'Король Лир', 'Макбет'];
            playData.title = titles[Math.floor(Math.random() * titles.length)];
            playData.duration = Math.floor(Math.random() * 120) + 60;
            playData.isPremiere = Math.random() > 0.7;
            playData.premiereDate = new Date(2024, Math.floor(Math.random() * 12), 
                                            Math.floor(Math.random() * 28) + 1)
                                            .toLocaleDateString('ru-RU');
            playData.actors = Array(Math.floor(Math.random() * 5) + 3).fill().map(
                () => `actor_${generateId().substring(0, 4)}`
            );
        } else {
            validatePlay(playData);
        }

        const newPlay = {
            id: generateId(),
            ...playData
        };

        const data = await readJSONFile(PLAYS_FILE);
        if (!data.plays) data.plays = [];
        
        data.plays.push(newPlay);
        await writeJSONFile(PLAYS_FILE, data);
        
        res.status(201).json(newPlay);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// PUT /plays/:id
async function updatePlay(req, res) {
    try {
        const playData = req.body;
        validatePlay(playData);

        const data = await readJSONFile(PLAYS_FILE);
        const playIndex = (data.plays || []).findIndex(p => p.id === req.params.id);
        
        if (playIndex === -1) {
            return res.status(404).json({ error: 'Play not found' });
        }

        const updatedPlay = {
            id: req.params.id,
            ...playData
        };

        data.plays[playIndex] = updatedPlay;
        await writeJSONFile(PLAYS_FILE, data);
        
        res.json(updatedPlay);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// PATCH /plays/:id
async function patchPlay(req, res) {
    try {
        const updates = req.body;
        
        const data = await readJSONFile(PLAYS_FILE);
        const playIndex = (data.plays || []).findIndex(p => p.id === req.params.id);
        
        if (playIndex === -1) {
            return res.status(404).json({ error: 'Play not found' });
        }

        // Частичное обновление с добавлением временной метки
        const patchedPlay = {
            ...data.plays[playIndex],
            ...updates,
            lastModified: new Date().toISOString()
        };

        data.plays[playIndex] = patchedPlay;
        await writeJSONFile(PLAYS_FILE, data);
        
        res.json(patchedPlay);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// DELETE /plays/:id
async function deletePlay(req, res) {
    try {
        const data = await readJSONFile(PLAYS_FILE);
        const playIndex = (data.plays || []).findIndex(p => p.id === req.params.id);
        
        if (playIndex === -1) {
            return res.status(404).json({ error: 'Play not found' });
        }

        data.plays.splice(playIndex, 1);
        await writeJSONFile(PLAYS_FILE, data);
        
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    getPlays,
    getPlayById,
    createPlay,
    updatePlay,
    patchPlay,
    deletePlay
};