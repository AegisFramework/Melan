import KMS, { DecryptRequest } from 'aws-sdk/clients/kms';

interface SecretsInstance {
	env: string;
	kms?: KMS;
	config?: { [key: string]: string };
}

const ENVIRONMENT = {
	PRODUCTION: 'production',
	STAGING: 'staging',
	DEVELOPMENT: 'development',
};

class Secrets {
	private static _instance: SecretsInstance;

	private static _configPath: string = '';

	public static instance (): SecretsInstance {
		if (typeof this._instance === 'undefined') {
			if (process.env.ENVIRONMENT === ENVIRONMENT.PRODUCTION) {

				const kmsInstance = new KMS();
				this._instance = {
					env: ENVIRONMENT.PRODUCTION,
					kms: kmsInstance,
				};
			} else if (process.env.ENVIRONMENT === ENVIRONMENT.STAGING) {
				const kmsInstance = new KMS();
				this._instance = {
					env: ENVIRONMENT.STAGING,
					kms: kmsInstance,
				};
			} else {
				// eslint-disable-next-line @typescript-eslint/no-var-requires
				const config = require(this._configPath)[process.env.ENVIRONMENT || 'development'];
				this._instance = {
					env: ENVIRONMENT.DEVELOPMENT,
					config,
				};
			}
		}
		return this._instance;
	}

	static config (path: string): void {
		this._configPath = path;
	}

	static environment (): string {
		return this.instance().env;
	}

	static async get (...keys: string[]): Promise<string[]> {
		const data = [];
		const env = this.environment();
		if (env === ENVIRONMENT.PRODUCTION || env === ENVIRONMENT.STAGING) {
			const { kms } = this.instance();

			if (typeof kms !== 'object') {
				throw new Error ('The AWS KMS tool has not been initialized.');
			}

			for (const key of keys) {
				const raw = process.env[key];

				if (typeof raw !== 'string') {
					throw new Error (`The environment variable "${key}" is not defined.`);
				}

				const req: DecryptRequest = {
					CiphertextBlob: Buffer.from(raw, 'base64'),
				};

				if (process.env.AWS_LAMBDA_FUNCTION_NAME) {
					req.EncryptionContext = {
						LambdaFunctionName: process.env.AWS_LAMBDA_FUNCTION_NAME,
					};
				}

				const decrypted = await kms.decrypt (req).promise();

				const plain = decrypted.Plaintext;

				if (typeof plain === 'undefined') {
					throw new Error(`The environment key "${key}" yielded an undefined value.`);
				}

				data.push(plain.toString ('ascii'));
			}
		} else {
			const { config } = this.instance ();

			if (typeof config !== 'object') {
				throw new Error ('The AWS KMS tool has not been initialized.');
			}

			for (const key of keys) {
				const raw = config[key];

				if (typeof raw !== 'string') {
					throw new Error (`The environment variable "${key}" is not defined.`);
				}

				data.push();
			}
		}
		return data;
	}

	static raw (): Record<string, string | undefined> {
		const env = this.environment();
		if (env === ENVIRONMENT.PRODUCTION || env === ENVIRONMENT.STAGING) {
			return process.env;
		}
		return { ...this._instance.config };
	}
}

export = Secrets;