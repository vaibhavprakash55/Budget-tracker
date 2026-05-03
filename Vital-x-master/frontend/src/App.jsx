import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppState } from './hooks/useAppState';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Transactions from './components/Transactions';
import Goals from './components/Goals';
import Settings from './components/Settings';
import Budgets from './components/Budgets';
import Recurring from './components/Recurring';
import Auth from './components/Auth';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const { 
    transactions, goals, settings, totals, balance, recurring,
    addTransaction, deleteTransaction, updateSettings, addGoal,
    fetchHealth, exportCSV, fetchTransactions, fetchAIAdvisor, suggestCategory,
    addRecurring, deleteRecurring, exportPDF, seedData, fetchAnalytics, fetchAlerts
  } = useAppState(user?.email);

  const [currentView, setCurrentView] = useState('dashboard');

  // Cursor Glow Logic
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.documentElement.style.setProperty('--x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  const renderView = () => {
    switch(currentView) {
      case 'dashboard': return <Dashboard totals={totals} balance={balance} transactions={transactions} goals={goals} onAddTransaction={addTransaction} fetchHealth={fetchHealth} fetchAIAdvisor={fetchAIAdvisor} suggestCategory={suggestCategory} fetchAlerts={fetchAlerts} />;
      case 'analytics': return <Analytics transactions={transactions} fetchAnalytics={fetchAnalytics} settings={settings} />;
      case 'transactions': return <Transactions transactions={transactions} onDelete={deleteTransaction} />;
      case 'budgets': return <Budgets settings={settings} onUpdate={updateSettings} fetchHealth={fetchHealth} />;
      case 'recurring': return <Recurring recurring={recurring} onAdd={addRecurring} onDelete={deleteRecurring} settings={settings} />;
      case 'goals': return <Goals goals={goals} onAddGoal={addGoal} />;
      case 'settings': return <Settings settings={settings} onUpdate={updateSettings} seedData={seedData} />;
      default: return <Dashboard totals={totals} balance={balance} transactions={transactions} goals={goals} onAddTransaction={addTransaction} fetchHealth={fetchHealth} fetchAIAdvisor={fetchAIAdvisor} suggestCategory={suggestCategory} fetchAlerts={fetchAlerts} />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        currentView={currentView} 
        onSwitch={setCurrentView} 
        user={settings}
        onLogout={() => setUser(null)}
        onExport={exportCSV}
        onExportPDF={exportPDF}
      />
      
      <main className="main-content" style={{ position: 'relative', minWidth: 0 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ width: '100%' }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
