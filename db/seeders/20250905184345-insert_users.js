'use strict';

/** @type {import('sequelize-cli').Migration} */
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
module.exports = {
  async up (queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash("password123", 10);

    return queryInterface.bulkInsert(
      "Users",
      [
        {
          id: uuidv4(),
          fullName: "Admin User",
          email: "admin@example.com",
          phone: "9000000000",
          password: passwordHash,
          role: "admin",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: uuidv4(),
          fullName: "Doki Sriram",
          email: "sriram@example.com",
          phone: "9876543210",
          password: passwordHash,
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: uuidv4(),
          fullName: "Priya Sharma",
          email: "priya@example.com",
          phone: "9123456789",
          password: passwordHash,
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.bulkDelete("Users", null, {});
  }
};
