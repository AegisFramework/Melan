/**
 * ==============================
 * Router
 * ==============================
 */

import Response from './response';
import Request from './request';
import Secrets from './secrets';
import Token from './token';

interface SimpleEvent {
	method: string;
	url: string;
	body: Record<string, string | number | object | null>;
	headers: Record<string, string>;
	queryParameters: Record<string, string | number>;
	pathParameters: Record<string, string | number>;
}

class Router {

	private _event: SimpleEvent;
	private _context: any;
	private _callback: Function
	private _response: Response;
	private _request: Request;

	public static mime (extension: string): string {
		// Text
		if (extension === '.html') {
			return 'text/html';
		} else if (extension === '.php') {
			return 'text/html';
		} else if (extension === '.css') {
			return 'text/css';
		} else if (extension === '.js') {
			return 'text/javascript';
		}

		// Images
		if (extension === '.png') {
			return 'image/png';
		} else if (extension === '.jpg') {
			return 'image/jpg';
		} else if (extension === '.jpeg') {
			return 'image/jpeg';
		} else if (extension === '.gif') {
			return 'image/gif';
		} else if (extension === '.bmp') {
			return 'image/bmp';
		} else if (extension === '.webp') {
			return 'image/webp';
		} else if (extension === '.ico') {
			return 'image/x-icon';
		} else if (extension === '.svg') {
			return 'image/svg+xml';
		}

		// Videos
		if (extension === '.mov') {
			return 'video/quicktime';
		} else if (extension === '.mp4') {
			return 'video/mp4';
		}
		// Audio
		if (extension === '.mp3') {
			return 'audio/mpeg3';
		} else if (extension === '.ogg') {
			return 'audio/ogg';
		} else if (extension === '.flac') {
			return 'audio/flac';
		}

		// Fonts
		if (extension === '.ttf') {
			return 'font/truetype';
		} else if (extension === '.otf') {
			return 'font/opentype';
		} else if (extension === '.woff') {
			return 'application/font-woff';
		}

		// Archives
		if (extension === '.zip') {
			return 'application/octet-stream';
		} else if (extension === '.rar') {
			return 'application/octet-stream';
		} else if (extension === '.tar') {
			return 'application/octet-stream';
		} else if (extension === '.gz') {
			return 'application/octet-stream';
		}

		// Files
		if (extension === '.pdf') {
			return 'application/pdf';
		}

		return 'text/plain';
	}

	constructor (event: SimpleEvent, context: any, callback: Function) {
		this._event = event;
		this._context = context;
		this._callback = callback;

		this._request = new Request (event.method, event.url, event.headers || {}, event.body || {}, event.queryParameters || {}, event.pathParameters || {});
		this._response = new Response (context, callback);
	}

	get request (): Request {
		return this._request;
	}

	get response (): Response {
		return this._response;
	}

	public async authorize (ttl: number, secretKey: string = 'SECRET_KEY'): Promise<{ token: string; payload: object }> {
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
			[secret] = await Secrets.get(secretKey);
			Token.key(secret);
		} catch (error) {
			this.response.error({
				code: 500,
				message: error.message,
			});
		}

		try {
			const data = Token.read(authorization, ttl);
			token = data.token;
			payload = data.payload;
		} catch (error) {
			this.response.error({
				code: 403,
				type: 'INVALID_AUTHORIZATION',
				message: error.message,
			});
		}

		return { token, payload };
	}

	public async serve (callback: Function): Promise<void> {
		try {
			const data = await callback.call(this.response);
			this.response.body(data);
			this.response.send();
		} catch (error) {
			this.response.error({
				code: 500,
				message: error.message,
			});
		}
	}
}

export = Router;