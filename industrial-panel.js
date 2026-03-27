// Industrial Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize
    loadIndustrialEntries();
    setupEventListeners();
    setupNavigation();
});

// Setup Event Listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('industrialForm').addEventListener('submit', handleIndustrialSubmit);
    
    // Material row calculations
    document.addEventListener('input', function(e) {
        if (e.target.name === 'quantity[]' || e.target.name === 'unitPrice[]') {
            calculateMaterialTotal(e.target.closest('.material-item'));
            calculateSummary();
        }
    });
}

// Handle Industrial Form Submission
function handleIndustrialSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const materials = [];
    
    // Collect materials
    const materialItems = document.querySelectorAll('.material-item');
    materialItems.forEach(item => {
        const name = item.querySelector('input[name="materialName[]"]').value;
        const quantity = parseFloat(item.querySelector('input[name="quantity[]"]').value);
        const unitPrice = parseFloat(item.querySelector('input[name="unitPrice[]"]').value);
        
        if (name && quantity && unitPrice) {
            materials.push({ name, quantity, unitPrice });
        }
    });

    const industrialEntry = {
        date: new Date().toISOString().split('T')[0],
        department: formData.get('department'),
        supplierName: formData.get('supplierName'),
        supplierPhone: formData.get('supplierPhone'),
        billNo: formData.get('billNo'),
        materials: materials,
        subtotal: calculateSubtotal(materials),
        tax: calculateSubtotal(materials) * 0.1,
        total: calculateSubtotal(materials) * 1.1
    };

    saveIndustrialEntry(industrialEntry);
}

// Save Industrial Entry
function saveIndustrialEntry(entry) {
    const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
    entries.push(entry);
    localStorage.setItem('industrialEntries', JSON.stringify(entries));
    
    showToast('Industrial entry saved successfully!', 'success');
    
    // Reset form
    document.getElementById('industrialForm').reset();
    
    // Reset materials list to single row
    document.getElementById('materialsList').innerHTML = `
        <div class="material-item">
            <div class="form-grid">
                <div class="form-group">
                    <label>Material Name *</label>
                    <input type="text" name="materialName[]" required>
                </div>
                <div class="form-group">
                    <label>Quantity *</label>
                    <input type="number" name="quantity[]" min="1" required>
                </div>
                <div class="form-group">
                    <label>Unit Price ($) *</label>
                    <input type="number" name="unitPrice[]" step="0.01" min="0" required>
                </div>
                <div class="form-group">
                    <label>Total ($)</label>
                    <input type="text" class="material-total" readonly>
                </div>
            </div>
        </div>
    `;
    
    // Reset summary
    document.getElementById('subtotal').textContent = '$0.00';
    document.getElementById('tax').textContent = '$0.00';
    document.getElementById('total').textContent = '$0.00';
    
    // Reload entries table
    loadIndustrialEntries();
}

// Add Material Row
function addMaterialRow() {
    const materialsList = document.getElementById('materialsList');
    const newRow = document.createElement('div');
    newRow.className = 'material-item';
    newRow.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label>Material Name *</label>
                <input type="text" name="materialName[]" required>
            </div>
            <div class="form-group">
                <label>Quantity *</label>
                <input type="number" name="quantity[]" min="1" required>
            </div>
            <div class="form-group">
                <label>Unit Price ($) *</label>
                <input type="number" name="unitPrice[]" step="0.01" min="0" required>
            </div>
            <div class="form-group">
                <label>Total ($)</label>
                <input type="text" class="material-total" readonly>
                <button type="button" class="btn btn-danger btn-sm mt-2" onclick="removeMaterialRow(this)">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `;
    materialsList.appendChild(newRow);
}

// Remove Material Row
function removeMaterialRow(button) {
    const materialItem = button.closest('.material-item');
    materialItem.remove();
    calculateSummary();
}

// Calculate Material Total
function calculateMaterialTotal(materialItem) {
    const quantity = parseFloat(materialItem.querySelector('input[name="quantity[]"]').value) || 0;
    const unitPrice = parseFloat(materialItem.querySelector('input[name="unitPrice[]"]').value) || 0;
    const total = quantity * unitPrice;
    
    materialItem.querySelector('.material-total').value = `$${total.toFixed(2)}`;
    return total;
}

// Calculate Summary
function calculateSummary() {
    const materialItems = document.querySelectorAll('.material-item');
    let subtotal = 0;
    
    materialItems.forEach(item => {
        subtotal += calculateMaterialTotal(item);
    });
    
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// Calculate Subtotal
function calculateSubtotal(materials) {
    return materials.reduce((sum, material) => {
        return sum + (material.quantity * material.unitPrice);
    }, 0);
}

// Load Industrial Entries
function loadIndustrialEntries() {
    const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
    const tbody = document.getElementById('industrialTableBody');
    tbody.innerHTML = '';

    // Sort by date (newest first)
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    entries.forEach((entry, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${formatDate(entry.date)}</td>
            <td>${entry.department}</td>
            <td>${entry.supplierName}</td>
            <td>${entry.billNo}</td>
            <td class="amount">$${entry.total.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewEntry(${index})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteEntry(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
    });
}

// View Entry Details
function viewEntry(index) {
    const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
    const entry = entries[index];
    
    if (!entry) return;
    
    let materialsHtml = '<ul>';
    entry.materials.forEach(material => {
        materialsHtml += `<li>${material.name}: ${material.quantity} x $${material.unitPrice} = $${(material.quantity * material.unitPrice).toFixed(2)}</li>`;
    });
    materialsHtml += '</ul>';
    
    const details = `
        Date: ${formatDate(entry.date)}
        Department: ${entry.department}
        Supplier: ${entry.supplierName} (${entry.supplierPhone})
        Bill No: ${entry.billNo}
        Materials: ${materialsHtml}
        Subtotal: $${entry.subtotal.toFixed(2)}
        Tax: $${entry.tax.toFixed(2)}
        Total: $${entry.total.toFixed(2)}
    `;
    
    alert(details);
}

// Delete Entry
function deleteEntry(index) {
    if (confirm('Are you sure you want to delete this entry?')) {
        const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
        entries.splice(index, 1);
        localStorage.setItem('industrialEntries', JSON.stringify(entries));
        showToast('Entry deleted successfully', 'success');
        loadIndustrialEntries();
    }
}

// Generate PDF Report
function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Get latest entry or all entries
    const entries = JSON.parse(localStorage.getItem('industrialEntries')) || [];
    
    if (entries.length === 0) {
        showToast('No entries to generate report', 'warning');
        return;
    }
    
    // Add title
    doc.setFontSize(20);
    doc.text('Industrial Expense Report', 20, 20);
    
    // Add date
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
    
    // Add entries
    let yPosition = 50;
    entries.slice(0, 5).forEach((entry, index) => {
        if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
        }
        
        doc.setFontSize(14);
        doc.text(`Entry ${index + 1}`, 20, yPosition);
        doc.setFontSize(10);
        
        yPosition += 10;
        doc.text(`Date: ${formatDate(entry.date)}`, 30, yPosition);
        yPosition += 7;
        doc.text(`Department: ${entry.department}`, 30, yPosition);
        yPosition += 7;
        doc.text(`Supplier: ${entry.supplierName}`, 30, yPosition);
        yPosition += 7;
        doc.text(`Bill No: ${entry.billNo}`, 30, yPosition);
        yPosition += 7;
        doc.text(`Total: $${entry.total.toFixed(2)}`, 30, yPosition);
        
        yPosition += 15;
    });
    
    // Save the PDF
    doc.save('industrial-report.pdf');
    showToast('PDF report generated successfully!', 'success');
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