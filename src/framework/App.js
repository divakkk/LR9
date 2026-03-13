const http = require('http');
const Router = require('./Router.js');
const Request = require('./Request.js');
const Response = require('./Response.js');

class App {
    constructor() {
        this.router = new Router();
        this.middlewares = [];
        this.errorHandler = null;
    }

    use(middleware) {
        this.middlewares.push(middleware);
        this.router.use(middleware);
    }

    // HTTP методы
    get(path, handler) {
        this.router.get(path, handler);
    }

    post(path, handler) {
        this.router.post(path, handler);
    }

    put(path, handler) {
        this.router.put(path, handler);
    }

    patch(path, handler) {
        this.router.patch(path, handler);
    }

    delete(path, handler) {
        this.router.delete(path, handler);
    }

    setErrorHandler(handler) {
        this.errorHandler = handler;
    }

    async _handleRequest(req, res) {
    const response = new Response(res);
    let body = '';
    let request;

    try {
        // Сбор тела запроса
        await new Promise((resolve, reject) => {
            req.on('data', chunk => {
                body += chunk.toString();
            });
            
            req.on('end', () => {
                try {
                    if (body) {
                        body = JSON.parse(body);
                    }
                    resolve();
                } catch (e) {
                    reject(new Error('Invalid JSON'));
                }
            });

            req.on('error', reject);
        });

        request = new Request(req, body);
        
        // Добавим лог для отладки
        console.log(`Looking for route: ${req.method} ${req.url}`);
        
        // Поиск маршрута
        const route = this.router.findRoute(req.method, req.url);
        
        console.log('Route found:', route ? 'Yes' : 'No');
        
        if (!route) {
            response.status(404).json({ error: 'Route not found' });
            return;
        }

        // Добавление параметров в запрос
        request._params = route.params;
        
        console.log('Route params:', request._params);

        // Применение middleware
        let middlewareIndex = 0;
        const runMiddleware = async () => {
            if (middlewareIndex < this.middlewares.length) {
                const middleware = this.middlewares[middlewareIndex];
                middlewareIndex++;
                await middleware(request, response, runMiddleware);
            } else {
                // Выполнение основного обработчика
                await route.handler(request, response);
            }
        };

        await runMiddleware();

    } catch (error) {
        console.error('Error in _handleRequest:', error);
        if (this.errorHandler) {
            this.errorHandler(error, request, response);
        } else {
            response.status(500).json({ error: error.message });
        }
    }
}

    listen(port, callback) {
        const server = http.createServer((req, res) => {
            this._handleRequest(req, res);
        });

        server.listen(port, callback);
        return server;
    }
}

module.exports = App;