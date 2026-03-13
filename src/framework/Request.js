const { URL } = require('url');

class Request {
    constructor(req, body) {
        this.req = req;
        this._body = body;
        this._params = {};
        this._query = {};
        
        // Парсинг query параметров
        const url = new URL(req.url, `http://${req.headers.host}`);
        url.searchParams.forEach((value, key) => {
            this._query[key] = value;
        });
    }

    get body() {
        return this._body;
    }

    get params() {
        return this._params;
    }

    get query() {
        return this._query;
    }

    get method() {
        return this.req.method;
    }

    get url() {
        return this.req.url;
    }

    get headers() {
        return this.req.headers;
    }
}

module.exports = Request;