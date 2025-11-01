import { Schema, model, Document } from "mongoose";

export interface ILink extends Document {
  code: string;
  longUrl: string;
  customAlias?: string;
  createdAt: Date;
  expireAt?: Date;
  maxClicks?: number;
  clickCount: number;
  title?: string;
  isActive: boolean;
}

const LinkSchema = new Schema<ILink>({
  code: { type: String, required: true, unique: true, index: true },
  longUrl: { type: String, required: true },
  customAlias: { type: String, index: true, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now },
  expireAt: { type: Date }, // optional TTL index below
  maxClicks: { type: Number },
  clickCount: { type: Number, default: 0 },
  title: { type: String },
  isActive: { type: Boolean, default: true }
});

// optional TTL: if you want documents to auto-expire at expireAt
LinkSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

export default model<ILink>("Link", LinkSchema);
