import { QueryInterface, DataTypes } from "sequelize";

const INDEX_NAME = "idx_campaign_shipping_message_id";

const hasIndex = async (
  queryInterface: QueryInterface,
  indexName: string
): Promise<boolean> => {
  const indexes = (await queryInterface.showIndex(
    "CampaignShipping"
  )) as unknown as Array<{ name?: string }>;

  return indexes.some(index => index.name === indexName);
};

export default {
  up: async (queryInterface: QueryInterface) => {
    // checks are being done because possible partial
    // execution of previous version of this file
    const table = await queryInterface.describeTable("CampaignShipping");

    if (!table.ack) {
      await queryInterface.addColumn("CampaignShipping", "ack", {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
      });
    }

    if (!table.error) {
      await queryInterface.addColumn("CampaignShipping", "error", {
        type: DataTypes.JSONB,
        allowNull: true
      });
    }

    if (!table.messageId) {
      await queryInterface.addColumn("CampaignShipping", "messageId", {
        type: DataTypes.STRING,
        allowNull: true
      });
    }

    if (!(await hasIndex(queryInterface, INDEX_NAME))) {
      await queryInterface.addIndex("CampaignShipping", ["messageId"], {
        name: INDEX_NAME
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeIndex("CampaignShipping", INDEX_NAME);
    await queryInterface.removeColumn("CampaignShipping", "messageId");
    await queryInterface.removeColumn("CampaignShipping", "error");
    await queryInterface.removeColumn("CampaignShipping", "ack");
  }
};
