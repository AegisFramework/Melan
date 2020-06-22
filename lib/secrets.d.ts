import KMS from 'aws-sdk/clients/kms';
interface SecretsInstance {
    env: string;
    kms?: KMS;
    config?: {
        [key: string]: string;
    };
}
declare class Secrets {
    private static _instance;
    private static _configPath;
    static instance(): SecretsInstance;
    static config(path: string): void;
    static environment(): string;
    static get(...keys: string[]): Promise<string[]>;
    static raw(): Record<string, string | undefined>;
}
export = Secrets;
