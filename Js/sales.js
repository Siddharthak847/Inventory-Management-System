// ==================== SALES MANAGEMENT ====================
function initSales(){
  renderSalesStats();
  renderSalesTable();
  drawSalesChart();
}

function renderSalesStats(){
  const totalRev=sales.reduce((s,o)=>s+o.total,0);
  const completedSales=sales.filter(s=>s.status==='completed');
  const pendingSales=sales.filter(s=>s.status==='pending');
  const avgOrder=completedSales.length?Math.round(totalRev/completedSales.length):0;
  const el=id=>document.getElementById(id);
  if(el('salesTotalRev')) el('salesTotalRev').textContent='₹'+totalRev.toLocaleString('en-IN');
  if(el('salesCompleted')) el('salesCompleted').textContent=completedSales.length;
  if(el('salesPending')) el('salesPending').textContent=pendingSales.length;
  if(el('salesAvgOrder')) el('salesAvgOrder').textContent='₹'+avgOrder.toLocaleString('en-IN');
}

function renderSalesTable(){
  const el=document.getElementById('salesBody');
  if(!el) return;
  el.innerHTML=sales.map(s=>`
    <tr>
      <td><code style="font-size:.76rem;color:var(--text-muted)">#${s.id}</code></td>
      <td>${s.date}</td>
      <td><strong>${s.customer}</strong></td>
      <td>${s.items.map(i=>`${i.name} ×${i.qty}`).join(', ')}</td>
      <td style="font-weight:600;color:var(--accent)">₹${s.total.toLocaleString('en-IN')}</td>
      <td><span class="badge ${s.status==='completed'?'badge-success':'badge-warning'}">${s.status}</span></td>
      <td><span class="badge ${s.paymentStatus==='paid'?'badge-success':'badge-danger'}">${s.paymentStatus}</span></td>
      <td><div class="action-btns">
        <button class="btn btn-sm btn-outline" onclick="viewSaleInvoice(${s.id})">Invoice</button>
        ${s.status==='pending'?`<button class="btn btn-sm btn-accent" onclick="completeSale(${s.id})">Complete</button>`:''}
      </div></td>
    </tr>`).join('');
}

