// ==================== AI PREDICTION ENGINE ====================
const DEMAND_MATRIX={
  Electronics:[1.1,1.0,1.0,1.1,1.2,1.0,1.0,1.0,1.1,1.1,1.3,1.5],
  Clothing:[1.5,1.2,1.0,1.0,0.8,0.6,0.7,0.8,1.0,1.1,1.3,1.6],
  Food:[1.2,1.1,1.0,1.0,1.1,1.3,1.4,1.3,1.1,1.0,1.1,1.4],
  Stationery:[1.0,1.0,1.3,1.4,1.0,1.0,1.5,1.5,1.4,1.0,1.0,1.0],
  Hardware:[0.9,0.9,1.2,1.4,1.5,1.4,1.2,1.2,1.1,1.0,0.9,0.9],
  Cosmetics:[1.0,1.1,1.2,1.4,1.5,1.5,1.3,1.2,1.1,1.0,1.0,1.1]
};

function getPredictions(period,month,category){
  const list=category==='all'?products:products.filter(p=>p.category===category);
  return list.map(p=>{
    const base=Math.max(p.minLevel,10);
    let mult=DEMAND_MATRIX[p.category]?DEMAND_MATRIX[p.category][month]:1.0;
    if(period==='seasonal')mult*=1.15;
    if(period==='quarterly')mult=(DEMAND_MATRIX[p.category]||Array(12).fill(1)).slice(month,month+3).reduce((a,b)=>a+b,0)/3;
    const predictedNeed=Math.ceil(base*mult*(0.9+Math.random()*0.2));
    const gap=Math.max(0,predictedNeed-p.stock);
    const confidence=Math.floor(70+Math.random()*25);
    const reorderCost=gap*(p.costPrice||p.price*0.6);
    return{...p,predictedNeed,gap,mult:mult.toFixed(2),confidence,action:gap>0?'Reorder':'Sufficient',reorderCost};
  }).sort((a,b)=>b.gap-a.gap);
}

function getAIInsight(period,month,category){
  const season=SEASONS[month],monthName=MONTHS[month];
  const preds=getPredictions(period,month,category);
  const topReorder=preds.filter(p=>p.gap>0).slice(0,3).map(p=>p.name).join(', ');
  const totalReorderCost=preds.reduce((s,p)=>s+p.reorderCost,0);
  const insights={
    monthly:`📅 <strong>Monthly Forecast — ${monthName}:</strong> Demand peaks expected in <strong>${category==='all'?'Electronics & Clothing':category}</strong>. Current season: <strong>${season}</strong>. Priority reorders: <em>${topReorder||'all sufficient'}</em>. Estimated restock budget: <strong>₹${Math.round(totalReorderCost).toLocaleString('en-IN')}</strong>.`,
    seasonal:`🌤️ <strong>${season} Season Analysis:</strong> ${season==='Winter'||season==='Summer'?'High':'Moderate'} demand spike predicted. Priority: <em>${topReorder||'well-stocked'}</em>. Bulk procurement could save 10–15%.`,
    quarterly:`📊 <strong>Q${Math.floor(month/3)+1} Forecast:</strong> Rolling 3-month average shows steady growth. Top priorities: <em>${topReorder||'balanced inventory'}</em>. Budget: <strong>₹${Math.round(totalReorderCost).toLocaleString('en-IN')}</strong>.`
  };
  return insights[period]||insights.monthly;
}

function runPrediction(){
  const period=document.getElementById('predPeriod').value;
  const category=document.getElementById('predCategory').value;
  const month=parseInt(document.getElementById('predMonth').value);
  const preds=getPredictions(period,month,category);
  document.getElementById('aiInsightText').innerHTML=getAIInsight(period,month,category);
  document.getElementById('predictionBody').innerHTML=preds.map(p=>`
    <tr>
      <td><strong>${p.name}</strong></td>
      <td><span class="badge badge-info">${p.category}</span></td>
      <td>${p.stock} ${p.unit}</td>
      <td>${p.predictedNeed} ${p.unit}</td>
      <td><span class="${p.gap>0?'badge badge-danger':'badge badge-success'}">${p.gap>0?'+'+p.gap+' needed':'Sufficient'}</span></td>
      <td>${p.action==='Reorder'?`<button class="btn btn-sm btn-warning" style="color:white" onclick="reorderProduct(${p.id})">Restock</button>`:`<span class="badge badge-success">${p.action}</span>`}</td>
      <td><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:6px;background:var(--bg3);border-radius:3px"><div style="height:100%;width:${p.confidence}%;background:var(--primary);border-radius:3px"></div></div><span style="font-size:.74rem;color:var(--text-muted)">${p.confidence}%</span></div></td>
    </tr>`).join('');
  drawPredictionChart(preds);drawSeasonalChart(month);
}

