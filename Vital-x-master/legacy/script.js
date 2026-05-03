/**
 * Pro Budget Tracker Logic
 * Implements Vanilla JS state management and Chart.js integration
 */

// Initial Mock Data (Empty for user input)
let transactions = [];
let goals = []; // App state for goals

// User Settings State
let userSettings = {
    name: 'Welcome Back',
    email: 'user@example.com',
    themeColor: '#3b82f6',
    isLightMode: false,
    notifications: { email: true, alerts: true },
    budgetLimit: 50000,
    language: 'en'
};

// Global State for Transactions View
let tFilter = {
    search: '',
    type: 'all',
    dateStart: '',
    dateEnd: '',
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    limit: 10
};

// Category Icons Mapping
const categoryIcons = {
    income: 'fa-hand-holding-dollar',
    expenses: 'fa-cart-shopping',
    savings: 'fa-piggy-bank',
    travel: 'fa-plane',
    gadget: 'fa-laptop-code',
    education: 'fa-user-graduate',
    emergency: 'fa-triangle-exclamation',
    vehicle: 'fa-car',
    property: 'fa-house-chimney',
    other: 'fa-shapes'
};

// Global Chart Instances
let budgetChartInstance = null;
let trendChartInstance = null;

// DOM Elements Selection
const elements = {
    totalBalance: document.getElementById('total-balance'),
    actIncome: document.getElementById('actual-income'),
    estIncome: document.getElementById('est-income'),
    actExpenses: document.getElementById('actual-expenses'),
    estExpenses: document.getElementById('est-expenses'),
    actSavings: document.getElementById('actual-savings'),
    estSavings: document.getElementById('est-savings'),
    form: document.getElementById('transaction-form'),
    list: document.getElementById('transaction-list'),
    dateInput: document.getElementById('date'),
    descInput: document.getElementById('desc'),
    typeInput: document.getElementById('type'),
    estInput: document.getElementById('estAmount'),
    actInput: document.getElementById('actAmount'),
    
    // New Transaction Fields
    noteInput: document.getElementById('t-note'),
    editIdInput: document.getElementById('edit-transaction-id'),
    btnSaveTransaction: document.getElementById('btn-save-transaction'),

    // Advanced Transaction Elements
    searchTransactions: document.getElementById('search-transactions'),
    filterType: document.getElementById('filter-type'),
    filterDateStart: document.getElementById('filter-date-start'),
    filterDateEnd: document.getElementById('filter-date-end'),
    btnResetFilters: document.getElementById('btn-reset-filters'),
    btnExportCSV: document.getElementById('btn-export-csv'),
    btnClearAllTrans: document.getElementById('btn-clear-all'),
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),

    pageTitle: document.getElementById('page-title'),
    viewDashboard: document.getElementById('view-dashboard'),
    viewTransactions: document.getElementById('view-transactions'),
    viewGoals: document.getElementById('view-goals'),
    viewSettings: document.getElementById('view-settings'),
    themeToggle: document.getElementById('theme-toggle'),
    menuItems: document.querySelectorAll('.menu-item'),
    
    // Goals Elements
    goalsContainer: document.getElementById('goals-container'),
    goalModal: document.getElementById('goal-modal'),
    goalForm: document.getElementById('goal-form'),
    btnCreateGoal: document.getElementById('btn-create-goal'),
    btnCloseGoalModal: document.getElementById('close-goal-modal'),
    addMoneyModal: document.getElementById('add-money-modal'),
    moneyForm: document.getElementById('money-form'),
    btnCloseMoneyModal: document.getElementById('close-money-modal'),
    btnExportGoals: document.getElementById('btn-export-goals'),
    
    // New Goals Elements
    historyModal: document.getElementById('history-modal'),
    btnCloseHistoryModal: document.getElementById('close-history-modal'),
    historyList: document.getElementById('history-list-container'),
    notificationContainer: document.getElementById('notification-container'),
    
    // Settings Navigation
    settingsNavItems: document.querySelectorAll('.s-nav-item'),
    settingsSections: document.querySelectorAll('.settings-section'),
    colorDots: document.querySelectorAll('.color-dot'),
    profileForm: document.getElementById('form-profile'),
    profilePreview: document.getElementById('profile-preview'),
    profileUpload: document.getElementById('profile-upload-input'),

    // Auth Elements
    loginPage: document.getElementById('login-page'),
    mainApp: document.getElementById('main-app'),
    loginForm: document.getElementById('login-form'),
    btnLogout: document.getElementById('btn-logout'),

    // Social Login Buttons
    btnLoginGoogle: document.getElementById('btn-login-google'),
    btnLoginApple: document.getElementById('btn-login-apple'),
    googleAuthModal: document.getElementById('google-auth-modal'),
};

// Navigation / Tab Switching Logic
elements.menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
        const target = item.getAttribute('data-target');
        const currentActive = document.querySelector('.menu-item.active');
        if (!target || item === currentActive) return;
        
        e.preventDefault();
        
        // Determine animation direction
        const menuItemsArray = Array.from(elements.menuItems);
        const currentIndex = menuItemsArray.indexOf(currentActive);
        const targetIndex = menuItemsArray.indexOf(item);
        const animClass = targetIndex > currentIndex ? 'view-enter-right' : 'view-enter-left';
        
        // Update Active State
        elements.menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        // Update Title
        if(elements.pageTitle) {
            elements.pageTitle.textContent = item.getAttribute('data-title');
        }
        
        // Switch Views View with Animation
        const views = [elements.viewDashboard, elements.viewTransactions, elements.viewGoals, elements.viewSettings];
        views.forEach(v => {
            if(v) {
                v.style.display = 'none';
                v.classList.remove('view-enter-right', 'view-enter-left', 'fade-in');
            }
        });
        
        let targetView;
        if (target === 'dashboard') targetView = elements.viewDashboard;
        if (target === 'transactions') targetView = elements.viewTransactions;
        if (target === 'goals') targetView = elements.viewGoals;
        if (target === 'settings') targetView = elements.viewSettings;
        
        if (targetView) {
            targetView.style.display = 'block';
            targetView.classList.add(animClass);
            
            if (target === 'dashboard') {
                if (budgetChartInstance) budgetChartInstance.resize();
                if (trendChartInstance) trendChartInstance.resize();
                updateDashboardExtras();
            }
        }
    });
});

