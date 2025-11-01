import { Schema, model, Document } from "mongoose";

export interface IClick extends Document {
  linkId: any;
  code: string;
  ts: Date;
  ip: string;
  country?: string;
  region?: string;
  city?: string;
  ua: string;
  referrer?: string;
  isBot?: boolean;
}

const ClickSchema = new Schema<IClick>({
  linkId: { type: Schema.Types.ObjectId, ref: "Link", required: true, index: true },
  code: { type: String, required: true },
  ts: { type: Date, default: Date.now, index: true },
  ip: { type: String },
  country: { type: String },
  region: { type: String },
  city: { type: String },
  ua: { type: String },
  referrer: { type: String },
  isBot: { type: Boolean, default: false }
});

export default model<IClick>("Click", ClickSchema);