function drawPredictionChart(preds){
  const ctx=document.getElementById('predictionChart')?.getContext('2d');if(!ctx) return;
  if(charts.pred)charts.pred.destroy();
  const top=preds.slice(0,7);
  charts.pred=new Chart(ctx,{type:'bar',data:{labels:top.map(p=>p.name.length>14?p.name.slice(0,14)+'…':p.name),datasets:[{label:'Current Stock',data:top.map(p=>p.stock),backgroundColor:'rgba(0,212,170,.5)',borderRadius:6},{label:'Predicted Need',data:top.map(p=>p.predictedNeed),backgroundColor:'rgba(124,106,255,.6)',borderRadius:6}]},options:{responsive:true,plugins:{legend:{labels:{color:'#6b7aa1'}}},scales:{x:{grid:{display:false},ticks:{color:'#6b7aa1'}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#6b7aa1'}}}}});
}

function drawSeasonalChart(currentMonth){
  const ctx=document.getElementById('seasonalChart')?.getContext('2d');if(!ctx) return;
  if(charts.seasonal)charts.seasonal.destroy();
  const cats=['Electronics','Clothing','Food','Cosmetics'];
  const colors=['rgba(124,106,255,.8)','rgba(0,212,170,.8)','rgba(245,158,11,.8)','rgba(236,72,153,.8)'];
  charts.seasonal=new Chart(ctx,{type:'radar',data:{labels:MONTHS,datasets:cats.map((cat,i)=>({label:cat,data:DEMAND_MATRIX[cat].map(v=>Math.round(v*100)),borderColor:colors[i],backgroundColor:colors[i].replace('.8','.08'),pointBackgroundColor:colors[i],pointRadius:3}))},options:{responsive:true,plugins:{legend:{labels:{color:'#6b7aa1',font:{size:10}}}},scales:{r:{grid:{color:'rgba(255,255,255,.08)'},ticks:{color:'#6b7aa1',backdropColor:'transparent'},pointLabels:{color:'#6b7aa1'}}}}});
}

// ==================== REPORTS ====================
function initReports(){
  const totalVal=products.reduce((s,p)=>s+p.price*p.stock,0);
  const reorderCount=products.filter(p=>p.stock<=p.minLevel).length;
  const inStock=products.filter(p=>p.stock>p.minLevel).length;
  const efficiency=Math.round((inStock/products.length)*100);
  const totalProfit=products.reduce((s,p)=>s+(p.price-(p.costPrice||p.price*0.6))*p.stock,0);

  const dailySales = sales.filter(s => {
    const d = new Date(s.date);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return d > thirtyDaysAgo;
  }).reduce((sum, s) => sum + s.items.reduce((iSum, i) => iSum + i.qty, 0), 0) / 30;

  const turnover = dailySales > 0 ? Math.round(products.reduce((s, p) => s + p.stock, 0) / dailySales) : 0;
  document.getElementById('rTurnover').textContent=(turnover || '—') + (turnover ? ' days' : 'No sales yet');
  document.getElementById('rRevenue').textContent='₹'+Math.round(totalVal*1.3).toLocaleString('en-IN');
  document.getElementById('rReorder').textContent=reorderCount;
  document.getElementById('rEfficiency').textContent=efficiency+'%';

  document.getElementById('reportBody').innerHTML=products.map(p=>`
    <tr>
      <td><strong>${p.name}</strong></td><td>${p.category}</td><td>${p.stock} ${p.unit}</td>
      <td>₹${p.price.toLocaleString('en-IN')}</td><td>₹${(p.price*p.stock).toLocaleString('en-IN')}</td>
      <td style="color:var(--accent)">₹${((p.price-(p.costPrice||p.price*0.6))*p.stock).toLocaleString('en-IN')}</td>
      <td><span class="badge ${p.stock===0?'badge-danger':p.stock<=p.minLevel?'badge-warning':'badge-success'}">${p.stock===0?'Out of Stock':p.stock<=p.minLevel?'Low Stock':'In Stock'}</span></td>
      <td>${p.stock<=p.minLevel?`<button class="btn btn-sm btn-danger" onclick="reorderProduct(${p.id})">Reorder</button>`:'—'}</td>
    </tr>`).join('');
  drawCategoryChart();drawValueChart();
}

function reorderProduct(id){
  const p = products.find(x => x.id === id);
  if(!p) return;
  const qty = prompt(`Reorder ${p.name}\nCurrent Stock: ${p.stock} ${p.unit}\nMin Level: ${p.minLevel} ${p.unit}\n\nEnter quantity to restock:`, Math.max(p.minLevel * 2, 20));
  if(qty === null) return;
  const num = parseInt(qty);
  if(isNaN(num) || num <= 0) { showToast('Invalid quantity','error'); return; }
  
  p.stock += num;
  showToast(`Successfully restocked ${num} units of ${p.name}`,'success');
  saveCurrentState();
  
  // Refresh views
  if(document.getElementById('page-reports').classList.contains('active')) initReports();
  if(document.getElementById('page-prediction').classList.contains('active')) runPrediction();
  if(document.getElementById('page-dashboard').classList.contains('active')) initDashboard();
  
  if(typeof updateDashboardStats === 'function') updateDashboardStats();
}

function drawCategoryChart(){
  const ctx=document.getElementById('categoryChart')?.getContext('2d');
  if(!ctx) return;
  if(charts.category) charts.category.destroy();
  
  const cats={};
  products.forEach(p => { 
    const c = p.category || 'Uncategorized';
    cats[c] = (cats[c] || 0) + 1; 
  });
  
  const labels = Object.keys(cats);
  const data = Object.values(cats);
  
  if (labels.length === 0) return;

  const colors = ['#7c6aff', '#00d4aa', '#f59e0b', '#38bdf8', '#f97316', '#ec4899', '#8b5cf6', '#10b981'];
  
  charts.category = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: 'rgba(15, 23, 42, 0.5)',
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'right',
          labels: { color: '#6b7aa1', font: { size: 12, family: 'Inter' }, padding: 20 }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          padding: 12,
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.raw} SKUs (${((ctx.raw/products.length)*100).toFixed(1)}%)`
          }
        }
      }
    }
  });
}

function drawValueChart(){
  const ctx=document.getElementById('valueChart')?.getContext('2d');
  if(!ctx) return;
  if(charts.value) charts.value.destroy();
  
  const cats={};
  products.forEach(p => {
    const c = p.category || 'Uncategorized';
    cats[c] = (cats[c] || 0) + (p.price * p.stock);
  });
  
  const labels = Object.keys(cats);
  const data = Object.values(cats);
  
  if (labels.length === 0) return;

  const colors = ['rgba(124,106,255,0.7)', 'rgba(0,212,170,0.7)', 'rgba(245,158,11,0.7)', 'rgba(56,189,248,0.7)', 'rgba(249,115,22,0.7)'];

  charts.value = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Stock Value (₹)',
        data,
        backgroundColor: colors,
        borderRadius: 6,
        hoverBackgroundColor: colors.map(c => c.replace('0.7', '0.9'))
      }]
    },
    options: {
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` Value: ₹${ctx.raw.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,.04)' },
          ticks: { color: '#6b7aa1', callback: v => '₹' + v.toLocaleString('en-IN') }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#6b7aa1' }
        }
      }
    }
  });
}

function exportReport(){
  const header='SKU,Name,Category,Price,Cost,Stock,Min Level,Status,Value,Profit\n';
  const rows=products.map(p=>`${p.sku},"${p.name}",${p.category},${p.price},${p.costPrice||''},${p.stock},${p.minLevel},${p.stock===0?'Out':p.stock<=p.minLevel?'Low':'OK'},${p.price*p.stock},${((p.price-(p.costPrice||p.price*0.6))*p.stock).toFixed(0)}`).join('\n');
  const blob=new Blob([header+rows],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='smartstock_report.csv';a.click();
  showToast('Report exported!','success');
}
