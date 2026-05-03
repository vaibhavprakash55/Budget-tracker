import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  target: { type: Number, required: true },
  current: { type: Number, default: 0 },
  category: { type: String, default: 'General' },
  deadline: { type: Date }
}, { timestamps: true });

const Goal = mongoose.model('Goal', goalSchema);
export default Goal;
