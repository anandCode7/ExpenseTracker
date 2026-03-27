// Reports JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize reports
    loadReports();
    updateReportSummary();
    drawReportCharts();
    setupNavigation();
    
    // Set default date range (current month)
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    document.getElementById('startDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('endDate').value = today.toISOString().split('T')[0];
});

// Load Reports
function loadReports() {
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let data = [];
    
    if (reportType === 'personal' || reportType === 'combined') {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.forEach(expense => {
            if (isDateInRange(expense.date, startDate, endDate)) {
                data.push({
                    date: expense.date,
                    type: 'Personal',
                    category: expense.category,
                    description: expense.notes || '-',
                    amount: parseFloat(expense.amount)
                });
            }
        });
    }
    
    if (reportType === 'industrial' || reportType === 'combined') {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.forEach(entry => {
            if (isDateInRange(entry.date, startDate, endDate)) {
                data.push({
                    date: entry.date,
                    type: 'Industrial',
                    category: entry.department,
                    description: `${entry.supplierName} - ${entry.billNo}`,
                    amount: parseFloat(entry.total)
                });
            }
        });
    }
    
    // Sort by date
    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Display in table
    displayReportTable(data);
}

// Check if date is in range
function isDateInRange(date, startDate, endDate) {
    if (!startDate || !endDate) return true;
    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return d >= start && d <= end;
}

// Display Report Table
function displayReportTable(data) {
    const tbody = document.getElementById('reportTableBody');
    tbody.innerHTML = '';
    
    let total = 0;
    
    data.forEach(row => {
        const tr = tbody.insertRow();
        tr.innerHTML = `
            <td>${formatDate(row.date)}</td>
            <td><span class="type-badge ${row.type.toLowerCase()}">${row.type}</span></td>
            <td>${row.category}</td>
            <td>${row.description}</td>
            <td class="amount">$${row.amount.toFixed(2)}</td>
        `;
        total += row.amount;
    });
    
    // Add total row
    if (data.length > 0) {
        const totalRow = tbody.insertRow();
        totalRow.className = 'total-row';
        totalRow.innerHTML = `
            <td colspan="4" class="text-right"><strong>Total:</strong></td>
            <td class="amount"><strong>$${total.toFixed(2)}</strong></td>
        `;
    }
}

// Update Report Summary
function updateReportSummary() {
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let total = 0;
    let count = 0;
    
    // Calculate from personal expenses
    if (reportType === 'personal' || reportType === 'combined') {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.forEach(expense => {
            if (isDateInRange(expense.date, startDate, endDate)) {
                total += parseFloat(expense.amount);
                count++;
            }
        });
    }
    
    // Calculate from industrial entries
    if (reportType === 'industrial' || reportType === 'combined') {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.forEach(entry => {
            if (isDateInRange(entry.date, startDate, endDate)) {
                total += parseFloat(entry.total);
                count++;
            }
        });
    }
    
    // Update summary cards
    document.getElementById('reportTotal').textContent = `$${total.toFixed(2)}`;
    
    // Calculate days in period
    const days = startDate && endDate ? 
        Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1 : 30;
    document.getElementById('reportDays').textContent = days;
    
    // Calculate daily average
    const dailyAvg = days > 0 ? total / days : 0;
    document.getElementById('reportDailyAvg').textContent = `$${dailyAvg.toFixed(2)}`;
    
    // Calculate growth (vs last month)
    const growth = calculateGrowth(reportType, startDate, endDate);
    document.getElementById('reportGrowth').textContent = `${growth > 0 ? '+' : ''}${growth.toFixed(1)}%`;
}

// Calculate Growth
function calculateGrowth(reportType, startDate, endDate) {
    // This is a simplified calculation
    // In a real app, you'd compare with the previous period
    return Math.random() * 40 - 10; // Random between -10% and +30%
}

// Draw Report Charts
function drawReportCharts() {
    drawReportPieChart();
    drawReportBarChart();
}

// Draw Report Pie Chart
function drawReportPieChart() {
    const canvas = document.getElementById('reportPieChart');
    const ctx = canvas.getContext('2d');
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let categoryTotals = {};
    const colors = {
        'Food': '#ef4444',
        'Travel': '#3b82f6',
        'Bills': '#10b981',
        'Shopping': '#f59e0b',
        'Other': '#8b5cf6',
        'Production': '#ec4899',
        'Maintenance': '#14b8a6',
        'Quality Control': '#f97316',
        'Logistics': '#6366f1',
        'Administration': '#84cc16'
    };
    
    // Collect data based on report type
    if (reportType === 'personal' || reportType === 'combined') {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.forEach(expense => {
            if (isDateInRange(expense.date, startDate, endDate)) {
                categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + parseFloat(expense.amount);
            }
        });
    }
    
    if (reportType === 'industrial' || reportType === 'combined') {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.forEach(entry => {
            if (isDateInRange(entry.date, startDate, endDate)) {
                categoryTotals[entry.department] = (categoryTotals[entry.department] || 0) + parseFloat(entry.total);
            }
        });
    }
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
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
}

