import * as joi from 'joi';
import { config } from 'dotenv';

export const DEVELOPMENT = 'development';
export const PRODUCTION = 'production';
const JWT_EXPIRES_IN_DEFAULT = '2h';

const { NODE_ENV = DEVELOPMENT } = process.env;

// Load the appropriate .env file based on the environment
if (NODE_ENV === PRODUCTION) {
  config({ path: '.env.prod' });
} else {
  config({ path: '.env' });
}

interface IEnvVars {
  NODE_ENV: string;
  DB_DATABASE: string;
  DB_HOST: string;
  DB_PASSWORD: string;
  DB_PORT: number;
  DB_USERNAME: string;
  DATABASE_URL: string;
  PORT: number;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  DISCORD_CLIENT_ID: string;
  DISCORD_CLIENT_SECRET: string;
  DISCORD_CALLBACK_URL: string;
}

const environmentValues = [DEVELOPMENT, PRODUCTION];

const envVarsSchema = joi
  .object({
    NODE_ENV: joi.string().valid(...environmentValues),
    PORT: joi.number().required(),
    JWT_SECRET: joi.string().required(),
    JWT_EXPIRES_IN: joi.string(),

    DISCORD_CLIENT_ID: joi.string().required(),
    DISCORD_CLIENT_SECRET: joi.string().required(),
    DISCORD_CALLBACK_URL: joi.string().required(),

    DB_HOST: joi.when('NODE_ENV', {
      is: DEVELOPMENT,
      then: joi.string().required(),
      otherwise: joi.string().optional(),
    }),
    DB_PORT: joi.when('NODE_ENV', {
      is: DEVELOPMENT,
      then: joi.number().required(),
      otherwise: joi.number().optional(),
    }),
    DB_USERNAME: joi.when('NODE_ENV', {
      is: DEVELOPMENT,
      then: joi.string().required(),
      otherwise: joi.string().optional(),
    }),
    DB_PASSWORD: joi.when('NODE_ENV', {
      is: DEVELOPMENT,
      then: joi.string().required(),
      otherwise: joi.string().optional(),
    }),
    DB_DATABASE: joi.when('NODE_ENV', {
      is: DEVELOPMENT,
      then: joi.string().required(),
      otherwise: joi.string().optional(),
    }),
    DATABASE_URL: joi.when('NODE_ENV', {
      is: PRODUCTION,
      then: joi.string().required(),
      otherwise: joi.string().optional(),
    }),
  })
  .unknown(true);

// validate environment variables
const { error, value } = envVarsSchema.validate({
  ...process.env,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || JWT_EXPIRES_IN_DEFAULT,
});

if (error) {
  throw new Error(
    `[ENV: ${NODE_ENV}] Config validation error: ${error.message},`,
  );
}

const envVars: IEnvVars = value;

export const envs = {
  port: envVars.PORT,
  nodeEnv: envVars.NODE_ENV,
  jwt: {
    secret: envVars.JWT_SECRET,
    expiresIn: envVars.JWT_EXPIRES_IN,
  },
  discord: {
    clientId: envVars.DISCORD_CLIENT_ID,
    clientSecret: envVars.DISCORD_CLIENT_SECRET,
    callbackUrl: envVars.DISCORD_CALLBACK_URL,
  },
  db: {
    host: envVars.DB_HOST,
    port: envVars.DB_PORT,
    username: envVars.DB_USERNAME,
    password: envVars.DB_PASSWORD,
    database: envVars.DB_DATABASE,
    url: envVars.DATABASE_URL,
  },
};
