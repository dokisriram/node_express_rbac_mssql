Welcome to NodeJS ExpressJS MSSQL Sequelize Backend Application

First Clone The Repository 

Then 

Run `npm install`

Then Do necessary modifications in config folder's config.json 
i am using MSSQL if you want another Database Type change config.json accordingly

Then Do Migrate by running `npx sequelize-cli db:migrate`

Then i have seeders for inital users and one admin
You can use that by running `npx sequelize-cli db:seed:all`

Then change necessary modifications in .env.example and rename to .env


Then run npm start to start the backend server