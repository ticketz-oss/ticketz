import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  BelongsTo,
  HasMany,
  ForeignKey
} from "sequelize-typescript";
import AnnouncementRead from "./AnnouncementRead";
import { validateButtons, ActionButton } from "../helpers/announcementContent";
import Company from "./Company";

@Table
class Announcement extends Model<Announcement> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  priority: number; //1 - alta, 2 - média, 3 - baixa

  @Column
  title: string;

  @Column(DataType.TEXT)
  text: string;

  @Column
  mediaPath: string;

  @Column
  mediaName: string;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  status: boolean;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    defaultValue: "all",
    validate: { isIn: [["all", "admins", "users"]] }
  })
  targetAudience: string;

  @Column(DataType.DATE)
  scheduledAt: Date;

  @Column(DataType.DATE)
  expiresAt: Date;

  @Column(DataType.TEXT)
  content: string;

  @Column(DataType.TEXT)
  headerImagePath: string;

  @Column(DataType.STRING(120))
  footer: string;

  @Column({ type: DataType.JSONB, validate: { validateButtons } })
  actionButtons: ActionButton[];

  @HasMany(() => AnnouncementRead)
  reads: AnnouncementRead[];

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsTo(() => Company)
  company: Company;
}

export default Announcement;
