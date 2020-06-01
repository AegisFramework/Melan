"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const fs = require("fs");
const sequelize_1 = require("sequelize");
const secrets_1 = __importDefault(require("./secrets"));
let Database = (() => {
    class Database {
        static setup(engine) {
            this._engine = engine;
        }
        static async instance() {
            if (typeof this._instance === 'undefined') {
                this._instance = {
                    models: {},
                    sequelize: null,
                    DataTypes: null,
                    Sequelize: null
                };
                const [database, user, password, host] = await secrets_1.default.get('DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_HOST');
                let sequelize;
                if (process.env.ENVIRONMENT === 'production') {
                    const root = fs.readFileSync(`${__dirname}/../assets/aws-rds.pem`);
                    sequelize = new sequelize_1.Sequelize(database, user, password, {
                        host,
                        dialect: this._engine,
                        ssl: true,
                        dialectOptions: {
                            ssl: {
                                rejectUnauthorized: true,
                                ca: [root],
                            },
                        },
                    });
                }
                else {
                    sequelize = new sequelize_1.Sequelize(database, user, password, {
                        host,
                        dialect: this._engine
                    });
                }
                this._instance.sequelize = sequelize;
                this._instance.Sequelize = sequelize_1.Sequelize;
                this._instance.DataTypes = sequelize_1.DataTypes;
                return this._instance;
            }
            else {
                return this._instance;
            }
        }
        static async models(models) {
            const instance = await this.instance();
            for (const key in models) {
                instance.models[key] = instance.sequelize.import(models[key]);
            }
            return this._instance.models;
        }
        static async model(name, path) {
            const instance = await this.instance();
            instance.models[name] = instance.sequelize.import(path);
            return this._instance.models[name];
        }
    }
    Database._engine = 'mariadb';
    return Database;
})();
module.exports = Database;
