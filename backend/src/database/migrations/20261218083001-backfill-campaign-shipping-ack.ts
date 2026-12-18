import { QueryInterface } from "sequelize";

export default {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.sequelize.query(`
      UPDATE "CampaignShipping"
      SET "ack" = 3
      WHERE "deliveredAt" IS NOT NULL AND ("ack" IS NULL OR "ack" = 0)
    `);
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.sequelize.query(`
      UPDATE "CampaignShipping"
      SET "ack" = 0
      WHERE "ack" = 3
    `);
  }
};
