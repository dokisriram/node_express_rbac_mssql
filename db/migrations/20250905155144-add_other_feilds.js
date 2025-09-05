'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'otpVerified', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    })

    await queryInterface.addColumn('Users', 'fullName', {
      type: Sequelize.STRING,
      allowNull:true
    })

    await queryInterface.addColumn('Users', 'phone', {
      type: Sequelize.INTEGER,
      allowNull:true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("Users", "otpVerified")
    await queryInterface.removeColumn("Users", "fullName")
    await queryInterface.removeColumn("Users", "phone")
  }
};
