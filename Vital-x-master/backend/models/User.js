import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  settings: {
    name: { type: String, default: 'User' },
    currency: { type: String, default: 'INR' },
    theme: { type: String, default: 'dark' },
    accentColor: { type: String, default: '#3b82f6' },
    avatar: { type: String, default: null },
    categories: { 
      type: [String], 
      default: ['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare'] 
    },
    budgets: {
      type: Map,
      of: Number,
      default: {
        'Housing': 0,
        'Food': 0,
        'Transport': 0,
        'Entertainment': 0,
        'Shopping': 0,
        'Healthcare': 0
      }
    }
  }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