const updateDashboardExtras = () => {
    renderRecentActivity();
    updateBudgetProgress();
};

const renderRecentActivity = () => {
    const container = document.getElementById('dashboard-recent-activity');
    if (!container) return;
    
    const recent = transactions.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = '<p class="text-muted" style="text-align:center; padding:1rem;">No recent transactions.</p>';
        return;
    }
    
    container.innerHTML = recent.map((t, index) => {
        const iconClass = categoryIcons[t.type] || 'fa-shapes';
        const isIncome = t.type === 'income';
        return `
            <div class="activity-item staggered-${(index % 4) + 1}">
                <div class="activity-info">
                    <div class="activity-icon ${isIncome ? 'bg-blue' : 'bg-yellow'}">
                        <i class="fa-solid ${iconClass}"></i>
                    </div>
                    <div class="activity-details">
                        <h4>${t.description}</h4>
                        <p>${new Date(t.date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div class="activity-amount ${isIncome ? 'text-blue' : 'text-yellow'}">
                    ${isIncome ? '+' : '-'} ${formatCurrency(t.amount)}
                </div>
            </div>
        `;
    }).join('');
};

const updateBudgetProgress = () => {
    const bar = document.getElementById('budget-progress');
    if (!bar) return;
    
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'expenses').reduce((sum, t) => sum + t.amount, 0);
    
    let percentage = 0;
    if (totalIncome > 0) {
        percentage = Math.min((totalExpenses / totalIncome) * 100, 100);
    }
    
    bar.style.width = `${percentage}%`;
    // Update color based on health
    if (percentage > 85) bar.style.background = 'var(--danger)';
    else if (percentage > 60) bar.style.background = 'var(--accent-yellow)';
    else bar.style.background = 'linear-gradient(90deg, var(--accent-blue), var(--accent-light-blue))';
};

// --- NOTIFICATIONS ---
const showNotification = (message, type = 'success') => {
    if (!elements.notificationContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> <span>${message}</span>`;
    elements.notificationContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// --- GOALS LOGIC & MODALS ---

// Create Goal Modal
if (elements.btnCreateGoal) {
    elements.btnCreateGoal.onclick = () => {
        document.getElementById('goal-modal-title').textContent = 'Create New Goal';
        elements.goalForm.reset();
        document.getElementById('goal-id').value = '';
        elements.goalModal.classList.add('active');
    };
}

if (elements.btnCloseGoalModal) {
    elements.btnCloseGoalModal.onclick = () => {
        elements.goalModal.classList.remove('active');
    };
}

// History Modal
if (elements.btnCloseHistoryModal) {
    elements.btnCloseHistoryModal.onclick = () => {
        elements.historyModal.classList.remove('active');
    };
}

window.viewHistory = (id) => {
    const goal = goals.find(g => g.id === id);
    if (!goal || !goal.history) return;
    
    elements.historyList.innerHTML = '';
    goal.history.slice().reverse().forEach(entry => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <div>
                <div class="history-type">${entry.type}</div>
                <div class="history-date">${new Date(entry.date).toLocaleDateString()}</div>
            </div>
            <div class="history-amount">+${formatCurrency(entry.amount)}</div>
        `;
        elements.historyList.appendChild(item);
    });
    
    elements.historyModal.classList.add('active');
};

// Edit Goal
window.editGoal = (id) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    document.getElementById('goal-modal-title').textContent = 'Edit Goal';
    document.getElementById('goal-id').value = goal.id;
    document.getElementById('goal-name').value = goal.name;
    document.getElementById('goal-category').value = goal.category;
    document.getElementById('goal-deadline').value = goal.deadline;
    document.getElementById('goal-target').value = goal.target;
    document.getElementById('goal-saved').value = goal.saved;
    elements.goalModal.classList.add('active');
};

// Delete Goal
window.deleteGoal = (id) => {
    if (confirm('Delete this goal and all progress?')) {
        goals = goals.filter(g => g.id !== id);
        showNotification('Goal deleted successfully', 'info');
        renderGoals();
    }
};

window.openAddMoneyModal = (id) => {
    document.getElementById('money-goal-id').value = id;
    elements.moneyForm.reset();
    elements.addMoneyModal.classList.add('active');
};

if (elements.btnCloseMoneyModal) {
    elements.btnCloseMoneyModal.onclick = () => {
        elements.addMoneyModal.classList.remove('active');
    };
}

// Form Handlers
if (elements.goalForm) {
    elements.goalForm.onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('goal-id').value;
        const goalData = {
            name: document.getElementById('goal-name').value,
            category: document.getElementById('goal-category').value,
            deadline: document.getElementById('goal-deadline').value,
            target: parseFloat(document.getElementById('goal-target').value),
            saved: parseFloat(document.getElementById('goal-saved').value) || 0
        };

        if (id) {
            const idx = goals.findIndex(g => g.id == id);
            goals[idx] = { ...goals[idx], ...goalData };
            showNotification('Goal updated!');
        } else {
            goals.push({ 
                id: Date.now(), 
                ...goalData,
                history: [{ date: new Date().toISOString().split('T')[0], amount: goalData.saved, type: 'Initial' }]
            });
            showNotification('New Goal Created! 🚀');
        }
        elements.goalModal.classList.remove('active');
        renderGoals();
    };
}

