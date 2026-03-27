// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dashboard
    initializeDashboard();
    loadExpenses();
    updateStats();
    drawCharts();
    setupNavigation();
    setupThemeToggle();
    
    // Check for theme preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
});

// Initialize Dashboard
function initializeDashboard() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    console.log('Dashboard initialized');
}

// Setup Theme Toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

// Set Theme
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const themeIcon = document.getElementById('themeIcon');
    
    if (theme === 'dark') {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }
}

// Generate Fake Data
function generateFakeData() {
    const categories = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
    const notes = {
        'Food': ['Grocery shopping', 'Restaurant dinner', 'Coffee with friends', 'Lunch at work', 'Takeout dinner'],
        'Travel': ['Gas refill', 'Uber ride', 'Flight tickets', 'Hotel booking', 'Taxi to airport'],
        'Bills': ['Electricity bill', 'Internet bill', 'Phone bill', 'Water bill', 'Insurance payment'],
        'Shopping': ['New clothes', 'Electronics', 'Home supplies', 'Books', 'Gift for friend'],
        'Other': ['Miscellaneous expense', 'Emergency expense', 'Charity donation', 'Subscription renewal', 'Bank fee']
    };
    
    const expenses = [];
    const industrialEntries = [];
    
    // Generate 30 days of expense data
    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        // Generate 1-3 expenses per day
        const numExpenses = Math.floor(Math.random() * 3) + 1;
        
        for (let j = 0; j < numExpenses; j++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const categoryNotes = notes[category];
            const note = categoryNotes[Math.floor(Math.random() * categoryNotes.length)];
            
            const amount = Math.floor(Math.random() * 100) + 10;
            
            expenses.push({
                date: dateStr,
                amount: amount.toFixed(2),
                category: category,
                notes: note,
                receipt: Math.random() > 0.7 ? `receipt_${i}_${j}.jpg` : null
            });
        }
    }
    
    // Generate 10 industrial entries
    const departments = ['Production', 'Maintenance', 'Quality Control', 'Logistics', 'Administration'];
    const suppliers = ['ABC Supplies', 'XYZ Materials', 'Global Components', 'Local Services', 'Tech Solutions'];
    
    for (let i = 0; i < 10; i++) {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        const dateStr = date.toISOString().split('T')[0];
        
        const department = departments[Math.floor(Math.random() * departments.length)];
        const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
        
        const materials = [];
        const numMaterials = Math.floor(Math.random() * 3) + 1;
        
        for (let j = 0; j < numMaterials; j++) {
            materials.push({
                name: `Material ${j + 1}`,
                quantity: Math.floor(Math.random() * 10) + 1,
                unitPrice: (Math.random() * 50 + 10).toFixed(2)
            });
        }
        
        const subtotal = materials.reduce((sum, material) => {
            return sum + (material.quantity * parseFloat(material.unitPrice));
        }, 0);
        
        industrialEntries.push({
            date: dateStr,
            department: department,
            supplierName: supplier,
            supplierPhone: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            billNo: `BILL-${Math.floor(Math.random() * 10000) + 1000}`,
            materials: materials,
            subtotal: subtotal,
            tax: subtotal * 0.1,
            total: subtotal * 1.1
        });
    }
    
    // Save to localStorage
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('industrialEntries', JSON.stringify(industrialEntries));
    
    showToast('Sample data generated successfully!', 'success');
    
    // Reload the dashboard
    loadExpenses();
    updateStats();
    drawCharts();
}

// Clear All Data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
        localStorage.clear();
        showToast('All data cleared successfully', 'success');
        
        // Reload the dashboard
        loadExpenses();
        updateStats();
        drawCharts();
    }
}

// Load Expenses from localStorage
function loadExpenses(filterCategory = '') {
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    const tbody = document.getElementById('expensesTableBody');
    tbody.innerHTML = '';

    // Filter by category if specified
    const filteredExpenses = filterCategory 
        ? expenses.filter(expense => expense.category === filterCategory)
        : expenses;

    // Sort expenses by date (newest first)
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Display only last 10 expenses
    const recentExpenses = filteredExpenses.slice(0, 10);

    recentExpenses.forEach((expense, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${formatDate(expense.date)}</td>
            <td><span class="category-badge ${expense.category.toLowerCase()}">${expense.category}</span></td>
            <td class="amount">$${parseFloat(expense.amount).toFixed(2)}</td>
            <td>${expense.notes || '-'}</td>
            <td>${expense.receipt ? '<i class="fas fa-image text-success"></i>' : '-'}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteExpense(${expenses.indexOf(expense)})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
    });
}

