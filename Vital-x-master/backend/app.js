import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

// Import Models
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import Goal from './models/Goal.js';
import Recurring from './models/Recurring.js';

const app = express();
const PORT = process.env.PORT || 3001;

// --- CONFIGURATION ---
const DEFAULT_SETTINGS = {
    name: 'User',
    email: '',
    currency: 'INR',
    theme: 'dark',
    accentColor: '#3b82f6',
    avatar: null,
    categories: ['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare'],
    budgets: {
        'Housing': 0,
        'Food': 0,
        'Transport': 0,
        'Entertainment': 0,
        'Shopping': 0,
        'Healthcare': 0
    }
};

// --- DATABASE INITIALIZATION ---
mongoose.connect(process.env.MONGO_URI, { family: 4 })
.then(() => {
    console.log('\x1b[32m[Database]\x1b[0m Connected to MongoDB successfully.');
}).catch(err => {
    console.error('\x1b[31m[Database Error]\x1b[0m Could not connect to MongoDB:', err.message);
});

// --- AI INITIALIZATION ---
const genAI = new GoogleGenerativeAI(process.env.VITE_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('dev'));

// Inject user data into the request
app.use(async (req, res, next) => {
    try {
        const email = req.headers['x-user-email'] || 'default';
        let user = await User.findOne({ email });
        
        if (!user) {
            user = new User({ 
                email, 
                settings: { 
                    ...DEFAULT_SETTINGS, 
                    email: email, 
                    name: email !== 'default' ? email.split('@')[0] : 'Guest' 
                } 
            });
            await user.save();
        }
        
        req.user = user;
        req.userEmail = email;
        next();
    } catch (error) {
        next(error);
    }
});

/**
 * Processes recurring transactions for a user.
 */
async function processRecurring(userId) {
    const recurringItems = await Recurring.find({ userId });
    const now = new Date();

    for (let rec of recurringItems) {
        const lastDate = rec.lastProcessed ? new Date(rec.lastProcessed) : new Date(rec.startDate);
        const daysSince = (now - lastDate) / (1000 * 60 * 60 * 24);
        
        let shouldProcess = false;
        if (rec.frequency === 'monthly' && daysSince >= 30) shouldProcess = true;
        if (rec.frequency === 'weekly' && daysSince >= 7) shouldProcess = true;
        if (rec.frequency === 'yearly' && daysSince >= 365) shouldProcess = true;

        if (shouldProcess) {
            await Transaction.create({
                userId,
                type: rec.type,
                amount: rec.amount,
                category: rec.category,
                desc: `[Recurring] ${rec.desc}`,
                date: now
            });
            
            rec.lastProcessed = now;
            await rec.save();
        }
    }
}

// --- API ROUTES ---

