const { readJSONFile, writeJSONFile } = require('../utils/fileHelpers');
const { generateId } = require('../utils/idGenerator');
const path = require('path');

const ACTORS_FILE = path.join(__dirname, '../../data/actors.json');

// Валидация актера
function validateActor(actor) {
    const requiredFields = ['name', 'age', 'isActive', 'birthDate', 'roles'];
    const missingFields = requiredFields.filter(field => !(field in actor));
    
    if (missingFields.length > 0) {
        throw new Error(`Missing fields: ${missingFields.join(', ')}`);
    }

    if (typeof actor.name !== 'string') throw new Error('name must be string');
    if (typeof actor.age !== 'number') throw new Error('age must be number');
    if (typeof actor.isActive !== 'boolean') throw new Error('isActive must be boolean');
    if (typeof actor.birthDate !== 'string') throw new Error('birthDate must be string');
    if (!Array.isArray(actor.roles)) throw new Error('roles must be array');
}

// GET /actors
async function getActors(req, res) {
    try {
        const data = await readJSONFile(ACTORS_FILE);
        res.json(data.actors || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// GET /actors/:id
async function getActorById(req, res) {
    try {
        const data = await readJSONFile(ACTORS_FILE);
        const actor = (data.actors || []).find(a => a.id === req.params.id);
        
        if (!actor) {
            return res.status(404).json({ error: 'Actor not found' });
        }
        
        res.json(actor);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

// POST /actors
async function createActor(req, res) {
    try {
        const actorData = req.body;
        
        // Если тело пустое, генерируем случайные данные
        if (Object.keys(actorData).length === 0) {
            actorData.name = `Actor_${generateId().substring(0, 5)}`;
            actorData.age = Math.floor(Math.random() * 40) + 20;
            actorData.isActive = Math.random() > 0.3;
            actorData.birthDate = new Date(1980 + Math.floor(Math.random() * 30), 
                                          Math.floor(Math.random() * 12), 
                                          Math.floor(Math.random() * 28) + 1)
                                          .toLocaleDateString('ru-RU');
            actorData.roles = ['Гамлет', 'Отелло', 'Ромео'].slice(0, Math.floor(Math.random() * 3) + 1);
        } else {
            validateActor(actorData);
        }

        const newActor = {
            id: generateId(),
            ...actorData
        };

        const data = await readJSONFile(ACTORS_FILE);
        if (!data.actors) data.actors = [];
        
        data.actors.push(newActor);
        await writeJSONFile(ACTORS_FILE, data);
        
        res.status(201).json(newActor);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// PUT /actors/:id
async function updateActor(req, res) {
    try {
        const actorData = req.body;
        validateActor(actorData);

        const data = await readJSONFile(ACTORS_FILE);
        const actorIndex = (data.actors || []).findIndex(a => a.id === req.params.id);
        
        if (actorIndex === -1) {
            return res.status(404).json({ error: 'Actor not found' });
        }

        const updatedActor = {
            id: req.params.id,
            ...actorData
        };

        data.actors[actorIndex] = updatedActor;
        await writeJSONFile(ACTORS_FILE, data);
        
        res.json(updatedActor);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// PATCH /actors/:id
async function patchActor(req, res) {
    try {
        const updates = req.body;
        
        const data = await readJSONFile(ACTORS_FILE);
        const actorIndex = (data.actors || []).findIndex(a => a.id === req.params.id);
        
        if (actorIndex === -1) {
            return res.status(404).json({ error: 'Actor not found' });
        }

        // Частичное обновление (не идемпотентно)
        const patchedActor = {
            ...data.actors[actorIndex],
            ...updates,
            // Добавляем временную метку для демонстрации неидемпотентности
            lastPatched: new Date().toISOString()
        };

        data.actors[actorIndex] = patchedActor;
        await writeJSONFile(ACTORS_FILE, data);
        
        res.json(patchedActor);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

// DELETE /actors/:id
async function deleteActor(req, res) {
    try {
        const data = await readJSONFile(ACTORS_FILE);
        const actorIndex = (data.actors || []).findIndex(a => a.id === req.params.id);
        
        if (actorIndex === -1) {
            return res.status(404).json({ error: 'Actor not found' });
        }

        data.actors.splice(actorIndex, 1);
        await writeJSONFile(ACTORS_FILE, data);
        
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    getActors,
    getActorById,
    createActor,
    updateActor,
    patchActor,
    deleteActor
};