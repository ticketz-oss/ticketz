import { QueryInterface, DataTypes } from "sequelize";

export default {
  up: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.addColumn("CampaignShipping", "ack", {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
      }),
      queryInterface.addColumn("CampaignShipping", "error", {
        type: DataTypes.JSONB,
        allowNull: true
      }),
      queryInterface.addColumn("CampaignShipping", "messageId", {
        type: DataTypes.STRING,
        allowNull: true
      }),
      queryInterface.addIndex("CampaignShipping", ["messageId"], {
        name: "idx_campaign_shipping_message_id"
      })
    ]);
  },

  down: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.removeIndex(
        "CampaignShipping",
        "idx_campaign_shipping_message_id"
      ),
      queryInterface.removeColumn("CampaignShipping", "messageId"),
      queryInterface.removeColumn("CampaignShipping", "error"),
      queryInterface.removeColumn("CampaignShipping", "ack")
    ]);
  }
};
