import { model, Schema, Types } from "mongoose";

export interface IVlog {
  title: string;
  description: string;
  videoUrl: string;
  imageUrl: string;
  tags: string[];
  creator: Types.ObjectId;
  likes: Types.ObjectId[];
  views: number;
  viewedBy: Types.ObjectId[];
  comments: Types.DocumentArray<{
    author: Types.ObjectId;
    text: string;
    createdAt: Date;
  }>;
  commentsCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const commentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const vlogSchema = new Schema<IVlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    videoUrl: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    tags: [{ type: String, trim: true, lowercase: true }],
    creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    views: { type: Number, default: 0 },
    viewedBy: { type: [Schema.Types.ObjectId], ref: "User", default: [], select: false },
    comments: { type: [commentSchema], default: [], select: false },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default model<IVlog>("Vlog", vlogSchema);
