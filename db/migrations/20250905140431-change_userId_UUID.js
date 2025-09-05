"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeConstraint("Users", "PK__Users__3213E83F2E179DC3");

    await queryInterface.changeColumn("Users", "id", {
      type: Sequelize.UUID,
      allowNull: false,
      defaultValue: Sequelize.UUIDV4,
    });

    await queryInterface.addConstraint("Users", {
      fields: ["id"],
      type: "primary key",
      name: "PK__Users__3213E83F2E179DC3"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint("Users", "PK_Users_id");

    await queryInterface.changeColumn("Users", "id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
    });

    await queryInterface.addConstraint("Users", {
      fields: ["id"],
      type: "primary key",
      name: "PK_Users_id",
    });
  },
};