if (elements.moneyForm) {
    elements.moneyForm.onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('money-goal-id').value;
        const amount = parseFloat(document.getElementById('money-amount').value);
        const goal = goals.find(g => g.id == id);
        if (goal) {
            goal.saved += amount;
            goal.history.push({ date: new Date().toISOString().split('T')[0], amount, type: 'Contribution' });
            
            if (goal.saved >= goal.target) {
                showNotification(`🎉 Congratulations! You achieved your goal: ${goal.name}`);
            } else {
                showNotification(`Added ${formatCurrency(amount)} to ${goal.name}`);
            }
        }
        elements.addMoneyModal.classList.remove('active');
        renderGoals();
    };
}

// Export Goals
if (elements.btnExportGoals) {
    elements.btnExportGoals.onclick = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(goals));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", "goals_export.json");
        dlAnchor.click();
        showNotification('Goals data exported! 📥');
    };
}

// Render Goals
const renderGoals = () => {
    if (!elements.goalsContainer) return;
    elements.goalsContainer.innerHTML = '';
    
    if (goals.length === 0) {
        elements.goalsContainer.innerHTML = `<div class="glass-panel" style="grid-column:1/-1; padding:3rem; text-align:center;"><p class="text-muted">No goals yet. Create one to get started!</p></div>`;
        return;
    }

    goals.forEach(g => {
        const percent = Math.min(100, (g.saved / g.target) * 100).toFixed(1);
        const diffTime = new Date(g.deadline) - new Date();
        const daysLeft = Math.ceil(diffTime / 86400000);
        const monthlyNeeded = daysLeft > 30 ? ((g.target - g.saved) / (daysLeft / 30.41)).toFixed(2) : (g.target - g.saved);

        const card = document.createElement('div');
        card.className = `goal-card glass-panel ${percent >= 100 ? 'completed' : ''}`;
        card.innerHTML = `
            ${percent >= 100 ? '<div class="goal-badge">🎉 Achieved!</div>' : ''}
            <div class="goal-header">
                <div>
                    <span class="goal-category">${g.category}</span>
                    <h3 class="goal-title">${g.name}</h3>
                </div>
                <div class="goal-actions">
                    <button class="action-btn" onclick="openAddMoneyModal(${g.id})" title="Add funding"><i class="fa-solid fa-plus"></i></button>
                    <button class="action-btn" onclick="viewHistory(${g.id})" title="View History"><i class="fa-solid fa-clock-rotate-left"></i></button>
                    <button class="action-btn" onclick="editGoal(${g.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button class="action-btn" onclick="deleteGoal(${g.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
            <div class="goal-progress-wrap">
                <div class="goal-amounts">
                    <span>${formatCurrency(g.saved)}</span>
                    <span>Target: <strong>${formatCurrency(g.target)}</strong></span>
                </div>
                <div class="progress-bg"><div class="progress-fill" style="width:${percent}%"></div></div>
                <div style="text-align:right; font-size:0.8rem; margin-top:5px; color:var(--accent-light-blue); font-weight:bold;">${percent}% Completed</div>
            </div>
            <div class="goal-stats">
                <div class="stat-item"><span class="stat-label">Days Left</span><span class="stat-value"><i class="fa-regular fa-calendar-check"></i> ${daysLeft > 0 ? daysLeft : 'Due'}</span></div>
                <div class="stat-item"><span class="stat-label">Save Monthly</span><span class="stat-value"><i class="fa-solid fa-indian-rupee-sign"></i> ${monthlyNeeded > 0 ? formatCurrency(parseFloat(monthlyNeeded)) : '0.00'}</span></div>
            </div>
            <div class="goal-footer">
                <div class="goal-prediction"><i class="fa-solid fa-wand-magic-sparkles"></i> Prediction: ${percent >= 100 ? 'Achieved' : (daysLeft > 0 ? (percent > 50 ? 'On Track' : 'Rising') : 'Overdue')}</div>
            </div>
        `;
        elements.goalsContainer.appendChild(card);
    });
};

// Toggle Theme Logic
let isLightMode = false;
if (elements.themeToggle) {
    elements.themeToggle.addEventListener('click', () => {
        isLightMode = !isLightMode;
        document.body.classList.toggle('light-theme', isLightMode);
        
        if (isLightMode) {
            elements.themeToggle.innerHTML = '<i class="fa-solid fa-toggle-on" style="margin-right: 6px; font-size: 1.2rem;"></i> <span>Enable Dark Mode</span>';
        } else {
            elements.themeToggle.innerHTML = '<i class="fa-solid fa-toggle-off" style="margin-right: 6px; font-size: 1.2rem;"></i> <span>Enable Light Mode</span>';
        }
        
        // Update Chart grid lines/axes slightly
        if (trendChartInstance) {
            trendChartInstance.options.scales.x.ticks.color = isLightMode ? '#334155' : '#94a3b8';
            trendChartInstance.options.scales.y.ticks.color = isLightMode ? '#334155' : '#94a3b8';
            trendChartInstance.options.scales.x.grid.color = isLightMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
            trendChartInstance.options.scales.y.grid.color = isLightMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
            trendChartInstance.update();
        }
    });
}

// Initialize Date to Today
const initDate = () => {
    elements.dateInput.valueAsDate = new Date();
};

// Currency Formatter
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { 
        style: 'currency', 
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
};

