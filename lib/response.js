"use strict";
const Status = {
    100: 'CONTINUE',
    200: 'OK',
    201: 'CREATED',
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    500: 'SERVER_ERROR'
};
class Response {
    constructor(context, callback) {
        this._status = 'OK';
        this._code = 200;
        this._type = '';
        this._context = context;
        this._body = {};
        this._headers = {};
        this._callback = callback;
    }
    status(status) {
        this._status = status;
    }
    code(code) {
        this._code = code;
    }
    body(data) {
        this._body = { ...this._body, ...data };
    }
    headers() {
        return this._headers;
    }
    header(key, value) {
        this._headers[key] = value;
    }
    send() {
        const data = this.toJSON();
        if (this._code >= 300) {
            this._callback.apply(this._context, [JSON.stringify({ type: this._type || 'SERVER_ERROR', ...data })]);
        }
        else {
            this._callback.apply(this._context, [null, data]);
        }
    }
    error(error) {
        this.code(error.code);
        this.status(Status[error.code]);
        this._type = error.type || '';
        this.body({
            message: error.message || '',
            type: this._type
        });
        this.send();
    }
    toJSON() {
        return {
            code: this._code,
            status: this._status,
            headers: this._headers,
            body: this._body
        };
    }
}
module.exports = Response;
