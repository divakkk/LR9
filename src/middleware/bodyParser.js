function bodyParser(req, res, next) {
    // Тело уже распарсено в App.js, просто пропускаем дальше
    next();
}

module.exports = bodyParser;