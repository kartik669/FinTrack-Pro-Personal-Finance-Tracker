document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. STATE MANAGEMENT (LocalStorage) ---
    // Fetch user details from localStorage
    let userProfile = JSON.parse(localStorage.getItem('user')) || { username: 'Guest', currency: '$' };
    
    // User-specific database key
    let storageKey = `transactions_${userProfile.username}`;
    let transactions = JSON.parse(localStorage.getItem(storageKey)) || [];
    let myChart = null;

    // --- 2. DOM ELEMENTS ---
    const tableBody = document.getElementById('transactionTableBody');
    const balanceEl = document.getElementById('displayBalance');
    const incomeEl = document.getElementById('displayIncome');
    const expenseEl = document.getElementById('displayExpense');
    const countEl = document.getElementById('displayCount');
    const typeFilter = document.getElementById('typeFilter');
    const searchInput = document.getElementById('searchInput');
    
    // Settings Elements
    const topbarName = document.getElementById('topbarName');
    const settingsForm = document.getElementById('settingsForm');
    const settingNameInput = document.getElementById('settingName');
    const settingCurrencyInput = document.getElementById('settingCurrency');

    // Modal Elements
    const modal = document.getElementById('transactionModal');
    const addBtn = document.getElementById('openAddModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('transactionForm');
    const modalTitle = document.getElementById('modalTitle');

    // Logout Action
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            logoutUser();
        });
    }

    // --- 3. INITIALIZATION ---
    function initProfile() {
        topbarName.innerText = userProfile.username;
        settingNameInput.value = userProfile.username;
        settingCurrencyInput.value = userProfile.currency || '$';
    }
    initProfile();

    // Use Date.now() for unique integer transaction IDs
    const generateID = () => Date.now();

    // --- 4. CRUD OPERATIONS ---
    function updateUI(dataToRender = transactions) {
        tableBody.innerHTML = ''; 
        
        let totalIncome = 0;
        let totalExpense = 0;
        const cur = userProfile.currency || '$';

        dataToRender.forEach(tx => {
            if (tx.type === 'income') {
                totalIncome += tx.amount;
            } else {
                totalExpense += tx.amount;
            }

            const sign = tx.type === 'income' ? '+' : '-';
            const colorClass = tx.type === 'income' ? 'text-green' : 'text-red';
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>${tx.date}</td>
                <td><strong>${tx.description}</strong></td>
                <td><span class="tag">${tx.category}</span></td>
                <td class="${colorClass}">${sign}${cur}${tx.amount.toFixed(2)}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="editTransaction(${tx.id})" title="Edit Transaction">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="action-btn btn-delete" onclick="deleteTransaction(${tx.id})" title="Delete Transaction">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        // Update Summary Card Balances
        const balance = totalIncome - totalExpense;
        balanceEl.innerText = `${balance < 0 ? '-' : ''}${cur}${Math.abs(balance).toFixed(2)}`;
        incomeEl.innerText = `${cur}${totalIncome.toFixed(2)}`;
        expenseEl.innerText = `${cur}${totalExpense.toFixed(2)}`;
        countEl.innerText = dataToRender.length;

        // Persist data under User-Specific Storage Key
        localStorage.setItem(storageKey, JSON.stringify(transactions));
        updateChart(totalIncome, totalExpense);
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('txId').value;
        const type = document.getElementById('txType').value;
        const description = document.getElementById('txDescription').value.trim();
        const amount = parseFloat(document.getElementById('txAmount').value);
        const date = document.getElementById('txDate').value;
        const category = document.getElementById('txCategory').value;

        if (!type || !description || isNaN(amount) || amount <= 0 || !date || !category) {
            alert('Please fill out all fields with valid inputs.');
            return;
        }

        const newTx = {
            id: id ? parseInt(id) : generateID(),
            type, description, amount, date, category
        };

        if (id) {
            transactions = transactions.map(tx => tx.id === newTx.id ? newTx : tx);
        } else {
            transactions.push(newTx);
        }
        
        // Sort transactions chronologically descending
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        closeModal();
        updateUI();
    });

    window.deleteTransaction = (id) => {
        if(confirm('Are you sure you want to delete this transaction?')) {
            transactions = transactions.filter(tx => tx.id !== id);
            // Apply current filters to updated array
            applyFilters();
        }
    };

    window.editTransaction = (id) => {
        const tx = transactions.find(t => t.id === id);
        if(!tx) return;

        document.getElementById('txId').value = tx.id;
        document.getElementById('txType').value = tx.type;
        document.getElementById('txDescription').value = tx.description;
        document.getElementById('txAmount').value = tx.amount;
        document.getElementById('txDate').value = tx.date;
        document.getElementById('txCategory').value = tx.category;

        modalTitle.innerText = "Edit Transaction";
        modal.classList.add('active');
    };

    // --- 5. SETTINGS PROFILE EDIT ---
    settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newName = settingNameInput.value.trim();
        const newCurrency = settingCurrencyInput.value;

        if (!newName) {
            alert('Name cannot be empty.');
            return;
        }
        
        // Migrate localStorage keys if user profile username gets renamed
        if (newName !== userProfile.username) {
            // Check if registeredUsers array exists to update settings password details
            let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
            const userIndex = registeredUsers.findIndex(u => u.username === userProfile.username);
            
            if (userIndex !== -1) {
                // Check if new name exists already in other accounts
                const nameTaken = registeredUsers.some((u, idx) => u.username === newName && idx !== userIndex);
                if (nameTaken) {
                    alert('This username is already taken. Please choose another.');
                    return;
                }
                registeredUsers[userIndex].username = newName;
                registeredUsers[userIndex].currency = newCurrency;
                localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
            }

            const newStorageKey = `transactions_${newName}`;
            localStorage.setItem(newStorageKey, JSON.stringify(transactions));
            localStorage.removeItem(storageKey); // Clear old records key
            storageKey = newStorageKey; // Update active key
        } else {
            // Update currency preference in registered users list
            let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
            const userIndex = registeredUsers.findIndex(u => u.username === userProfile.username);
            if (userIndex !== -1) {
                registeredUsers[userIndex].currency = newCurrency;
                localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
            }
        }

        userProfile = {
            username: newName,
            currency: newCurrency
        };
        
        localStorage.setItem('user', JSON.stringify(userProfile)); 
        
        initProfile();
        updateUI();
        alert('Settings saved successfully!');
    });

    // --- 6. UI INTERACTIVITY ---
    const openModal = () => {
        form.reset();
        document.getElementById('txId').value = ''; 
        // Pre-fill today's date
        document.getElementById('txDate').valueAsDate = new Date();
        modalTitle.innerText = "Add Transaction";
        modal.classList.add('active');
    };
    const closeModal = () => modal.classList.remove('active');

    addBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if(e.target === modal) closeModal(); });

    document.getElementById('resetDataBtn').addEventListener('click', () => {
        if(confirm('WARNING: This will permanently delete all your transaction data!')) {
            transactions = [];
            updateUI();
        }
    });

    // --- 7. CHART.JS ---
    function updateChart(income, expense) {
        const canvas = document.getElementById('cashFlowChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (myChart) { myChart.destroy(); }
        
        // Determine primary colors based on active theme
        const isDark = document.body.classList.contains('dark-theme');
        const gridColor = isDark ? '#1f2937' : '#f1f5f9';
        const labelColor = isDark ? '#9ca3af' : '#64748b';

        myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Cash Flow'],
                datasets: [
                    { 
                        label: 'Income', 
                        data: [income], 
                        backgroundColor: isDark ? '#4ade80' : '#15803d',
                        borderRadius: 6,
                        barThickness: 50
                    },
                    { 
                        label: 'Expenses', 
                        data: [expense], 
                        backgroundColor: isDark ? '#f87171' : '#b91c1c', 
                        borderRadius: 6,
                        barThickness: 50
                    }
                ]
            },
            options: {
                responsive: true, 
                maintainAspectRatio: false,
                scales: { 
                    y: { 
                        beginAtZero: true,
                        grid: { color: gridColor },
                        ticks: { color: labelColor }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: labelColor }
                    }
                },
                plugins: { 
                    legend: { 
                        position: 'top',
                        labels: { color: labelColor, font: { family: 'Inter', weight: 500 } }
                    } 
                }
            }
        });
    }

    // --- 8. THEME & NAVIGATION ---
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
        darkModeToggle.checked = true;
    }
    
    darkModeToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light');
        }
        // Redraw chart to update grids and labels colors
        let totalIncome = 0;
        let totalExpense = 0;
        transactions.forEach(tx => {
            if (tx.type === 'income') totalIncome += tx.amount;
            else totalExpense += tx.amount;
        });
        updateChart(totalIncome, totalExpense);
    });

    const navItems = document.querySelectorAll('.nav-menu .nav-item[data-target]');
    const views = document.querySelectorAll('.view-section');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-menu .nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            views.forEach(view => view.classList.remove('active'));
            document.getElementById(item.getAttribute('data-target')).classList.add('active');
        });
    });

    // --- 9. FILTERS ---
    function applyFilters() {
        const term = searchInput.value.toLowerCase();
        const filterType = typeFilter.value; // 'all', 'income', or 'expense'

        const filtered = transactions.filter(tx => {
            const matchesSearch = tx.description.toLowerCase().includes(term) || 
                                  tx.category.toLowerCase().includes(term);
            const matchesType = (filterType === 'all') || (tx.type === filterType);
            return matchesSearch && matchesType;
        });
        
        updateUI(filtered);
    }
    
    searchInput.addEventListener('input', applyFilters);
    typeFilter.addEventListener('change', applyFilters);

    // Initial Render
    updateUI();
});