// Filter Expenses
function filterExpenses() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    loadExpenses(categoryFilter);
}

// Update Dashboard Statistics
function updateStats() {
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    // Filter current month expenses
    const monthlyExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });

    // Calculate monthly total
    const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    document.getElementById('monthlyExpense').textContent = `$${monthlyTotal.toFixed(2)}`;

    // Total transactions
    document.getElementById('totalExpenses').textContent = expenses.length;

    // Average expense
    const avgExpense = expenses.length > 0 ? monthlyTotal / monthlyExpenses.length : 0;
    document.getElementById('avgExpense').textContent = `$${avgExpense.toFixed(2)}`;

    // Top category
    const categoryTotals = {};
    monthlyExpenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + parseFloat(expense.amount);
    });

    const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
        categoryTotals[a] > categoryTotals[b] ? a : b, '-');
    document.getElementById('topCategory').textContent = topCategory;
}

// Draw Charts
function drawCharts() {
    drawCategoryChart('pie');
    drawTrendChart('line');
    drawMonthlyChart();
}

// Switch Category Chart
function switchChart(type, button) {
    // Update button states
    document.querySelectorAll('.chart-toggle .btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
    });
    button.classList.remove('btn-secondary');
    button.classList.add('btn-primary');
    
    // Redraw chart
    drawCategoryChart(type);
}

// Switch Trend Chart
function switchTrendChart(type, button) {
    // Update button states
    document.querySelectorAll('.chart-container:nth-child(2) .chart-toggle .btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
    });
    button.classList.remove('btn-secondary');
    button.classList.add('btn-primary');
    
    // Redraw chart
    drawTrendChart(type);
}

// Draw Category Chart (Pie or Bar)
function drawCategoryChart(type) {
    const canvas = document.getElementById('categoryChart');
    const ctx = canvas.getContext('2d');
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Calculate category totals
    const categoryTotals = {};
    const colors = {
        'Food': '#ef4444',
        'Travel': '#3b82f6',
        'Bills': '#10b981',
        'Shopping': '#f59e0b',
        'Other': '#8b5cf6'
    };

    expenses.forEach(expense => {
        categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + parseFloat(expense.amount);
    });

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (type === 'pie') {
        // Draw pie chart
        const total = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);
        if (total === 0) return;
        
        let currentAngle = -Math.PI / 2;

        Object.entries(categoryTotals).forEach(([category, amount]) => {
            const sliceAngle = (amount / total) * 2 * Math.PI;
            
            // Draw slice
            ctx.beginPath();
            ctx.arc(200, 200, 150, currentAngle, currentAngle + sliceAngle);
            ctx.lineTo(200, 200);
            ctx.fillStyle = colors[category] || '#6b7280';
            ctx.fill();

            // Draw label
            const labelX = 200 + Math.cos(currentAngle + sliceAngle / 2) * 100;
            const labelY = 200 + Math.sin(currentAngle + sliceAngle / 2) * 100;
            
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(category, labelX, labelY);
            ctx.fillText(`${((amount / total) * 100).toFixed(1)}%`, labelX, labelY + 20);

            currentAngle += sliceAngle;
        });
    } else {
        // Draw bar chart
        const categories = Object.keys(categoryTotals);
        const values = Object.values(categoryTotals);
        const maxValue = Math.max(...values, 100);
        
        const barWidth = 60;
        const barSpacing = (400 - categories.length * barWidth) / (categories.length + 1);
        
        categories.forEach((category, index) => {
            const x = barSpacing + index * (barWidth + barSpacing);
            const height = (categoryTotals[category] / maxValue) * 300;
            const y = 350 - height;
            
            // Draw bar
            ctx.fillStyle = colors[category] || '#6b7280';
            ctx.fillRect(x, y, barWidth, height);
            
            // Draw value
            ctx.fillStyle = '#1f2937';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`$${categoryTotals[category].toFixed(0)}`, x + barWidth/2, y - 5);
            
            // Draw label
            ctx.fillText(category, x + barWidth/2, 370);
        });
    }
}

