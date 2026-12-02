const env = require('./env');

function buildConfig() {
  const common = {
    dialect: 'mysql',
    logging: env.nodeEnv === 'development' ? false : false,
    timezone: '+00:00',
    define: {
      underscored: true,
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
    },
    dialectOptions: env.db.ssl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  };

  if (env.db.url) {
    return {
      use_env_variable: 'DATABASE_URL',
      url: env.db.url,
      ...common,
    };
  }

  return {
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    host: env.db.host,
    port: env.db.port,
    ...common,
  };
}

const dbConfig = buildConfig();

module.exports = {
  development: dbConfig,
  test: {
    ...dbConfig,
    database: process.env.DB_TEST_NAME || `${env.db.name}_test`,
  },
  production: dbConfig,
};
