interface Branca {
    encode: Function;
    decode: Function;
}
interface TokenInstance {
    token: string;
    payload: object;
}
declare class Token {
    private static _key;
    private static _instance;
    static instance(): Branca;
    static key(key: string): void;
    static read(token: string): TokenInstance;
    static read(token: string, ttl: number): TokenInstance;
    static create(payload: object): TokenInstance;
    static payload(token: string, payload?: object): TokenInstance;
}
export = Token;