// Core Application Logic: Update Dashboard Data & UI
const updateDashboard = () => {
    // Accumulate totals
    const totals = {
        income: { act: 0, est: 0 },
        expenses: { act: 0, est: 0 },
        savings: { act: 0, est: 0 }
    };

    transactions.forEach(t => {
        totals[t.type].act += parseFloat(t.actAmount || 0);
        totals[t.type].est += parseFloat(t.estAmount || 0);
    });

    // Calculate Total Balance = Actual Income - Actual Expenses - Actual Savings
    const totalBalance = totals.income.act - totals.expenses.act - totals.savings.act;

    // Update DOM Texts
    elements.totalBalance.textContent = formatCurrency(totalBalance);
    
    elements.actIncome.textContent = formatCurrency(totals.income.act);
    elements.estIncome.textContent = formatCurrency(totals.income.est);
    
    elements.actExpenses.textContent = formatCurrency(totals.expenses.act);
    elements.estExpenses.textContent = formatCurrency(totals.expenses.est);
    
    elements.actSavings.textContent = formatCurrency(totals.savings.act);
    elements.estSavings.textContent = formatCurrency(totals.savings.est);

    // Update Chart with Actual values
    updateChart(totals.income.act, totals.expenses.act, totals.savings.act);
    updateTrendChart();
    
    // Render list
    renderTransactions();
    updateDashboardExtras();
};

// Render Transaction Data
const renderTransactions = () => {
    if (!elements.list || !document.getElementById('full-transaction-list')) return;

    // 1. Filter
    let filtered = transactions.filter(t => {
        const matchesSearch = t.desc.toLowerCase().includes(tFilter.search.toLowerCase()) || 
                             (t.note && t.note.toLowerCase().includes(tFilter.search.toLowerCase()));
        const matchesType = tFilter.type === 'all' || t.type === tFilter.type;
        const matchesDate = (!tFilter.dateStart || new Date(t.date) >= new Date(tFilter.dateStart)) &&
                           (!tFilter.dateEnd || new Date(t.date) <= new Date(tFilter.dateEnd));
        return matchesSearch && matchesType && matchesDate;
    });

    // 2. Sort
    filtered.sort((a, b) => {
        let valA = a[tFilter.sortBy];
        let valB = b[tFilter.sortBy];
        
        if (tFilter.sortBy === 'date') {
            valA = new Date(a.date);
            valB = new Date(b.date);
        } else if (tFilter.sortBy === 'amount') {
            valA = parseFloat(a.actAmount);
            valB = parseFloat(b.actAmount);
        }

        if (tFilter.sortOrder === 'asc') return valA > valB ? 1 : -1;
        return valA < valB ? 1 : -1;
    });

    // 3. Pagination
    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / tFilter.limit) || 1;
    if (tFilter.page > totalPages) tFilter.page = totalPages;
    
    const startIdx = (tFilter.page - 1) * tFilter.limit;
    const paginated = filtered.slice(startIdx, startIdx + tFilter.limit);

    // Update Pagination UI
    const pgInfo = document.getElementById('pagination-info');
    if (pgInfo) pgInfo.textContent = `Showing ${totalItems > 0 ? startIdx + 1 : 0} to ${Math.min(startIdx + tFilter.limit, totalItems)} of ${totalItems}`;
    
    const pgNum = document.getElementById('page-number');
    if (pgNum) pgNum.textContent = tFilter.page;

    // Render Dashboard List (Brief)
    elements.list.innerHTML = '';
    const briefList = [...transactions].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    briefList.forEach(t => renderRow(t, elements.list, false));

    // Render Full List (Advanced)
    const fullListBody = document.getElementById('full-transaction-list');
    fullListBody.innerHTML = '';
    paginated.forEach(t => renderRow(t, fullListBody, true));

    if (transactions.length === 0) {
        elements.list.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding: 2rem;">No transactions found.</td></tr>`;
        fullListBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted); padding: 3rem;">No transactions found.</td></tr>`;
    }
};

const renderRow = (t, container, isFull) => {
    const tr = document.createElement('tr');
    const iconClass = categoryIcons[t.type] || categoryIcons.other;
    
    if (isFull) {
        tr.innerHTML = `
            <td>${new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</td>
            <td>
                <div style="font-weight:600;">${t.desc}</div>
                <div style="font-size:0.75rem; color:var(--text-muted); max-width:200px; overflow:hidden; text-overflow:ellipsis;">${t.note || ''}</div>
            </td>
            <td><span class="badge ${t.type}"><i class="fa-solid ${iconClass}"></i> ${t.type}</span></td>
            <td style="text-align:right; font-weight:700;">${formatCurrency(t.actAmount)}</td>
            <td style="text-align:center;">
                <button class="action-btn" onclick="editTransaction(${t.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="action-btn danger" onclick="deleteTransaction(${t.id})" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        `;
    } else {
        const variance = parseFloat(t.actAmount || 0) - parseFloat(t.estAmount || 0);
        const vClass = variance > 0 ? (t.type === 'expenses' ? 'negative' : 'positive') : (t.type === 'expenses' ? 'positive' : 'negative');
        tr.innerHTML = `
            <td>${new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</td>
            <td><strong>${t.desc}</strong></td>
            <td><span class="badge ${t.type}">${t.type}</span></td>
            <td>${formatCurrency(t.estAmount || 0)}</td>
            <td><strong>${formatCurrency(t.actAmount)}</strong></td>
            <td><span class="trend ${vClass}">${variance >= 0 ? '+' : ''}${formatCurrency(variance)}</span></td>
            <td><button class="action-btn" onclick="deleteTransaction(${t.id})"><i class="fa-solid fa-trash-can"></i></button></td>
        `;
    }
    container.appendChild(tr);
};

// --- ADVANCED TRANSACTION LISTENERS ---

if (elements.searchTransactions) {
    elements.searchTransactions.oninput = (e) => {
        tFilter.search = e.target.value;
        tFilter.page = 1;
        renderTransactions();
    };
}

