const EventEmitter = require('events');

class Router extends EventEmitter {
    constructor() {
        super();
        this.routes = {
            GET: {},
            POST: {},
            PUT: {},
            PATCH: {},
            DELETE: {}
        };
        this.middlewares = [];
    }

    use(middleware) {
        this.middlewares.push(middleware);
    }

    _addRoute(method, path, handler) {
        this.routes[method][path] = handler;
    }

    get(path, handler) {
        this._addRoute('GET', path, handler);
    }

    post(path, handler) {
        this._addRoute('POST', path, handler);
    }

    put(path, handler) {
        this._addRoute('PUT', path, handler);
    }

    patch(path, handler) {
        this._addRoute('PATCH', path, handler);
    }

    delete(path, handler) {
        this._addRoute('DELETE', path, handler);
    }

    _matchRoute(path, routePath) {
        const pathParts = path.split('/').filter(p => p);
        const routeParts = routePath.split('/').filter(p => p);
        
        if (pathParts.length !== routeParts.length) return null;

        const params = {};
        for (let i = 0; i < routeParts.length; i++) {
            if (routeParts[i].startsWith(':')) {
                params[routeParts[i].substring(1)] = pathParts[i];
            } else if (routeParts[i] !== pathParts[i]) {
                return null;
            }
        }
        return params;
    }

    findRoute(method, path) {
    const routes = this.routes[method] || {};
    
    console.log('Available routes for', method, ':', Object.keys(routes));
    console.log('Looking for path:', path);
    
    for (const routePath in routes) {
        console.log('Checking route:', routePath);
        const params = this._matchRoute(path, routePath);
        if (params) {
            console.log('Match found! Params:', params);
            return {
                handler: routes[routePath],
                params
            };
        }
    }
    return null;
}
}

module.exports = Router;