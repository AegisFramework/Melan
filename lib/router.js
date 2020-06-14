"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const response_1 = __importDefault(require("./response"));
const request_1 = __importDefault(require("./request"));
const secrets_1 = __importDefault(require("./secrets"));
const token_1 = __importDefault(require("./token"));
class Router {
    constructor(event, context, callback) {
        context.callbackWaitsForEmptyEventLoop = false;
        this._event = event;
        this._context = event.requestContext;
        this._callback = callback;
        this._request = new request_1.default(event.httpMethod, this._context.domainName, this._context.path, event.headers || {}, event.body || {}, event.queryStringParameters || {}, event.pathParameters || {});
        this._response = new response_1.default(context, callback);
    }
    static mime(extension) {
        if (extension === '.html') {
            return 'text/html';
        }
        else if (extension === '.php') {
            return 'text/html';
        }
        else if (extension === '.css') {
            return 'text/css';
        }
        else if (extension === '.js') {
            return 'text/javascript';
        }
        if (extension === '.png') {
            return 'image/png';
        }
        else if (extension === '.jpg') {
            return 'image/jpg';
        }
        else if (extension === '.jpeg') {
            return 'image/jpeg';
        }
        else if (extension === '.gif') {
            return 'image/gif';
        }
        else if (extension === '.bmp') {
            return 'image/bmp';
        }
        else if (extension === '.webp') {
            return 'image/webp';
        }
        else if (extension === '.ico') {
            return 'image/x-icon';
        }
        else if (extension === '.svg') {
            return 'image/svg+xml';
        }
        if (extension === '.mov') {
            return 'video/quicktime';
        }
        else if (extension === '.mp4') {
            return 'video/mp4';
        }
        if (extension === '.mp3') {
            return 'audio/mpeg3';
        }
        else if (extension === '.ogg') {
            return 'audio/ogg';
        }
        else if (extension === '.flac') {
            return 'audio/flac';
        }
        if (extension === '.ttf') {
            return 'font/truetype';
        }
        else if (extension === '.otf') {
            return 'font/opentype';
        }
        else if (extension === '.woff') {
            return 'application/font-woff';
        }
        if (extension === '.zip') {
            return 'application/octet-stream';
        }
        else if (extension === '.rar') {
            return 'application/octet-stream';
        }
        else if (extension === '.tar') {
            return 'application/octet-stream';
        }
        else if (extension === '.gz') {
            return 'application/octet-stream';
        }
        if (extension === '.pdf') {
            return 'application/pdf';
        }
        return 'text/plain';
    }
    get request() {
        return this._request;
    }
    get response() {
        return this._response;
    }
    async authorize(ttl, secretKey = 'SECRET_KEY', sessionKey = '') {
        let secret;
        let token = '';
        let payload = {};
        const authorization = this.request.header('Authorization');
        if (!authorization) {
            this.response.error({
                code: 401,
                type: 'MISSING_AUTHORIZATION',
                message: 'Missing authorization header',
            });
        }
        try {
            [secret] = await secrets_1.default.get(secretKey);
            token_1.default.key(secret);
        }
        catch (error) {
            this.response.error({
                code: 500,
                message: error.message,
            });
        }
        try {
            const data = token_1.default.read(authorization, ttl);
            token = data.token;
            payload = data.payload;
        }
        catch (error) {
            this.response.error({
                code: 403,
                type: 'INVALID_AUTHORIZATION',
                message: error.message,
            });
        }
        if (typeof sessionKey === 'string' && sessionKey !== '') {
            if (payload.sessionKey !== sessionKey) {
                this.response.error({
                    code: 403,
                    type: 'TOKEN_INVALIDATED',
                    message: 'This access token has been invalidated, please log in again.',
                });
            }
        }
        return { token, payload };
    }
    async serve(callback) {
        try {
            const data = await callback.call(this.response);
            this.response.body(data);
            this.response.send();
        }
        catch (error) {
            this.response.error({
                code: 500,
                message: error.message,
            });
        }
    }
}
module.exports = Router;