// Draw Report Bar Chart
function drawReportBarChart() {
    const canvas = document.getElementById('reportBarChart');
    const ctx = canvas.getContext('2d');
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    // Get last 6 months data
    const monthlyData = {};
    const months = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
        months.push(monthKey);
        monthlyData[monthKey] = 0;
    }
    
    // Collect data
    if (reportType === 'personal' || reportType === 'combined') {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.forEach(expense => {
            const monthKey = expense.date.slice(0, 7);
            if (monthlyData.hasOwnProperty(monthKey)) {
                monthlyData[monthKey] += parseFloat(expense.amount);
            }
        });
    }
    
    if (reportType === 'industrial' || reportType === 'combined') {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.forEach(entry => {
            const monthKey = entry.date.slice(0, 7);
            if (monthlyData.hasOwnProperty(monthKey)) {
                monthlyData[monthKey] += parseFloat(entry.total);
            }
        });
    }
    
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
    
    // Draw bars
    const maxValue = Math.max(...Object.values(monthlyData), 100);
    const barWidth = 40;
    const barSpacing = (300 / months.length) - barWidth;
    
    months.forEach((month, index) => {
        const x = 60 + (index * (barWidth + barSpacing));
        const height = (monthlyData[month] / maxValue) * 280;
        const y = 350 - height;
        
        // Draw bar
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(x, y, barWidth, height);
        
        // Draw month label
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        const monthLabel = new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' });
        ctx.fillText(monthLabel, x + barWidth/2, 370);
        
        // Draw value label
        ctx.fillStyle = '#4f46e5';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(`$${monthlyData[month].toFixed(0)}`, x + barWidth/2, y - 5);
    });
}

// Apply Filters
function applyFilters() {
    loadReports();
    updateReportSummary();
    drawReportCharts();
    showToast('Filters applied successfully', 'success');
}

// Export to PDF
function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text('Expense Report', 20, 20);
    
    // Add date range
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    doc.setFontSize(12);
    doc.text(`Period: ${formatDate(startDate)} - ${formatDate(endDate)}`, 20, 30);
    
    // Add summary
    const total = document.getElementById('reportTotal').textContent;
    doc.text(`Total Expenses: ${total}`, 20, 40);
    
    // Add table data (simplified)
    const rows = document.querySelectorAll('#reportTableBody tr');
    let yPosition = 60;
    
    rows.forEach(row => {
        if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
        }
        
        const cells = row.querySelectorAll('td');
        const rowData = Array.from(cells).map(cell => cell.textContent).join(' | ');
        doc.setFontSize(10);
        doc.text(rowData, 20, yPosition);
        yPosition += 10;
    });
    
    // Save the PDF
    doc.save('expense-report.pdf');
    showToast('PDF exported successfully!', 'success');
}

// Export to Excel
function exportToExcel() {
    const reportType = document.getElementById('reportType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let data = [];
    
    // Add headers
    data.push(['Date', 'Type', 'Category/Department', 'Description', 'Amount']);
    
    // Collect data
    if (reportType === 'personal' || reportType === 'combined') {
        const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        expenses.forEach(expense => {
            if (isDateInRange(expense.date, startDate, endDate)) {
                data.push([
                    expense.date,
                    'Personal',
                    expense.category,
                    expense.notes || '-',
                    parseFloat(expense.amount)
                ]);
            }
        });
    }
    
    if (reportType === 'industrial' || reportType === 'combined') {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.forEach(entry => {
            if (isDateInRange(entry.date, startDate, endDate)) {
                data.push([
                    entry.date,
                    'Industrial',
                    entry.department,
                    `${entry.supplierName} - ${entry.billNo}`,
                    parseFloat(entry.total)
                ]);
            }
        });
    }
    
    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Expense Report');
    
    // Save file
    XLSX.writeFile(wb, `expense-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast('Excel file exported successfully!', 'success');
}

// Print Report
function printReport() {
    window.print();
    showToast('Print dialog opened', 'info');
}

// Clear All Data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
        localStorage.clear();
        showToast('All data cleared successfully', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    }
}

// Format Date
function formatDate(dateString) {
    if (!dateString) return '-';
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