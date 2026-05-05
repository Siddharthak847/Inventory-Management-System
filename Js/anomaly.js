// ==================== FRAUD / ANOMALY DETECTION ====================
function renderAnomalies() {
    const container = document.getElementById('anomalyContainer');
    if (!container) return;

    // Simulated anomaly detection logic
    const anomalies = [];

    // Check for stock inconsistencies (simulated)
    products.forEach(p => {
        if (p.stock < 0) {
            anomalies.push({
                title: "Negative Stock Detected",
                desc: `Product ${p.name} (${p.sku}) has a negative stock balance of ${p.stock}. Potential entry error.`,
                severity: "High",
                icon: "⚠️"
            });
        }
    });

    // Check for suspicious pricing (simulated)
    products.forEach(p => {
        if (p.costPrice && p.price < p.costPrice) {
            anomalies.push({
                title: "Negative Profit Margin",
                desc: `Product ${p.name} is selling below cost (Selling: ₹${p.price}, Cost: ₹${p.costPrice}).`,
                severity: "Medium",
                icon: "📉"
            });
        }
    });

    // Simulated duplicate invoices
    const invoiceNumbers = sales.map(s => s.id);
    const duplicates = invoiceNumbers.filter((item, index) => invoiceNumbers.indexOf(item) !== index);
    duplicates.forEach(id => {
        anomalies.push({
            title: "Duplicate Invoice Detected",
            desc: `Suspicious duplicate invoice number: #${id} found in sales history.`,
            severity: "High",
            icon: "🚨"
        });
    });

    // Add some random "behavioral" anomalies for demo
    if (sales.length > 5) {
        anomalies.push({
            title: "Unusual Sales Volume",
            desc: "Detected a 300% spike in sales for 'Electronics' category in the last 24 hours.",
            severity: "Low",
            icon: "🔍"
        });
    }

    if (anomalies.length === 0) {
        container.innerHTML = '<div style="color:var(--text-muted);text-align:center;padding:40px;">No anomalies detected. Your business logic is looking healthy! ✅</div>';
        return;
    }

    container.innerHTML = anomalies.map(a => `
        <div class="anomaly-item" style="border-left-color: ${a.severity === 'High' ? 'var(--danger)' : a.severity === 'Medium' ? 'var(--warning)' : 'var(--info)'}">
            <div class="anomaly-icon">${a.icon}</div>
            <div class="anomaly-info">
                <div class="anomaly-title">${a.title}</div>
                <div class="anomaly-desc">${a.desc}</div>
            </div>
            <div class="anomaly-severity" style="background: ${a.severity === 'High' ? 'rgba(239,68,68,.1)' : a.severity === 'Medium' ? 'rgba(245,158,11,.1)' : 'rgba(56,189,248,.1)'}; color: ${a.severity === 'High' ? 'var(--danger)' : a.severity === 'Medium' ? 'var(--warning)' : 'var(--info)'}">
                ${a.severity}
            </div>
        </div>
    `).join('');
}