if (elements.filterType) {
    elements.filterType.onchange = (e) => {
        tFilter.type = e.target.value;
        tFilter.page = 1;
        renderTransactions();
    };
}

const updateDates = () => {
    tFilter.dateStart = elements.filterDateStart.value;
    tFilter.dateEnd = elements.filterDateEnd.value;
    tFilter.page = 1;
    renderTransactions();
};
if (elements.filterDateStart) elements.filterDateStart.onchange = updateDates;
if (elements.filterDateEnd) elements.filterDateEnd.onchange = updateDates;

if (elements.btnResetFilters) {
    elements.btnResetFilters.onclick = () => {
        tFilter.search = '';
        tFilter.type = 'all';
        tFilter.dateStart = '';
        tFilter.dateEnd = '';
        elements.searchTransactions.value = '';
        elements.filterType.value = 'all';
        elements.filterDateStart.value = '';
        elements.filterDateEnd.value = '';
        renderTransactions();
    };
}

// Sorting
document.querySelectorAll('.sortable').forEach(th => {
    th.onclick = () => {
        const col = th.getAttribute('data-sort');
        if (tFilter.sortBy === col) {
            tFilter.sortOrder = tFilter.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            tFilter.sortBy = col;
            tFilter.sortOrder = 'desc';
        }
        
        // Update Icons
        document.querySelectorAll('.sortable i').forEach(i => i.className = 'fa-solid fa-sort');
        const icon = th.querySelector('i');
        icon.className = `fa-solid fa-sort-${tFilter.sortOrder === 'asc' ? 'up' : 'down'}`;
        
        renderTransactions();
    };
});

// Pagination
if (elements.prevPage) {
    elements.prevPage.onclick = () => {
        if (tFilter.page > 1) {
            tFilter.page--;
            renderTransactions();
        }
    };
}
if (elements.nextPage) {
    elements.nextPage.onclick = () => {
        const totalPages = Math.ceil(transactions.length / tFilter.limit);
        if (tFilter.page < totalPages) {
            tFilter.page++;
            renderTransactions();
        }
    };
}

