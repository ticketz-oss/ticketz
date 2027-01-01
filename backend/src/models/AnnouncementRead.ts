import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  ForeignKey,
  BelongsTo,
  Index
} from "sequelize-typescript";
import Announcement from "./Announcement";
import User from "./User";

@Table({
  tableName: "AnnouncementReads",
  timestamps: true
})
class AnnouncementRead extends Model<AnnouncementRead> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Index({ name: "unique_announcement_read", unique: true })
  @ForeignKey(() => Announcement)
  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  announcementId: number;

  @Index({ name: "unique_announcement_read", unique: true })
  @Index
  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false
  })
  userId: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW
  })
  readAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsTo(() => Announcement)
  announcement: Announcement;

  @BelongsTo(() => User)
  user: User;
}

export default AnnouncementRead;
