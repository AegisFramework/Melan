import S3 from 'aws-sdk/clients/s3';
import FileStorageAdapter from './../file-storage-adapter';
import Util from './../util';

class AWS extends FileStorageAdapter {
	private _allowedMimeTypes: string[] = [];
	private _endpoint: string = '';
	private _region: string = '';
	private _bucket: string = '';
	private _root: string = '';

	private _instance: S3;

	constructor (configuration: Record<string, any>) {
		super(configuration);

		const { apiVersion, region, endpoint, credentials, allow, bucket } = Object.assign({
			region: '',
			endpoint: '',
			allow: [],
			apiVersion: 'latest',
			bucket: '',
		}, configuration);

		const config: Record<string, any> = { apiVersion };

		if (typeof region === 'string' && region !== '') {
			config.region = region;
			this._region = region;
		}

		if (typeof endpoint === 'string' && endpoint !== '') {
			config.endpoint = endpoint;
			this._endpoint = endpoint;
		}

		if (typeof apiVersion === 'string' && apiVersion !== 'latest') {
			config.apiVersion = apiVersion;
		} else {
			config.apiVersion = 'latest';
		}

		if (allow instanceof Array) {
			this._allowedMimeTypes = allow;
		} else {
			this._allowedMimeTypes = [];
		}

		if (typeof credentials === 'object' && credentials !== null) {
			config.credentials = credentials;
		}

		if (typeof bucket === 'string' && bucket !== '') {
			config.bucket = bucket;
			this._bucket = bucket;
		}

		this._instance = new S3 (config);
	}

	public instance (): S3 {
		return this._instance;
	}

	public async upload (file: string, path: string): Promise<string>;
	public async upload (file: string, path: string, name: string): Promise<string>;
	public async upload (file: string, path: string, name?: string): Promise<string> {
		return new Promise ((resolve, reject) => {
			const instance = this.instance();
			const indicator = file.substr(0, 20);
			const decodedFile = Buffer.from (file, 'base64');
			let fileExtension = '';


			for (const mime of this._allowedMimeTypes) {
				if (indicator.indexOf(mime) > 0) {
					// eslint-disable-next-line prefer-destructuring
					fileExtension = mime.split('/')[1];
					break;
				}
			}

			if (fileExtension === '') {
				throw new Error('File extension not allowed.');
			}

			if (typeof name !== 'string') {
				name = Util.uuid ();
			}

			instance.upload(
				{
					Bucket: this._bucket,
					Body: decodedFile,
					Key: `${this._root}${path}${name}.${fileExtension}`,
				},
				(error: Error, data: any) => {
					if (error) {
						reject (error.message);
					} else {
						resolve(data.Location);
					}
				}
			);
		});
	}
}

export = AWS;