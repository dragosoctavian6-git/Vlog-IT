import mongoose from 'mongoose';

const vlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    videoUrl: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

export default mongoose.model('Vlog', vlogSchema);