// Export CSV
if (elements.btnExportCSV) {
    elements.btnExportCSV.onclick = () => {
        if (transactions.length === 0) {
            showNotification('No transactions to export', 'info');
            return;
        }
        let csv = 'Date,Description,Category,Amount,Note\n';
        transactions.forEach(t => {
            csv += `${t.date},"${t.desc.replace(/"/g, '""')}",${t.type},${t.actAmount},"${(t.note || '').replace(/"/g, '""')}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        showNotification('Transactions exported as CSV! 📊');
    };
}

// Clear All
if (elements.btnClearAllTrans) {
    elements.btnClearAllTrans.onclick = () => {
        if (confirm('Are you sure you want to clear ALL transactions?')) {
            transactions = [];
            saveSettings();
            updateDashboard();
            showNotification('All transactions cleared', 'info');
        }
    };
}

// Form Submission with Edit & Duplicate Check
elements.form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const descStr = elements.descInput.value.trim();
    if (!descStr) return;

    const amount = parseFloat(elements.actInput.value) || 0;
    const date = elements.dateInput.value;
    const type = elements.typeInput.value;
    const note = elements.noteInput.value.trim();
    const editId = elements.editIdInput.value;

    // Duplicate Check (for new entries)
    if (!editId) {
        const isDuplicate = transactions.some(t => 
            t.desc === descStr && t.actAmount === amount && t.date === date && t.type === type
        );
        if (isDuplicate) {
            if (!confirm('This looks like a duplicate. Add anyway?')) return;
        }
    }

    if (editId) {
        // Update Existing
        const index = transactions.findIndex(t => t.id == editId);
        if (index !== -1) {
            transactions[index] = {
                ...transactions[index],
                desc: descStr,
                type: type,
                date: date,
                actAmount: amount,
                note: note
            };
            showNotification('Transaction updated!');
        }
        elements.editIdInput.value = '';
        elements.btnSaveTransaction.innerHTML = '<i class="fa-solid fa-plus"></i> Add Transaction';
    } else {
        // Add New
        const newTransaction = {
            id: Date.now(),
            desc: descStr,
            type: type,
            date: date,
            estAmount: amount, // Default est to act for now
            actAmount: amount,
            note: note
        };
        transactions.push(newTransaction);
        showNotification('Transaction added!');
    }

    saveSettings(); 
    elements.form.reset();
    initDate();
    updateDashboard();
});

// Global Edit func
window.editTransaction = (id) => {
    const t = transactions.find(item => item.id === id);
    if (!t) return;

    showView('dashboard');
    elements.descInput.value = t.desc;
    elements.typeInput.value = t.type;
    elements.dateInput.value = t.date;
    elements.actInput.value = t.actAmount;
    elements.noteInput.value = t.note || '';
    elements.editIdInput.value = t.id;
    elements.btnSaveTransaction.innerHTML = '<i class="fa-solid fa-save"></i> Save Changes';
    
    elements.descInput.focus();
};

// Global delete func
window.deleteTransaction = (id) => {
    if (confirm('Delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveSettings();
        updateDashboard();
        showNotification('Transaction deleted.', 'info');
    }
};

// Chart.js Configuration
const updateChart = (income, expenses, savings) => {
    const ctx = document.getElementById('budgetChart').getContext('2d');
    
    // Core Requested Colors
    const COLOR_BLUE = '#3b82f6';
    const COLOR_YELLOW = '#facc15';
    const COLOR_LIGHT_BLUE = '#60a5fa';
    
    // If income is less than expenses + savings, remainder is 0
    const remainingIncome = Math.max(0, income - expenses - savings);
    
    // If absolutely no data, show a grey placeholder
    const totalData = remainingIncome + expenses + savings;
    const chartData = totalData > 0 
        ? [remainingIncome, expenses, savings] 
        : [1];
    const bgColors = totalData > 0 
        ? [COLOR_BLUE, COLOR_YELLOW, COLOR_LIGHT_BLUE] 
        : ['#334155'];
    
    const data = {
        labels: totalData > 0 ? ['Income (Remaining)', 'Expenses', 'Savings'] : ['No Data'],
        datasets: [{
            data: chartData,
            backgroundColor: bgColors,
            borderWidth: 0,
            hoverOffset: 6,
            hoverBorderWidth: 4,
            hoverBorderColor: 'rgba(255, 255, 255, 0.2)'
        }]
    };

    if (budgetChartInstance) {
        budgetChartInstance.data = data;
        budgetChartInstance.update();
    } else {
        // Create Chart
        budgetChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '78%',
                layout: {
                    padding: 20
                },
                plugins: {
                    legend: {
                        display: false // Using custom HTML Legend
                    },
                    tooltip: {
                        enabled: totalData > 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        titleColor: '#f8fafc',
                        bodyColor: '#f8fafc',
                        titleFont: { family: 'Inter', size: 14, weight: 'bold' },
                        bodyFont: { family: 'Inter', size: 13 },
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed !== null) {
                                    label += formatCurrency(context.parsed);
                                }
                                return label;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true,
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }
};

// Trend Chart Configuration
const updateTrendChart = () => {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    const COLOR_LIGHT_BLUE = '#60a5fa';
    const COLOR_YELLOW = '#facc15';
    
    // Group transactions by date
    // Sort transactions by date ascending
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const dateMap = {};
    sorted.forEach(t => {
        if (!dateMap[t.date]) {
            dateMap[t.date] = { income: 0, expenses: 0 };
        }
        if (t.type === 'income') dateMap[t.date].income += parseFloat(t.actAmount || 0);
        if (t.type === 'expenses') dateMap[t.date].expenses += parseFloat(t.actAmount || 0);
    });
    
    const labels = Object.keys(dateMap).sort().map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const incomeData = Object.keys(dateMap).sort().map(d => dateMap[d].income);
    const expensesData = Object.keys(dateMap).sort().map(d => dateMap[d].expenses);
    
    const data = {
        labels: labels.length > 0 ? labels : ['No Data'],
        datasets: [
            {
                label: 'Income',
                data: labels.length > 0 ? incomeData : [0],
                borderColor: COLOR_LIGHT_BLUE,
                backgroundColor: 'rgba(96, 165, 250, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: COLOR_LIGHT_BLUE,
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: COLOR_LIGHT_BLUE,
                pointHoverRadius: 6,
                pointRadius: 4
            },
            {
                label: 'Expenses',
                data: labels.length > 0 ? expensesData : [0],
                borderColor: COLOR_YELLOW,
                backgroundColor: 'rgba(250, 204, 21, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: COLOR_YELLOW,
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: COLOR_YELLOW,
                pointHoverRadius: 6,
                pointRadius: 4
            }
        ]
    };

    if (trendChartInstance) {
        trendChartInstance.data = data;
        trendChartInstance.update();
    } else {
        trendChartInstance = new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                layout: {
                    padding: { top: 10, bottom: 10 }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'Inter', size: 12 }
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'Inter', size: 12 },
                            callback: function(value) {
                                return '₹' + value;
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false // Using custom HTML Legend
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        titleColor: '#f8fafc',
                        bodyColor: '#f8fafc',
                        titleFont: { family: 'Inter', size: 14, weight: 'bold' },
                        bodyFont: { family: 'Inter', size: 13 },
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += formatCurrency(context.parsed.y);
                                }
                                return label;
                            }
                        }
                    }
                },
                animation: {
                    x: { duration: 1000, easing: 'easeOutQuart' },
                    y: { duration: 1000, easing: 'easeOutQuart' }
                }
            }
        });
    }
};

// --- SETTINGS LOGIC ---

// Tab Switching within Settings
elements.settingsNavItems.forEach(item => {
    item.onclick = () => {
        const targetSec = item.getAttribute('data-sec');
        
        // Update nav items
        elements.settingsNavItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Update sections
        elements.settingsSections.forEach(sec => {
            sec.classList.remove('active');
            if (sec.id === targetSec) sec.classList.add('active');
        });
    };
});

// Profile Update
if (elements.profileForm) {
    elements.profileForm.onsubmit = (e) => {
        e.preventDefault();
        userSettings.name = document.getElementById('pref-name').value;
        userSettings.email = document.getElementById('pref-email').value;
        
        // Update greeting in dashboard
        const greeting = document.querySelector('.hero-section h1');
        if (greeting) greeting.textContent = `${userSettings.name}!`;
        
        saveSettings();
        showNotification('Profile updated successfully!');
    };
}

// Profile Photo Upload Preview
if (elements.profileUpload) {
    elements.profileUpload.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                elements.profilePreview.src = event.target.result;
                showNotification('Profile photo uploaded!');
            };
            reader.readAsDataURL(file);
        }
    };
}

// Theme Color Picker
elements.colorDots.forEach(dot => {
    dot.onclick = () => {
        const color = dot.getAttribute('data-color');
        userSettings.themeColor = color;
        
        elements.colorDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        
        // Apply theme color
        document.documentElement.style.setProperty('--accent-blue', color);
        document.documentElement.style.setProperty('--accent-light-blue', color);
        
        saveSettings();
        showNotification('Theme color updated!');
    };
});

// Notification Switches
['pref-notif-email', 'pref-notif-alert'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.onchange = () => {
            const type = id.includes('email') ? 'email' : 'alerts';
            userSettings.notifications[type] = el.checked;
            saveSettings();
            showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} notifications ${el.checked ? 'enabled' : 'disabled'}`);
        };
    }
});