function drawSalesChart(){
  const ctx=document.getElementById('salesChart')?.getContext('2d');
  if(!ctx) return;
  if(charts.sales) charts.sales.destroy();

  const now = new Date();
  const monthsToShow = 8; 
  const labels = [];
  const revenueData = [];
  
  // Group sales by month accurately
  const salesByMonth = sales.reduce((acc, s) => {
    const d = new Date(s.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    acc[key] = (acc[key] || 0) + s.total;
    return acc;
  }, {});

  for(let i = monthsToShow - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = MONTHS[d.getMonth()];
    // Add year if it's January or the first label to clarify timeline
    const label = (d.getMonth() === 0 || i === monthsToShow - 1) ? `${monthName} '${d.getFullYear().toString().slice(-2)}` : monthName;
    labels.push(label);
    
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    revenueData.push(salesByMonth[key] || 0);
  }

  // Create a beautiful gradient for the growth chart
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(0, 212, 170, 0.3)');
  gradient.addColorStop(1, 'rgba(0, 212, 170, 0)');

  charts.sales = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue (₹)',
        data: revenueData,
        borderColor: '#00d4aa',
        borderWidth: 3,
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#00d4aa',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 12,
          displayColors: false,
          callbacks: {
            label: (context) => `Revenue: ₹${context.parsed.y.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#6b7aa1', font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { 
            color: '#6b7aa1',
            font: { size: 11 },
            callback: v => v >= 1000 ? `₹${(v/1000).toFixed(1)}k` : `₹${v.toLocaleString('en-IN')}`
          }
        }
      }
    }
  });
}

let saleItems=[];

function openSaleModal(){
  saleItems=[];
  document.getElementById('saleCustomer').value='';
  document.getElementById('saleItemsContainer').innerHTML='<div class="empty-quote">No items added</div>';
  document.getElementById('saleTotalDisplay').textContent='₹0';
  document.getElementById('saleModal').classList.add('active');
}

function searchSaleProducts(val){
  const dd=document.getElementById('saleSearchDropdown');
  if(!val.trim()){dd.classList.remove('open');return;}
  const res=products.filter(p=>p.name.toLowerCase().includes(val.toLowerCase())&&p.stock>0).slice(0,6);
  dd.innerHTML=res.map(p=>`<div class="search-opt" onclick="addSaleItem(${p.id})"><span>${p.name} (${p.stock} avail)</span><span style="color:var(--text-muted)">₹${p.price}</span></div>`).join('');
  dd.classList.toggle('open',res.length>0);
}

function addSaleItem(id){
  const p=products.find(x=>x.id===id); if(!p) return;
  const existing=saleItems.find(x=>x.productId===id);
  if(existing){if(existing.qty<p.stock)existing.qty++;} else saleItems.push({productId:p.id,name:p.name,qty:1,price:p.price,maxQty:p.stock});
  document.getElementById('saleProductSearch').value='';
  document.getElementById('saleSearchDropdown').classList.remove('open');
  renderSaleItems();
}

function renderSaleItems(){
  const c=document.getElementById('saleItemsContainer');
  if(!saleItems.length){c.innerHTML='<div class="empty-quote">No items added</div>';document.getElementById('saleTotalDisplay').textContent='₹0';return;}
  c.innerHTML=saleItems.map((item,i)=>`
    <div class="quote-item-row">
      <div class="qi-name">${item.name}</div>
      <input type="number" value="${item.qty}" min="1" max="${item.maxQty}" onchange="updateSaleQty(${i},this.value)"/>
      <span style="font-size:.78rem;color:var(--text-muted)">@ ₹${item.price}</span>
      <div class="qi-total">₹${(item.price*item.qty).toLocaleString('en-IN')}</div>
      <button class="qi-remove" onclick="removeSaleItem(${i})">✕</button>
    </div>`).join('');
  const total=saleItems.reduce((s,i)=>s+i.price*i.qty,0);
  document.getElementById('saleTotalDisplay').textContent='₹'+total.toLocaleString('en-IN');
}

function updateSaleQty(i,v){saleItems[i].qty=Math.max(1,Math.min(parseInt(v)||1,saleItems[i].maxQty));renderSaleItems();}
function removeSaleItem(i){saleItems.splice(i,1);renderSaleItems();}

async function createSale(){
  const customer=document.getElementById('saleCustomer').value.trim();
  if(!customer){showToast('Enter customer name','error');return;}
  if(!saleItems.length){showToast('Add items','error');return;}
  const total=saleItems.reduce((s,i)=>s+i.price*i.qty,0);
  const sale={id:nextSaleId++,date:new Date().toISOString().split('T')[0],items:saleItems.map(i=>({productId:i.productId,name:i.name,qty:i.qty,price:i.price})),total,customer,status:'completed',paymentStatus:'paid'};
  // Deduct stock
  saleItems.forEach(item=>{const p=products.find(x=>x.id===item.productId);if(p)p.stock=Math.max(0,p.stock-item.qty);});
  sales.unshift(sale);
  document.getElementById('saleModal').classList.remove('active');
  await saveCurrentState();
  initSales(); updateDashboardStats();
  showToast('Sale recorded! Stock updated.','success');
}

async function completeSale(id){
  const sale=sales.find(s=>s.id===id);
  if(sale){sale.status='completed';sale.paymentStatus='paid';}
  await saveCurrentState(); initSales();
  showToast('Sale completed!','success');
}

function viewSaleInvoice(id){
  const s=sales.find(x=>x.id===id); if(!s) return;
  document.getElementById('invoiceContent').innerHTML=`
    <div class="quote-preview">
      <div class="qp-header"><div><div class="qp-brand">${adminData.businessName}</div><div style="font-size:.78rem;color:var(--text-muted)">Tax Invoice</div></div><div style="text-align:right"><div class="qp-id">INV-${s.id}</div><div style="font-size:.82rem">Date: ${s.date}</div></div></div>
      <div class="qp-section"><h3>Bill To</h3><div><strong>${s.customer}</strong></div></div>
      <table class="qp-table"><thead><tr><th>#</th><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>${s.items.map((item,i)=>`<tr><td>${i+1}</td><td>${item.name}</td><td>${item.qty}</td><td>₹${item.price.toLocaleString('en-IN')}</td><td>₹${(item.price*item.qty).toLocaleString('en-IN')}</td></tr>`).join('')}</tbody></table>
      <div class="qp-totals"><div class="qp-total-row"><span>Subtotal</span><span>₹${s.total.toLocaleString('en-IN')}</span></div><div class="qp-total-row"><span>GST (18%)</span><span>₹${Math.round(s.total*.18).toLocaleString('en-IN')}</span></div><div class="qp-total-row qp-grand"><span>Grand Total</span><span>₹${Math.round(s.total*1.18).toLocaleString('en-IN')}</span></div></div>
    </div>`;
  document.getElementById('invoiceModal').classList.add('active');
}

function printInvoice(){ window.print(); }

// ==================== BEST SELLERS ====================
function getBestSellers(){
  const itemMap={};
  sales.forEach(s=>s.items.forEach(i=>{
    if(!itemMap[i.name])itemMap[i.name]={name:i.name,qty:0,revenue:0};
    itemMap[i.name].qty+=i.qty; itemMap[i.name].revenue+=i.qty*i.price;
  }));
  return Object.values(itemMap).sort((a,b)=>b.revenue-a.revenue);
}
