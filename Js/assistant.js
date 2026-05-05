// ==================== AI BUSINESS ASSISTANT ====================
const CHAT_RESPONSES = {
    greetings: ["Hello! I'm your SmartStock AI Assistant. How can I help your business today?", "Hi there! I can help you with inventory insights, sales trends, or restocking advice. What's on your mind?", "Welcome to your AI Assistant. Ready to optimize your stock levels?"],
    unknown: ["I'm not sure about that. Try asking about 'restocking', 'top products', 'sales trends', or 'low stock'.", "I'm still learning! Could you rephrase that? You can ask me things like 'What should I restock?'"],
    restock: ["Checking your inventory... You should prioritize restocking **Wireless Keyboards** and **Basmati Rice**. They are below their minimum levels.", "Your stock efficiency is at 85%. I recommend reordering **LED Monitors** as demand is predicted to rise next month."],
    sales: ["Your sales are up 12% compared to last week. **Summer T-Shirts** are your current best-sellers.", "Revenue is looking strong! You've cleared ₹45,000 in sales this month, with a 35% profit margin."],
    suppliers: ["**GrainMart** is your most reliable supplier with a 4.7/5 rating. **TechWorld** offers the best prices for Electronics currently.", "I've analyzed your quotes. **DisplayPro** is slightly overpriced right now; consider negotiating or switching to **TechWorld** for your next order."]
};

function toggleChatbot() {
    const panel = document.getElementById('chatbotPanel');
    if (!panel) return;
    panel.classList.toggle('open');
    if (panel.classList.contains('open') && document.getElementById('chatbotMessages').children.length === 0) {
        addBotMessage(CHAT_RESPONSES.greetings[Math.floor(Math.random() * CHAT_RESPONSES.greetings.length)]);
    }
}

function handleChatSubmit(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    addUserMessage(text);
    input.value = '';

    // Simple keyword matching for demo AI with REAL DATA
    setTimeout(() => {
        const query = text.toLowerCase();
        
        if (query.includes('hello') || query.includes('hi')) {
            addBotMessage(CHAT_RESPONSES.greetings[Math.floor(Math.random() * CHAT_RESPONSES.greetings.length)]);
        } 
        else if (query.includes('restock') || query.includes('stock') || query.includes('reorder') || query.includes('low')) {
            const lowStock = products.filter(p => p.stock <= p.minLevel);
            if (lowStock.length > 0) {
                const names = lowStock.slice(0, 3).map(p => `**${p.name}** (${p.stock} left)`).join(', ');
                addBotMessage(`I've analyzed your inventory. You should prioritize restocking: ${names}. You have **${lowStock.length}** items at or below critical levels.`);
            } else {
                addBotMessage("Your inventory levels look healthy! No products are currently below their minimum stock thresholds.");
            }
        } 
        else if (query.includes('sales') || query.includes('revenue') || query.includes('profit') || query.includes('money')) {
            const totalRev = sales.reduce((s, o) => s + o.total, 0);
            const thisMonth = sales.filter(s => new Date(s.date).getMonth() === new Date().getMonth()).reduce((s, o) => s + o.total, 0);
            addBotMessage(`Your total revenue is **₹${totalRev.toLocaleString('en-IN')}**. This month, you've generated **₹${thisMonth.toLocaleString('en-IN')}** in sales. Keep it up!`);
        } 
        else if (query.includes('supplier') || query.includes('best') || query.includes('price')) {
            const topSupplier = suppliers.sort((a,b) => b.rating - a.rating)[0];
            addBotMessage(`Based on your data, **${topSupplier ? topSupplier.name : 'your primary supplier'}** has the highest reliability rating (${topSupplier ? topSupplier.rating : '4.5'}/5).`);
        }
        else if (query.includes('help') || query.includes('support') || query.includes('care') || query.includes('contact') || query.includes('number')) {
            addBotMessage("Need assistance? You can reach our **Customer Care** at **+91-1800-SMART-STK** (available 24/7) or email us at **support@smartstock.ai**.");
        }
        else {
            addBotMessage(CHAT_RESPONSES.unknown[Math.floor(Math.random() * CHAT_RESPONSES.unknown.length)]);
        }
    }, 800);
}

function addUserMessage(text) {
    const container = document.getElementById('chatbotMessages');
    const msg = document.createElement('div');
    msg.className = 'chat-msg user';
    msg.textContent = text;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
}

function addBotMessage(text) {
    const container = document.getElementById('chatbotMessages');
    const msg = document.createElement('div');
    msg.className = 'chat-msg bot';
    msg.innerHTML = text; // Use innerHTML for markdown/formatting
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
}
