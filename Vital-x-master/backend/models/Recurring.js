import mongoose from 'mongoose';

const recurringSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  desc: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, required: true, enum: ['income', 'expenses', 'savings'] },
  category: { type: String, default: 'General' },
  frequency: { type: String, default: 'monthly', enum: ['weekly', 'monthly', 'yearly'] },
  startDate: { type: Date, default: Date.now },
  lastProcessed: { type: Date, default: null }
}, { timestamps: true });

const Recurring = mongoose.model('Recurring', recurringSchema);
export default Recurring;
