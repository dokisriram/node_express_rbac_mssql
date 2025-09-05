import { Sequelize } from "sequelize";

export const sequelize = new Sequelize('nodejs_db', 'sa', '123456', {
    host: 'localhost',
    dialect:'mssql',
    port: 1433, 
      dialectOptions: {
        options: {
          encrypt: false,
          trustServerCertificate: false, 
        },
      },
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      logging: false,
})