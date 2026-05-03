import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

const DEFAULT_SETTINGS = {
    name: 'User',
    email: 'user@example.com',
    currency: 'INR',
    theme: 'dark',
    accentColor: '#3b82f6',
    categories: ['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare']
};

export const useAppState = (userEmail) => {
    // Initialize state
    const [transactions, setTransactions] = useState([]);
    const [goals, setGoals] = useState([]);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [recurring, setRecurring] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);

    // Axios instance with headers
    const api = useMemo(() => {
        return axios.create({
            baseURL: API_BASE,
            headers: {
                'x-user-email': userEmail || 'default'
            }
        });
    }, [userEmail]);

    // Initial Load
    useEffect(() => {
        if (!userEmail) return;

        api.get('/data')
            .then(res => {
                const response = res.data;
                if (response.success) {
                    const data = response.data;
                    setTransactions(data.transactions || []);
                    setGoals(data.goals || []);
                    setRecurring(data.recurring || []);
                    setSettings(prev => ({ ...prev, ...data.settings }));
                }
                setIsLoaded(true);
            })
            .catch(err => {
                console.error("Failed to fetch data", err);
                setIsLoaded(true);
            });
    }, [api, userEmail]);

    // Apply theme/accent globals when settings change
    useEffect(() => {
        if (!isLoaded) return;
        document.body.className = settings.theme === 'light' ? 'light-theme' : '';
        document.documentElement.style.setProperty('--accent-blue', settings.accentColor || '#3b82f6');
    }, [settings.theme, settings.accentColor, isLoaded]);

    // Computed Values
    const totals = useMemo(() => {
        return transactions.reduce((acc, t) => {
            const amount = parseFloat(t.amount) || 0;
            if (t.type === 'income') acc.income += amount;
            else if (t.type === 'expenses') acc.expenses += amount;
            else if (t.type === 'savings') acc.savings += amount;
            return acc;
        }, { income: 0, expenses: 0, savings: 0 });
    }, [transactions]);

    const balance = totals.income - totals.expenses - totals.savings;

    // Actions
    const fetchTransactions = async (filters = {}) => {
        try {
            const res = await api.get('/transactions', { params: filters });
            if (res.data.success) {
                setTransactions(res.data.data);
            }
        } catch (err) { console.error("Failed to fetch filtered transactions", err); }
    };

    const addTransaction = async (t) => {
        try {
            const res = await api.post('/transactions', t);
            if (res.data.success) {
                setTransactions(prev => [res.data.data, ...prev]);
            }
        } catch (err) { console.error("Failed to add transaction", err); }
    };

    const updateTransaction = async (id, updates) => {
        try {
            const res = await api.put(`/transactions/${id}`, updates);
            if (res.data.success) {
                setTransactions(prev => prev.map(t => t.id === id ? res.data.data : t));
            }
        } catch (err) { console.error("Failed to update transaction", err); }
    };

    const deleteTransaction = async (id) => {
        try {
            const res = await api.delete(`/transactions/${id}`);
            if (res.data.success) {
                setTransactions(prev => prev.filter(t => t.id !== id));
            }
        } catch (err) { console.error("Failed to delete transaction", err); }
    };

    const updateSettings = async (newS) => {
        try {
            const res = await api.post('/settings', newS);
            if (res.data.success) {
                setSettings(prev => ({ ...prev, ...res.data.data }));
            }
        } catch (err) { console.error("Failed to update settings", err); }
    };

    const addGoal = async (g) => {
        try {
            const res = await api.post('/goals', g);
            if (res.data.success) {
                setGoals(prev => [...prev, res.data.data]);
            }
        } catch (err) { console.error("Failed to add goal", err); }
    };

    const updateGoal = async (id, updates) => {
        try {
            const res = await api.put(`/goals/${id}`, updates);
            if (res.data.success) {
                setGoals(prev => prev.map(g => g.id === id ? res.data.data : g));
            }
        } catch (err) { console.error("Failed to update goal", err); }
    };

    const deleteGoal = async (id) => {
        try {
            const res = await api.delete(`/goals/${id}`);
            if (res.data.success) {
                setGoals(prev => prev.filter(g => g.id !== id));
            }
        } catch (err) { console.error("Failed to delete goal", err); }
    };

    const updateGoalProgress = async (id, amount) => {
        try {
            const res = await api.patch(`/goals/${id}/progress`, { amount });
            if (res.data.success) {
                setGoals(prev => prev.map(g => g.id === id ? res.data.data : g));
            }
        } catch (err) { console.error("Failed to update goal progress", err); }
    };

    const fetchHealth = async () => {
        try {
            const res = await api.get('/budgets/health');
            return res.data.success ? res.data.data : [];
        } catch (err) { 
            console.error("Failed to fetch health data", err); 
            return [];
        }
    };

    const fetchAnalytics = async () => {
        try {
            const res = await api.get('/analytics/summary');
            return res.data.success ? res.data.data : [];
        } catch (err) {
            console.error("Failed to fetch analytics summary", err);
            return [];
        }
    };

    const fetchAlerts = async () => {
        try {
            const res = await api.get('/alerts');
            return res.data.success ? res.data.data : [];
        } catch (err) {
            console.error("Failed to fetch alerts", err);
            return [];
        }
    };

    const exportCSV = () => {
        api.get('/export/csv', { responseType: 'blob' })
            .then(res => {
                const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
                const link = document.createElement('a');
                link.href = blobUrl;
                link.setAttribute('download', 'budget_export.csv');
                document.body.appendChild(link);
                link.click();
                link.remove();
            })
            .catch(err => console.error("Export failed", err));
    };

    const fetchAIAdvisor = async (data) => {
        try {
            const res = await api.post('/ai/advisor', data);
            return res.data.success ? res.data.data : [];
        } catch (err) {
            console.error("Failed to fetch AI insights", err);
            return ["Unable to connect to AI Advisor right now. Please try again later."];
        }
    };

    const suggestCategory = async (description) => {
        try {
            const res = await api.post('/ai/categorize', { description });
            return res.data.success ? res.data.category : null;
        } catch (err) {
            console.error("Failed to suggest category", err);
            return null;
        }
    };

    const addRecurring = async (rec) => {
        try {
            const res = await api.post('/recurring', rec);
            if (res.data.success) {
                setRecurring(prev => [...prev, res.data.data]);
            }
        } catch (err) { console.error("Failed to add recurring item", err); }
    };

    const deleteRecurring = async (id) => {
        try {
            const res = await api.delete(`/recurring/${id}`);
            if (res.data.success) {
                setRecurring(prev => prev.filter(r => r.id !== id));
            }
        } catch (err) { console.error("Failed to delete recurring item", err); }
    };

    const exportPDF = async (reportData) => {
        // ... (existing implementation)
    };

    const seedData = async () => {
        try {
            const res = await api.post('/seed');
            if (res.data.success) {
                window.location.reload(); // Refresh to see new data
            }
        } catch (err) { console.error("Seeding failed", err); }
    };

    return { 
        transactions, goals, settings, totals, balance, isLoaded, recurring,
        fetchTransactions, addTransaction, updateTransaction, deleteTransaction, 
        updateSettings, addGoal, updateGoal, deleteGoal, updateGoalProgress,
        fetchHealth, exportCSV, fetchAIAdvisor, suggestCategory,
        addRecurring, deleteRecurring, exportPDF, seedData, fetchAnalytics, fetchAlerts
    };
};

