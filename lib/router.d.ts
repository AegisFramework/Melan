import Response from './response';
import Request from './request';
interface APIGatewayEvent {
    resource: string;
    path: string;
    httpMethod: string;
    headers: Record<string, any>;
    multiValueHeaders: Record<string, any[]>;
    queryStringParameters: Record<string, any>;
    multiValueQueryStringParameters: Record<string, any[]>;
    pathParameters: Record<string, any>;
    stageVariables: Record<string, any>;
    requestContext: Record<string, any>;
    body: Record<string, any>;
    isBase64Encoded: boolean;
}
declare class Router {
    private _event;
    private _context;
    private _callback;
    private _response;
    private _request;
    static mime(extension: string): string;
    constructor(event: APIGatewayEvent, context: Record<string, any>, callback: Function);
    get request(): Request;
    get response(): Response;
    authorize(ttl: number, secretKey?: string, sessionKey?: string): Promise<{
        token: string;
        payload: Record<string, any>;
    }>;
    serve(callback: Function): Promise<void>;
}
export = Router;
