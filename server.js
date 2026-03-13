const App = require('./src/framework/App.js');
const bodyParser = require('./src/middleware/bodyParser.js');
const errorHandler = require('./src/middleware/errorHandler.js');
const actorsController = require('./src/controllers/actorsController.js');
const playsController = require('./src/controllers/playsController.js');

const app = new App();
const PORT = 3000;

// Добавим лог для отладки
console.log('Actors controller methods:', Object.keys(actorsController));
console.log('Plays controller methods:', Object.keys(playsController));

// Middleware
app.use(bodyParser);
app.setErrorHandler(errorHandler);

// Actors routes
app.get('/actors', actorsController.getActors);
app.get('/actors/:id', actorsController.getActorById);
app.post('/actors', actorsController.createActor);
app.put('/actors/:id', actorsController.updateActor);
app.patch('/actors/:id', actorsController.patchActor);
app.delete('/actors/:id', actorsController.deleteActor);

// Plays routes
app.get('/plays', playsController.getPlays);
app.get('/plays/:id', playsController.getPlayById);
app.post('/plays', playsController.createPlay);
app.put('/plays/:id', playsController.updatePlay);
app.patch('/plays/:id', playsController.patchPlay);
app.delete('/plays/:id', playsController.deletePlay);

// Добавим корневой маршрут для теста
app.get('/', (req, res) => {
    res.json({ message: 'Server is running!' });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log('Available routes:');
    console.log('  GET    /');
    console.log('  GET    /actors');
    console.log('  GET    /actors/:id');
    console.log('  POST   /actors');
    console.log('  PUT    /actors/:id');
    console.log('  PATCH  /actors/:id');
    console.log('  DELETE /actors/:id');
    console.log('  GET    /plays');
    console.log('  GET    /plays/:id');
    console.log('  POST   /plays');
    console.log('  PUT    /plays/:id');
    console.log('  PATCH  /plays/:id');
    console.log('  DELETE /plays/:id');
});