// Draw Trend Chart (Line or Bar)
function drawTrendChart(type) {
    const canvas = document.getElementById('trendChart');
    const ctx = canvas.getContext('2d');
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Group expenses by date
    const dailyTotals = {};
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        last7Days.push(dateStr);
        dailyTotals[dateStr] = 0;
    }

    expenses.forEach(expense => {
        if (dailyTotals.hasOwnProperty(expense.date)) {
            dailyTotals[expense.date] += parseFloat(expense.amount);
        }
    });

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 350);
    ctx.lineTo(350, 350);
    ctx.moveTo(50, 50);
    ctx.lineTo(50, 350);
    ctx.stroke();

    const maxValue = Math.max(...Object.values(dailyTotals), 100);
    const xStep = 300 / 6;
    const yScale = 280 / maxValue;

    if (type === 'line') {
        // Draw line chart
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 3;
        ctx.beginPath();

        last7Days.forEach((date, index) => {
            const x = 50 + (index * xStep);
            const y = 350 - (dailyTotals[date] * yScale);
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            // Draw point
            ctx.fillStyle = '#4f46e5';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fill();

            // Draw date label
            ctx.fillStyle = '#6b7280';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            const dateLabel = new Date(date).getDate();
            ctx.fillText(dateLabel, x, 370);
        });

        ctx.stroke();
    } else {
        // Draw bar chart
        const barWidth = 30;
        
        last7Days.forEach((date, index) => {
            const x = 50 + (index * xStep) - barWidth/2;
            const height = dailyTotals[date] * yScale;
            const y = 350 - height;
            
            // Draw bar
            ctx.fillStyle = '#4f46e5';
            ctx.fillRect(x, y, barWidth, height);
            
            // Draw value
            ctx.fillStyle = '#4f46e5';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`$${dailyTotals[date].toFixed(0)}`, x + barWidth/2, y - 5);
            
            // Draw date label
            ctx.fillStyle = '#6b7280';
            const dateLabel = new Date(date).getDate();
            ctx.fillText(dateLabel, x + barWidth/2, 370);
        });
    }
}

// Draw Monthly Comparison Chart
function drawMonthlyChart() {
    const canvas = document.getElementById('monthlyChart');
    const ctx = canvas.getContext('2d');
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];

    // Group expenses by month
    const monthlyTotals = {};
    const months = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
        months.push(monthKey);
        monthlyTotals[monthKey] = 0;
    }

    expenses.forEach(expense => {
        const monthKey = expense.date.slice(0, 7);
        if (monthlyTotals.hasOwnProperty(monthKey)) {
            monthlyTotals[monthKey] += parseFloat(expense.amount);
        }
    });

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 250);
    ctx.lineTo(750, 250);
    ctx.moveTo(50, 50);
    ctx.lineTo(50, 250);
    ctx.stroke();

    const maxValue = Math.max(...Object.values(monthlyTotals), 100);
    const barWidth = 80;
    const barSpacing = (700 / months.length) - barWidth;
    
    months.forEach((month, index) => {
        const x = 70 + index * (barWidth + barSpacing);
        const height = (monthlyTotals[month] / maxValue) * 180;
        const y = 250 - height;
        
        // Draw bar
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(x, y, barWidth, height);
        
        // Draw month label
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        const monthLabel = new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' });
        ctx.fillText(monthLabel, x + barWidth/2, 270);
        
        // Draw value
        ctx.fillStyle = '#4f46e5';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(`$${monthlyTotals[month].toFixed(0)}`, x + barWidth/2, y - 10);
    });
}

// Delete Expense
function deleteExpense(index) {
    if (confirm('Are you sure you want to delete this expense?')) {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.splice(index, 1);
        localStorage.setItem('expenses', JSON.stringify(expenses));
        showToast('Expense deleted successfully', 'success');
        loadExpenses();
        updateStats();
        drawCharts();
    }
}

// Format Date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Setup Navigation
function setupNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}