// Persistence
const saveSettings = () => {
    localStorage.setItem('budget_settings', JSON.stringify(userSettings));
    localStorage.setItem('budget_transactions', JSON.stringify(transactions));
    localStorage.setItem('budget_goals', JSON.stringify(goals));
};

const loadData = () => {
    const savedSettings = localStorage.getItem('budget_settings');
    const savedTransactions = localStorage.getItem('budget_transactions');
    const savedGoals = localStorage.getItem('budget_goals');

    if (savedSettings) {
        userSettings = JSON.parse(savedSettings);
        
        // Apply persisted settings
        document.getElementById('pref-name').value = userSettings.name;
        document.getElementById('pref-email').value = userSettings.email;
        document.getElementById('pref-lang').value = userSettings.language;
        document.getElementById('pref-limit').value = userSettings.budgetLimit;
        
        const welcome = document.querySelector('.hero-section h1');
        if (welcome) welcome.textContent = `${userSettings.name}!`;

        // Apply theme
        if (userSettings.isLightMode) {
            isLightMode = true;
            document.body.classList.add('light-theme');
            updateThemeButtonUI();
        }

        // Apply color
        document.documentElement.style.setProperty('--accent-blue', userSettings.themeColor);
        document.documentElement.style.setProperty('--accent-light-blue', userSettings.themeColor);
        
        // Update color picker UI
        elements.colorDots.forEach(dot => {
            if (dot.getAttribute('data-color') === userSettings.themeColor) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    if (savedTransactions) transactions = JSON.parse(savedTransactions);
    if (savedGoals) goals = JSON.parse(savedGoals);
    
    updateDashboard(); // Refresh UI with loaded data
};

// Data Management: Clear All
const btnClearAll = document.getElementById('btn-clear-all');
if (btnClearAll) {
    btnClearAll.onclick = () => {
        if (confirm('Are you absolutely sure? This will wipe ALL transactions and goals.')) {
            transactions = [];
            goals = [];
            localStorage.clear();
            updateDashboard();
            renderGoals();
            showNotification('All data cleared.', 'info');
        }
    };
}

// Budget & Category Logic
const btnSaveBudget = document.getElementById('save-budget-prefs');
if (btnSaveBudget) {
    btnSaveBudget.onclick = () => {
        userSettings.budgetLimit = parseFloat(document.getElementById('pref-limit').value);
        saveSettings();
        updateDashboard();
        showNotification('Budget preferences saved!');
    };
}

const btnAddCat = document.getElementById('btn-add-cat');
const newCatInput = document.getElementById('new-cat-input');
const catList = document.getElementById('category-list');

if (btnAddCat && newCatInput) {
    btnAddCat.onclick = () => {
        const catName = newCatInput.value.trim();
        if (catName) {
            const tag = document.createElement('span');
            tag.className = 'cat-tag';
            tag.innerHTML = `${catName} <i class="fa-solid fa-xmark" style="cursor:pointer;" onclick="this.parentElement.remove()"></i>`;
            catList.insertBefore(tag, catList.querySelector('.add-cat'));
            newCatInput.value = '';
            showNotification(`Category "${catName}" added`);
        }
    };
}

// Language Switcher
const prefLang = document.getElementById('pref-lang');
if (prefLang) {
    prefLang.onchange = () => {
        userSettings.language = prefLang.value;
        saveSettings();
        showNotification(userSettings.language === 'en' ? 'Language set to English' : 'भाषा हिन्दी में सेट की गई');
        // In a real app, we'd trigger a translation function here
    };
}

// Export All Data
const btnExportAll = document.getElementById('btn-export-all');
if (btnExportAll) {
    btnExportAll.onclick = () => {
        const fullData = {
            settings: userSettings,
            transactions: transactions,
            goals: goals
        };
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullData, null, 2));
        const dl = document.createElement('a');
        dl.setAttribute("href", dataStr);
        dl.setAttribute("download", "probudget_backup_full.json");
        dl.click();
        showNotification('Full backup exported! 📥');
    };
}

// Account Logic
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.onclick = () => {
        if (confirm('Are you sure you want to logout?')) {
            showNotification('Successfully logged out.', 'info');
            // Redirect to login or refresh
            setTimeout(() => location.reload(), 1000);
        }
    };
}

const btnDeleteAccount = document.getElementById('btn-delete-account');
if (btnDeleteAccount) {
    btnDeleteAccount.onclick = () => {
        const pin = prompt('Type "DELETE" to confirm account deletion:');
        if (pin === 'DELETE') {
            localStorage.clear();
            showNotification('Account and all data deleted.', 'info');
            setTimeout(() => location.reload(), 2000);
        }
    };
}

// --- AUTHENTICATION LOGIC ---

// Advanced Login Animations: Mouse Follow & Card Tilt
if (elements.loginPage) {
    const blobs = document.querySelectorAll('.blob');
    const card = document.querySelector('.auth-card');
    
    elements.loginPage.onmousemove = (e) => {
        if (elements.loginPage.style.display === 'none') return;
        
        const { clientX, clientY } = e;
        const x = (clientX / window.innerWidth - 0.5) * 40;
        const y = (clientY / window.innerHeight - 0.5) * 40;
        
        // Move blobs subtly
        blobs.forEach((blob, index) => {
            const factor = (index + 1) * 1.5;
            blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
        });

        // Suble tilt for card
        if (card) {
            const centerX = card.offsetLeft + card.offsetWidth / 2;
            const centerY = card.offsetTop + card.offsetHeight / 2;
            const rotateX = (clientY - centerY) / 50;
            const rotateY = (centerX - clientX) / 50;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }
    };

    elements.loginPage.onmouseleave = () => {
        if (card) card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        blobs.forEach(blob => blob.style.transform = `translate(0, 0)`);
    };
}