// Get all data for the current user (dashboard initial load)
app.get('/api/data', async (req, res) => {
    try {
        await processRecurring(req.user._id);
        
        const [transactions, goals, recurring] = await Promise.all([
            Transaction.find({ userId: req.user._id }).sort({ date: -1 }),
            Goal.find({ userId: req.user._id }),
            Recurring.find({ userId: req.user._id })
        ]);

        const data = {
            settings: req.user.settings,
            transactions,
            goals,
            recurring
        };

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Sync Google User Info
app.post('/api/auth/google', async (req, res) => {
    try {
        const { name, picture } = req.body;
        if (name) req.user.settings.name = name;
        if (picture) req.user.settings.avatar = picture;
        await req.user.save();
        res.json({ success: true, data: req.user.settings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is healthy' });
});

// Get filtered transactions
app.get('/api/transactions', async (req, res) => {
  try {
    let { type, category, search, startDate, endDate } = req.query;
    
    let query = { userId: req.user._id };
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }
    
    let transactions = await Transaction.find(query).sort({ date: -1 });

    if (search) {
      const q = search.toLowerCase();
      transactions = transactions.filter(t => 
        (t.desc && t.desc.toLowerCase().includes(q)) || 
        (t.category && t.category.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add a new transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { type, amount, category, desc, description, date } = req.body;
    if (!type || !amount) return res.status(400).json({ success: false, message: 'Type and amount are required.' });

    const transaction = await Transaction.create({ 
        userId: req.user._id,
        type, 
        amount: parseFloat(amount), 
        category: category || 'General', 
        desc: desc || description || '', 
        date: date ? new Date(date) : new Date() 
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update a transaction
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOneAndUpdate(
        { _id: id, userId: req.user._id }, 
        req.body, 
        { new: true }
    );
    
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete a transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findOneAndDelete({ _id: id, userId: req.user._id });
    
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.status(200).json({ success: true, message: 'Transaction deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add a new goal
app.post('/api/goals', async (req, res) => {
  try {
    const goal = await Goal.create({
        userId: req.user._id,
        ...req.body
    });
    res.status(201).json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update a goal
app.put('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await Goal.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        req.body,
        { new: true }
    );
    
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Patch goal progress
app.patch('/api/goals/:id/progress', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    
    const goal = await Goal.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        { $inc: { current: parseFloat(amount) } },
        { new: true }
    );

    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete a goal
app.delete('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await Goal.findOneAndDelete({ _id: id, userId: req.user._id });
    
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.status(200).json({ success: true, message: 'Goal deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update user settings
app.post('/api/settings', async (req, res) => {
  try {
    // Merge budgets if provided
    if (req.body.budgets) {
        req.user.settings.budgets = { ...req.user.settings.budgets, ...req.body.budgets };
        delete req.body.budgets;
    }
    
    // Update other settings
    Object.keys(req.body).forEach(key => {
        req.user.settings[key] = req.body[key];
    });

    req.user.markModified('settings');
    await req.user.save();
    
    res.json({ success: true, data: req.user.settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get summarized statistics
app.get('/api/stats', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id });
        
        const stats = transactions.reduce((acc, t) => {
            const amt = parseFloat(t.amount);
            if (t.type === 'income') acc.income += amt;
            else if (t.type === 'expenses') acc.expenses += amt;
            else if (t.type === 'savings') acc.savings += amt;
            return acc;
        }, { income: 0, expenses: 0, savings: 0 });

        const categoryBreakdown = transactions
            .filter(t => t.type === 'expenses')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
                return acc;
            }, {});

        res.json({
            success: true,
            data: {
                ...stats,
                balance: stats.income - stats.expenses - stats.savings,
                categoryBreakdown
            }
        });
    } catch(error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Financial Health (Budgets vs Spending)
app.get('/api/budgets/health', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id });
        
        let budgets = {};
        if (req.user.settings.budgets && req.user.settings.budgets instanceof Map) {
            budgets = Object.fromEntries(req.user.settings.budgets);
        } else {
            budgets = req.user.settings.budgets || {};
        }

        const categories = req.user.settings.categories || [];
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const spending = transactions
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'expenses' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
                return acc;
            }, {});

        const health = categories.map(cat => ({
            category: cat,
            budget: budgets[cat] || 0,
            spent: spending[cat] || 0,
            remaining: (budgets[cat] || 0) - (spending[cat] || 0),
            percentage: budgets[cat] > 0 ? (spending[cat] / budgets[cat]) * 100 : 0
        }));

        res.json({ success: true, data: health });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Analytics Summary (Monthly Trends)
app.get('/api/analytics/summary', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id });
        const now = new Date();
        const monthsRange = 6;
        const results = [];

        for (let i = 0; i < monthsRange; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthName = d.toLocaleString('default', { month: 'short' });
            const year = d.getFullYear();
            const month = d.getMonth();

            const monthlyData = transactions.filter(t => {
                const td = new Date(t.date);
                return td.getMonth() === month && td.getFullYear() === year;
            });

            const income = monthlyData.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0);
            const expenses = monthlyData.filter(t => t.type === 'expenses').reduce((sum, t) => sum + parseFloat(t.amount), 0);
            const savings = monthlyData.filter(t => t.type === 'savings').reduce((sum, t) => sum + parseFloat(t.amount), 0);

            results.push({
                month: monthName,
                income,
                expenses,
                savings,
                net: income - expenses - savings
            });
        }

        res.json({ success: true, data: results.reverse() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// CSV Export
app.get('/api/export/csv', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
        if (!transactions || transactions.length === 0) return res.status(404).send('No data to export');

        const headers = 'Date,Type,Category,Description,Amount\n';
        const rows = transactions.map(t => 
            `${t.date},${t.type},${t.category},"${(t.desc || t.description || '').replace(/"/g, '""')}",${t.amount}`
        ).join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=budget_tracker_export_${Date.now()}.csv`);
        res.status(200).send(headers + rows);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// AI Advisor Endpoint
app.post('/api/ai/advisor', async (req, res) => {
    try {
        const { totals, balance, transactions, goals = [] } = req.body;
        
        if (!process.env.VITE_GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            // Smart Local Fallback Insights
            const localTips = [];
            const { income, expenses, savings } = totals;
            
            if (income > 0) {
                const expenseRatio = (expenses / income) * 100;
                if (expenseRatio > 90) localTips.push("⚠️ High spending alert: Your expenses are nearly matching your income.");
                else if (expenseRatio > 70) localTips.push("📊 Budget Tip: Try to keep essential expenses under 50% of your income.");
                else localTips.push("✨ Great job! Your spending is well within your income limits.");
            }

            const savingsRate = income > 0 ? (savings / income) * 100 : 0;
            if (savingsRate < 10) localTips.push("💡 Pro Tip: Aim to save at least 15-20% of your total income each month.");
            
            if (goals.length === 0) {
                localTips.push("🎯 Achievement Unlocked? Not yet! Set a financial goal to track your progress.");
            } else {
                const nearGoal = goals.find(g => (g.current / g.target) > 0.8 && g.current < g.target);
                if (nearGoal) localTips.push(`🚀 You're almost there! Only a little more to reach your "${nearGoal.name}" goal.`);
            }

            const spendingByCat = transactions.reduce((acc, t) => {
                if (t.type === 'expenses') acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});
            
            const topCategory = Object.keys(spendingByCat).sort((a,b) => spendingByCat[b] - spendingByCat[a])[0];
            if (topCategory && spendingByCat[topCategory] > expenses * 0.4) {
                localTips.push(`🔍 Spending Insight: ${topCategory} accounts for over 40% of your expenses this month.`);
            }

            if (localTips.length < 3) localTips.push("📱 ProBudget Tip: Log transactions daily for the most accurate financial picture.");

            return res.json({ 
                success: true, 
                data: localTips.slice(0, 4)
            });
        }

        const recentTransactions = transactions.slice(0, 15).map(t => 
            `- ${t.date}: ${t.type} of ${t.amount} in ${t.category} (${t.desc || 'No description'})`
        ).join('\n');

        const activeGoals = goals.filter(g => g.current < g.target).map(g => 
            `- ${g.name}: ${g.current}/${g.target} ${DEFAULT_SETTINGS.currency}`
        ).join('\n');

        const prompt = `
            You are a professional, friendly financial AI advisor for an app called ProBudget. 
            Analyze the following user data and provide exactly 3-4 concise, actionable, and encouraging financial tips (1 sentence each).
            Format the output as a simple JSON array of strings.
            
            USER DATA:
            - Current Balance: ${balance} ${DEFAULT_SETTINGS.currency}
            - Monthly Totals: Income: ${totals.income}, Expenses: ${totals.expenses}, Savings: ${totals.savings}
            - Recent Transactions:
            ${recentTransactions || 'No recent transactions.'}
            - Active Goals:
            ${activeGoals || 'No active goals.'}
            
            Return ONLY the valid JSON array of strings.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        const jsonMatch = text.match(/\[.*\]/s);
        const tips = jsonMatch ? JSON.parse(jsonMatch[0]) : [text];

        res.json({ success: true, data: tips });
    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ success: false, message: "Failed to generate AI insights." });
    }
});

// AI Categorization Endpoint
app.post('/api/ai/categorize', async (req, res) => {
    try {
        const { description } = req.body;
        const categories = req.user.settings.categories || DEFAULT_SETTINGS.categories;

        if (!description) return res.status(400).json({ success: false, message: "Description is required." });

        if (!process.env.VITE_GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            const d = description.toLowerCase();
            if (d.match(/rent|house|flat|room|stay/)) return res.json({ success: true, category: 'Housing' });
            if (d.match(/food|pizza|burger|restaurant|swiggy|zomato|groceries|eat/)) return res.json({ success: true, category: 'Food' });
            if (d.match(/uber|ola|cab|train|bus|metro|fuel|petrol|car/)) return res.json({ success: true, category: 'Transport' });
            if (d.match(/movie|netflix|game|concert|fun|party/)) return res.json({ success: true, category: 'Entertainment' });
            if (d.match(/amazon|flipkart|shop|clothe|gift|bought/)) return res.json({ success: true, category: 'Shopping' });
            if (d.match(/doctor|med|hospital|pharmacy|gym|health/)) return res.json({ success: true, category: 'Healthcare' });
            
            return res.json({ success: true, category: categories[0] });
        }

        const prompt = `
            You are a transaction categorization assistant. 
            Given the description: "${description}"
            And the available categories: ${categories.join(', ')}
            
            Pick the most appropriate category from the list. 
            If none fit well, pick the closest one or "Healthcare" (if relevant) or the first one.
            Return ONLY the name of the category.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const suggestion = response.text().trim();

        const matched = categories.find(c => suggestion.toLowerCase().includes(c.toLowerCase())) || categories[0];

        res.json({ success: true, category: matched });
    } catch (error) {
        console.error("AI Categorization Error:", error);
        res.status(500).json({ success: false, message: "Failed to categorize." });
    }
});

// Get Budget Alerts (Warnings for over-spending)
app.get('/api/alerts', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id });
        
        let budgets = {};
        if (req.user.settings.budgets && req.user.settings.budgets instanceof Map) {
            budgets = Object.fromEntries(req.user.settings.budgets);
        } else {
            budgets = req.user.settings.budgets || {};
        }

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const spending = transactions
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'expenses' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
                return acc;
            }, {});

        const alerts = [];
        Object.keys(budgets).forEach(cat => {
            const limit = budgets[cat];
            const spent = spending[cat] || 0;

            if (limit > 0) {
                if (spent > limit) {
                    alerts.push({
                        type: 'danger',
                        category: cat,
                        message: `Budget Exceeded! Spent ₹${spent} in ${cat} (Limit: ₹${limit}).`
                    });
                } else if (spent > limit * 0.8) {
                    alerts.push({
                        type: 'warning',
                        category: cat,
                        message: `Budget Warning: You've used 80% of your ${cat} budget.`
                    });
                }
            }
        });

        res.json({ success: true, data: alerts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- RECURRING ROUTES ---

app.get('/api/recurring', async (req, res) => {
    try {
        const recurring = await Recurring.find({ userId: req.user._id });
        res.json({ success: true, data: recurring });
    } catch(error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/recurring', async (req, res) => {
    try {
        const item = await Recurring.create({
            userId: req.user._id,
            ...req.body
        });
        res.status(201).json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.delete('/api/recurring/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const item = await Recurring.findOneAndDelete({ _id: id, userId: req.user._id });
        
        if (!item) return res.status(404).json({ success: false, message: 'Recurring item not found.' });
        res.json({ success: true, message: 'Recurring item deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- SYSTEM / SEEDING ---

app.post('/api/seed', async (req, res) => {
    try {
        const now = new Date();
        const past = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

        await Transaction.insertMany([
            { userId: req.user._id, type: 'income', amount: 50000, category: 'Salaries', desc: 'Monthly Salary', date: past(1) },
            { userId: req.user._id, type: 'expenses', amount: 1500, category: 'Food', desc: 'Premium Dinner', date: past(2) },
            { userId: req.user._id, type: 'expenses', amount: 12000, category: 'Housing', desc: 'Monthly Rent', date: past(5) },
            { userId: req.user._id, type: 'savings', amount: 5000, category: 'Savings', desc: 'Emergency Fund', date: past(10) },
            { userId: req.user._id, type: 'expenses', amount: 800, category: 'Transport', desc: 'Fuel Refill', date: past(3) },
            { userId: req.user._id, type: 'expenses', amount: 2000, category: 'Shopping', desc: 'New Headphones', date: past(15) },
            { userId: req.user._id, type: 'income', amount: 2500, category: 'Other', desc: 'Freelance Work', date: past(20) },
            { userId: req.user._id, type: 'expenses', amount: 600, category: 'Healthcare', desc: 'Supplements', date: past(12) }
        ]);

        await Goal.insertMany([
            { userId: req.user._id, name: 'MacBook Pro', target: 200000, current: 45000, category: 'Savings', deadline: new Date('2026-12-31') },
            { userId: req.user._id, name: 'World Tour', target: 500000, current: 15000, category: 'Leisure', deadline: new Date('2027-06-01') }
        ]);

        await Recurring.create({
            userId: req.user._id,
            desc: 'Netflix Subscription', 
            amount: 14.99, 
            type: 'expenses', 
            category: 'Entertainment', 
            frequency: 'monthly', 
            startDate: past(30), 
            lastProcessed: past(2)
        });

        res.json({ success: true, message: 'Sample data seeded successfully into MongoDB!' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- ERROR HANDLING ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`\x1b[32m[Server]\x1b[0m Running at http://localhost:${PORT}`);
});
