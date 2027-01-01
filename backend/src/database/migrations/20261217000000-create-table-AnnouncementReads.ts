import { QueryInterface, DataTypes, literal } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.createTable(
        "AnnouncementReads",
        {
          id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
          },
          announcementId: {
            type: DataTypes.INTEGER,
            references: { model: "Announcements", key: "id" },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
            allowNull: false
          },
          userId: {
            type: DataTypes.INTEGER,
            references: { model: "Users", key: "id" },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
            allowNull: false
          },
          readAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: literal("CURRENT_TIMESTAMP")
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: false
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: false
          }
        },
        { transaction }
      );
      await queryInterface.addIndex(
        "AnnouncementReads",
        ["announcementId", "userId"],
        {
          transaction,
          unique: true,
          name: "unique_announcement_read"
        }
      );
      await queryInterface.addIndex("AnnouncementReads", ["userId"], {
        transaction
      });
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.dropTable("AnnouncementReads");
  }
};
