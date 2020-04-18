import Response from './response';
import Request from './request';
interface SimpleEvent {
    method: string;
    url: string;
    body: Record<string, string | number | object | null>;
    headers: Record<string, string>;
    queryParameters: Record<string, string | number>;
    pathParameters: Record<string, string | number>;
}
declare class Router {
    private _event;
    private _context;
    private _callback;
    private _response;
    private _request;
    static mime(extension: string): string;
    constructor(event: SimpleEvent, context: any, callback: Function);
    get request(): Request;
    get response(): Response;
    authorize(ttl: number, secretKey?: string): Promise<{
        token: string;
        payload: object;
    }>;
    serve(callback: Function): Promise<void>;
}
export = Router;