const checkAuth = () => {
    // Force login page to come first always as requested
    showLoginPage();
    /* 
    // Previous logic for persistence:
    const isLoggedIn = localStorage.getItem('budget_is_logged_in') === 'true';
    if (isLoggedIn) {
        showMainApp();
    } else {
        showLoginPage();
    }
    */
};

const showMainApp = () => {
    elements.loginPage.style.display = 'none';
    elements.mainApp.style.display = 'block';
    localStorage.setItem('budget_is_logged_in', 'true');
    // Ensure charts render correctly
    setTimeout(() => {
        if (budgetChartInstance) budgetChartInstance.resize();
        if (trendChartInstance) trendChartInstance.resize();
    }, 100);
};

const showLoginPage = () => {
    elements.loginPage.style.display = 'flex';
    elements.mainApp.style.display = 'none';
    localStorage.setItem('budget_is_logged_in', 'false');
};

if (elements.loginForm) {
    elements.loginForm.onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        
        // Simple mock login validation
        if (email && pass.length >= 4) {
            // Link login email with settings
            userSettings.email = email;
            if (document.getElementById('pref-email')) {
                document.getElementById('pref-email').value = email;
            }
            
            // Also update greeting if it exists
            const welcome = document.querySelector('.hero-section h1');
            if (welcome) welcome.textContent = `${email.split('@')[0]}!`;
            
            saveSettings();
            showNotification(`Welcome back, ${email.split('@')[0]}!`);
            showMainApp();
        } else {
            showNotification('Please enter a valid email and password.', 'error');
        }
    };
}

// Social Login Mock Handlers
const handleSocialLogin = (provider) => {
    if (provider === 'Google') {
        if (elements.googleAuthModal) elements.googleAuthModal.classList.add('active');
        return;
    }

    // Mock Account Selection Prompt for Others
    const mockEmail = prompt(`Select your ${provider} account (Enter Email):`, 
        provider === 'Apple' ? 'apple.id@icloud.com' : 'user@example.com');
    
    if (!mockEmail) return; // User cancelled
    finalizeSocialLogin(provider, mockEmail);
};

window.selectGoogleAccount = (name, email, avatar) => {
    if (elements.googleAuthModal) elements.googleAuthModal.classList.remove('active');
    
    // Update profile preview if it's the first time
    if (elements.profilePreview) elements.profilePreview.src = avatar;
    
    finalizeSocialLogin('Google', email, name);
};

window.useAnotherAccount = () => {
    if (elements.googleAuthModal) elements.googleAuthModal.classList.remove('active');
    const email = prompt('Sign in with a different Google Account:');
    if (email) finalizeSocialLogin('Google', email);
};

const finalizeSocialLogin = (provider, email, name = null) => {
    showNotification(`Authenticating with ${provider}...`);
    
    setTimeout(() => {
        userSettings.email = email;
        if (name) userSettings.name = name;
        
        if (document.getElementById('pref-email')) {
            document.getElementById('pref-email').value = email;
        }
        if (name && document.getElementById('pref-name')) {
            document.getElementById('pref-name').value = name;
        }

        const welcome = document.querySelector('.hero-section h1');
        const displayName = name || email.split('@')[0];
        if (welcome) welcome.textContent = `${displayName}!`;

        saveSettings();
        showNotification(`Successfully authenticated via ${provider}!`);
        showMainApp();
    }, 1000);
};

if (elements.btnLoginGoogle) {
    elements.btnLoginGoogle.onclick = () => handleSocialLogin('Google');
}
// Add more event listeners for Signup toggles
const btnShowSignup = document.getElementById('show-signup');
const btnShowLogin = document.getElementById('show-login');
const btnBackToLogin = document.getElementById('back-to-login');
const authLogin = document.getElementById('login-form-container') || elements.loginForm?.parentElement;
const authSignup = document.getElementById('auth-signup');

if (btnShowSignup) {
    btnShowSignup.onclick = (e) => {
        e.preventDefault();
        if (authLogin) authLogin.style.display = 'none';
        if (authSignup) {
            authSignup.style.display = 'block';
            authSignup.classList.add('scale-in');
        }
    };
}

if (btnShowLogin || btnBackToLogin) {
    [btnShowLogin, btnBackToLogin].forEach(btn => {
        if (btn) {
            btn.onclick = (e) => {
                e.preventDefault();
                if (authSignup) authSignup.style.display = 'none';
                if (authLogin) {
                    authLogin.style.display = 'block';
                    authLogin.classList.add('fade-in-up');
                }
            };
        }
    });
}

// Handle real signup form
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.onsubmit = (e) => {
        e.preventDefault();
        const name = signupForm.querySelector('input[type="text"]').value;
        const email = signupForm.querySelector('input[type="email"]').value;
        
        showNotification('Creating your account...', 'info');
        
        setTimeout(() => {
            userSettings.name = name;
            userSettings.email = email;
            saveSettings();
            showMainApp();
            showNotification(`Welcome to ProBudget, ${name}!`);
        }, 1500);
    };
}

if (elements.btnLogout) {
    elements.btnLogout.onclick = () => {
        if (confirm('Are you sure you want to logout?')) {
            showNotification('Successfully logged out.', 'info');
            showLoginPage();
        }
    };
}

// Initial Render
initDate();
loadData(); // Load first
checkAuth(); // Then check auth
updateDashboard();
renderGoals();
updateDashboardExtras(); // Initialize with data

// Cursor Glow Effect for Premium Buttons
document.addEventListener('mousemove', (e) => {
    const buttons = document.querySelectorAll('.glow-button');
    buttons.forEach(btn => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        btn.style.setProperty('--x', `${x}px`);
        btn.style.setProperty('--y', `${y}px`);
    });
});
