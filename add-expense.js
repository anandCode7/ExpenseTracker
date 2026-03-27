// Add Expense JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;

    // Setup form submission
    document.getElementById('expenseForm').addEventListener('submit', handleFormSubmit);
    
    // Setup navigation
    setupNavigation();
});

// Handle Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const expense = {
        date: formData.get('date'),
        amount: formData.get('amount'),
        category: formData.get('category'),
        notes: formData.get('notes'),
        receipt: null
    };

    // Handle receipt image
    const receiptInput = document.getElementById('receipt');
    if (receiptInput.files && receiptInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            expense.receipt = e.target.result;
            saveExpense(expense);
        };
        reader.readAsDataURL(receiptInput.files[0]);
    } else {
        saveExpense(expense);
    }
}

// Save Expense to localStorage
function saveExpense(expense) {
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    showToast('Expense saved successfully!', 'success');
    
    // Reset form
    document.getElementById('expenseForm').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
    document.getElementById('imagePreview').innerHTML = '';
}

// Preview Image
function previewImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Receipt Preview" style="max-width: 100%; border-radius: 8px;">
                <button type="button" class="btn btn-danger btn-sm mt-2" onclick="removeImage()">
                    <i class="fas fa-times"></i> Remove
                </button>
            `;
        };
        reader.readAsDataURL(file);
    }
}

// Remove Image
function removeImage() {
    document.getElementById('receipt').value = '';
    document.getElementById('imagePreview').innerHTML = '';
}

// Handle Excel Import
function handleExcelImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);

            // Preview imported data
            previewImportData(jsonData);

            // Save imported expenses
            saveImportedExpenses(jsonData);
        } catch (error) {
            showToast('Error reading Excel file. Please check the format.', 'error');
            console.error('Excel import error:', error);
        }
    };
    reader.readAsArrayBuffer(file);
}

// Preview Import Data
function previewImportData(data) {
    const preview = document.getElementById('importPreview');
    
    if (data.length === 0) {
        preview.innerHTML = '<p class="text-warning">No data found in the file.</p>';
        return;
    }

    let html = `
        <h4>Preview (${data.length} records found)</h4>
        <div class="table-wrapper">
            <table class="import-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Category</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
    `;

    // Show first 5 records
    data.slice(0, 5).forEach(row => {
        html += `
            <tr>
                <td>${row.Date || row.date || '-'}</td>
                <td>$${row.Amount || row.amount || '-'}</td>
                <td>${row.Category || row.category || '-'}</td>
                <td>${row.Notes || row.notes || '-'}</td>
            </tr>
        `;
    });

    if (data.length > 5) {
        html += `<tr><td colspan="4" class="text-center">... and ${data.length - 5} more records</td></tr>`;
    }

    html += `
                </tbody>
            </table>
        </div>
    `;

    preview.innerHTML = html;
}

// Save Imported Expenses
function saveImportedExpenses(data) {
    const expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    
    data.forEach(row => {
        const expense = {
            date: formatDateValue(row.Date || row.date),
            amount: parseFloat(row.Amount || row.amount || 0),
            category: row.Category || row.category || 'Other',
            notes: row.Notes || row.notes || '',
            receipt: null
        };
        
        if (expense.date && expense.amount > 0) {
            expenses.push(expense);
        }
    });

    localStorage.setItem('expenses', JSON.stringify(expenses));
    showToast(`${data.length} expenses imported successfully!`, 'success');
}

// Format Date Value
function formatDateValue(dateValue) {
    if (!dateValue) return new Date().toISOString().split('T')[0];
    
    // Handle Excel date numbers
    if (typeof dateValue === 'number') {
        const date = new Date((dateValue - 25569) * 86400 * 1000);
        return date.toISOString().split('T')[0];
    }
    
    // Handle string dates
    const date = new Date(dateValue);
    return date.toISOString().split('T')[0];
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