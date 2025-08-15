import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useStatementDetails, Transaction } from '../hooks/useStatementDetails';
import { useSaveTransactions } from '../hooks/useSaveTransactions';

export default function TransactionCategories() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { statementId } = useParams<{ statementId: string }>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  
  // Fetch transactions for selected statement
  const { data: transactionData, isLoading: isLoadingDetails, error: detailsError } = useStatementDetails(statementId || null);
  
  // Hook for saving transactions
  const saveTransactionsMutation = useSaveTransactions();

  // Update local transactions when transaction data loads
  React.useEffect(() => {
    if (transactionData) {
      setTransactions(transactionData);
    }
  }, [transactionData]);

  // Category color mapping
  const categoryColors = useMemo(() => {
    const colors = [
      { bg: 'bg-blue-50', header: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
      { bg: 'bg-green-50', header: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
      { bg: 'bg-purple-50', header: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
      { bg: 'bg-orange-50', header: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
      { bg: 'bg-pink-50', header: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-300' },
      { bg: 'bg-indigo-50', header: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-300' },
      { bg: 'bg-teal-50', header: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-300' },
      { bg: 'bg-red-50', header: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
    ];
    
    const colorMap: { [key: string]: typeof colors[0] } = {};
    
    // Get all categories from transactions and custom categories
    const transactionCategories = transactions.map(t => t.category || 'Uncategorized');
    const allCategories = Array.from(new Set([...transactionCategories, ...customCategories]));
    
    allCategories.forEach((category, index) => {
      colorMap[category] = colors[index % colors.length];
    });
    
    return colorMap;
  }, [transactions, customCategories]);

  // Group transactions by category
  const categorizedTransactions = useMemo(() => {
    const groups: { [key: string]: Transaction[] } = {};
    
    // Add transactions to their categories
    transactions.forEach(transaction => {
      const category = transaction.category || 'Uncategorized';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(transaction);
    });
    
    // Add empty custom categories that don't have transactions yet
    customCategories.forEach(category => {
      if (!groups[category]) {
        groups[category] = [];
      }
    });
    
    return groups;
  }, [transactions, customCategories]);

  const moveTransaction = (transactionId: string, newCategory: string) => {
    console.log('Moving transaction:', transactionId, 'to category:', newCategory);
    setTransactions(prev => {
      const updated = prev.map(t => 
        t.id.toString() === transactionId.toString()
          ? { ...t, category: newCategory }
          : t
      );
      console.log('Updated transactions:', updated);
      return updated;
    });
  };

  const createNewCategory = () => {
    if (newCategoryName.trim()) {
      const categoryName = newCategoryName.trim();
      console.log('Creating new category:', categoryName);
      
      // Add to custom categories if it doesn't already exist
      if (!customCategories.includes(categoryName)) {
        setCustomCategories(prev => [...prev, categoryName]);
      }
      
      setNewCategoryName('');
      setShowNewCategoryModal(false);
    }
  };

  const handleSaveCategories = () => {
    if (!statementId) return;
    
    saveTransactionsMutation.mutate(
      {
        statementId,
        transactions
      },
      {
        onSuccess: () => {
          // Navigate back to reports page after successful save
          navigate('/reports');
        },
        onError: (error) => {
          // Handle error - you might want to show a toast notification here
          console.error('Failed to save categories:', error);
        }
      }
    );
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col h-screen sticky top-0">
        {/* Logo/Title */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900">Expense Assistant</h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto min-h-0">
          <ul className="space-y-2">
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/dashboard')}
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v1H8V5z" />
                </svg>
                Dashboard
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/upload')}
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Upload Statement
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/reports')}
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Reports
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>
            </li>
          </ul>
        </nav>

        {/* User Info & Logout at Bottom */}
        <div className="p-4 border-t border-gray-200 flex-shrink-0">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>
          <button
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            onClick={logout}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Log out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate('/reports')}
                className="text-indigo-600 hover:text-indigo-800 flex items-center mb-4"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Reports
              </button>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Transaction Categories</h2>
              <p className="text-gray-600">
                {transactions.length} transactions • Drag and drop to categorize
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowNewCategoryModal(true)}
                className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md border border-indigo-200"
              >
                + Add Category
              </button>
              <button
                onClick={() => navigate('/reports')}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCategories}
                disabled={saveTransactionsMutation.isPending}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md flex items-center"
              >
                {saveTransactionsMutation.isPending ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  'Save Categories'
                )}
              </button>
            </div>
          </div>

          {/* Transaction Categories */}
          {isLoadingDetails ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <span className="ml-3 text-gray-600">Loading transactions...</span>
            </div>
          ) : detailsError ? (
            <div className="text-center py-12">
              <div className="text-red-600 mb-2">Error loading transactions</div>
              <button
                onClick={() => navigate('/reports')}
                className="text-indigo-600 hover:text-indigo-800"
              >
                Go Back
              </button>
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-2">No transactions found</div>
              <button
                onClick={() => navigate('/reports')}
                className="text-indigo-600 hover:text-indigo-800"
              >
                Go Back
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Object.entries(categorizedTransactions).map(([category, categoryTransactions]) => {
                const colors = categoryColors[category];
                return (
                  <div 
                    key={category} 
                    className={`${colors.bg} rounded-lg flex flex-col h-96 transition-colors border-2 border-transparent`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.dataTransfer.dropEffect = 'move';
                    }}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.classList.add('ring-2', 'ring-blue-400', 'ring-opacity-50');
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      // Only remove highlighting if we're leaving the entire category container
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        e.currentTarget.classList.remove('ring-2', 'ring-blue-400', 'ring-opacity-50');
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.classList.remove('ring-2', 'ring-blue-400', 'ring-opacity-50');
                      const transactionId = e.dataTransfer.getData('text/plain');
                      console.log('Dropping transaction:', transactionId, 'into category:', category);
                      if (transactionId) {
                        moveTransaction(transactionId, category);
                      }
                    }}
                  >
                    <div className={`p-4 border-b ${colors.border} ${colors.header} rounded-t-lg flex-shrink-0`}>
                      <h3 className={`font-medium ${colors.text} flex items-center justify-between`}>
                        {category}
                        <span className="text-sm text-gray-500">
                          {categoryTransactions.length} items
                        </span>
                      </h3>
                      <p className={`text-sm ${colors.text} mt-1 opacity-80`}>
                        Total: ₹{categoryTransactions.reduce((sum, t) => {
                          const amount = parseFloat(t.amount);
                          const isDebit = !t.transaction_type || t.transaction_type === 'debit' || t.transaction_type === '';
                          return isDebit ? sum + amount : sum - amount;
                        }, 0).toFixed(2)}
                      </p>
                    </div>
                    <div className="p-4 space-y-3 flex-1 overflow-y-auto">
                      {categoryTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="bg-white p-3 rounded border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-move"
                          draggable
                          onDragStart={(e) => {
                            console.log('Starting drag for transaction:', transaction.id, 'from category:', category);
                            e.dataTransfer.setData('text/plain', transaction.id.toString());
                            e.dataTransfer.setData('application/json', JSON.stringify(transaction));
                            e.dataTransfer.effectAllowed = 'move';
                            e.currentTarget.classList.add('opacity-50');
                          }}
                          onDragEnd={(e) => {
                            console.log('Ending drag for transaction:', transaction.id);
                            e.currentTarget.classList.remove('opacity-50');
                          }}
                        >
                          <div className="mb-2">
                            <div className="flex justify-between items-start mb-1">
                              <p className="text-sm font-medium text-gray-900 break-words flex-1 mr-2">
                                {transaction.merchant}
                              </p>
                              <span className={`text-sm font-medium flex-shrink-0 ${
                                (!transaction.transaction_type || transaction.transaction_type === 'debit' || transaction.transaction_type === '') 
                                  ? 'text-red-600' : 'text-green-600'
                              }`}>
                                ₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 break-words">
                              {transaction.description}
                            </p>
                          </div>
                          <p className="text-xs text-gray-500">{transaction.date}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* New Category Modal */}
      {showNewCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Category</h3>
            <div className="mb-4">
              <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700 mb-2">
                Category Name
              </label>
              <input
                type="text"
                id="categoryName"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    createNewCategory();
                  } else if (e.key === 'Escape') {
                    setShowNewCategoryModal(false);
                    setNewCategoryName('');
                  }
                }}
                placeholder="Enter category name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                autoFocus
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowNewCategoryModal(false);
                  setNewCategoryName('');
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={createNewCategory}
                disabled={!newCategoryName.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md"
              >
                Create Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}