// ==================== QUOTATION BUILDER ====================
function searchQuoteProducts(val){
  const dd=document.getElementById('quoteSearchDropdown');
  if(!val.trim()){dd.classList.remove('open');return;}
  const res=products.filter(p=>p.name.toLowerCase().includes(val.toLowerCase())).slice(0,6);
  dd.innerHTML=res.map(p=>`<div class="search-opt" onclick="addToQuote(${p.id})"><span>${p.name}</span><span style="color:var(--text-muted)">₹${p.price}</span></div>`).join('');
  dd.classList.toggle('open',res.length>0);
}
function addToQuote(id){
  const p=products.find(x=>x.id===id);if(!p) return;
  const ex=quoteItems.find(x=>x.id===id);
  if(ex)ex.qty++;else quoteItems.push({id:p.id,name:p.name,price:p.price,qty:1,unit:p.unit});
  document.getElementById('quoteProductSearch').value='';
  document.getElementById('quoteSearchDropdown').classList.remove('open');
  renderQuoteItems();
}
function renderQuoteItems(){
  const c=document.getElementById('quoteItems'),t=document.getElementById('quoteTotals');
  if(!quoteItems.length){c.innerHTML='<div class="empty-quote">No items added</div>';t.style.display='none';return;}
  c.innerHTML=quoteItems.map((item,i)=>`<div class="quote-item-row"><div class="qi-name">${item.name}</div><input type="number" value="${item.qty}" min="1" onchange="updateQty(${i},this.value)"/><span style="font-size:.78rem;color:var(--text-muted)">@ ₹${item.price}</span><div class="qi-total">₹${(item.price*item.qty).toLocaleString('en-IN')}</div><button class="qi-remove" onclick="removeQuoteItem(${i})">✕</button></div>`).join('');
  t.style.display='block';recalcQuote();
}
function updateQty(i,v){quoteItems[i].qty=Math.max(1,parseInt(v)||1);renderQuoteItems();}
function removeQuoteItem(i){quoteItems.splice(i,1);renderQuoteItems();}
function recalcQuote(){
  const sub=quoteItems.reduce((s,i)=>s+i.price*i.qty,0);
  const gst=sub*.18;const disc=parseFloat(document.getElementById('discountPct').value)||0;
  const discAmt=sub*(disc/100);const grand=sub+gst-discAmt;
  document.getElementById('quoteSubtotal').textContent='₹'+sub.toLocaleString('en-IN');
  document.getElementById('quoteGST').textContent='₹'+gst.toLocaleString('en-IN');
  document.getElementById('quoteGrandTotal').textContent='₹'+grand.toLocaleString('en-IN');
}
async function generateQuotation(){
  const client=document.getElementById('clientName').value.trim();
  if(!client){showToast('Enter client name','error');return;}
  if(!quoteItems.length){showToast('Add products','error');return;}
  const sub=quoteItems.reduce((s,i)=>s+i.price*i.qty,0);
  const gst=sub*.18;const disc=parseFloat(document.getElementById('discountPct').value)||0;
  const discAmt=sub*(disc/100);const grand=sub+gst-discAmt;
  const q={id:'QT-'+nextQuoteId++,client,email:document.getElementById('clientEmail').value,validity:document.getElementById('quoteValidity').value,items:[...quoteItems],sub,gst,disc,discAmt,grand,notes:document.getElementById('quoteNotes').value,date:new Date().toLocaleDateString('en-IN'),status:'pending'};
  quotations.unshift(q);showQuotePreview(q);clearQuote();renderQuoteList();
  await saveCurrentState();showToast('Quotation generated!','success');
}
function clearQuote(){quoteItems=[];['clientName','clientEmail','quoteNotes'].forEach(id=>document.getElementById(id).value='');document.getElementById('discountPct').value=0;renderQuoteItems();}
function renderQuoteList(){
  const el=document.getElementById('quotationList');
  if(!quotations.length){el.innerHTML='<div style="color:var(--text-muted);text-align:center;padding:20px;font-size:.84rem">No quotations yet</div>';return;}
  el.innerHTML=quotations.map(q=>`<div class="quote-card" onclick="showQuotePreview(quotations.find(x=>x.id==='${q.id}'))"><div class="quote-card-header"><div><div class="quote-card-id">${q.id} · ${q.date}</div><div class="quote-card-client">${q.client}</div></div><div style="text-align:right"><div class="quote-card-amount">₹${q.grand.toLocaleString('en-IN')}</div><span class="badge ${q.status==='pending'?'badge-warning':'badge-success'}">${q.status}</span></div></div><div class="quote-card-date">${q.items.length} item(s) · Valid ${q.validity} days</div></div>`).join('');
}
function showQuotePreview(q){
  if(!q) return;
  document.getElementById('quotePreviewContent').innerHTML=`<div class="quote-preview"><div class="qp-header"><div><div class="qp-brand">${adminData.businessName}</div><div style="font-size:.78rem;color:var(--text-muted)">Business Quotation</div></div><div style="text-align:right"><div class="qp-id">${q.id}</div><div style="font-size:.82rem">Date: ${q.date}</div><div style="font-size:.82rem">Valid: ${q.validity} days</div></div></div><div class="qp-section"><h3>Bill To</h3><div><strong>${q.client}</strong></div><div style="color:var(--text-muted);font-size:.82rem">${q.email||'—'}</div></div><table class="qp-table"><thead><tr><th>#</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>${q.items.map((item,i)=>`<tr><td>${i+1}</td><td>${item.name}</td><td>${item.qty} ${item.unit}</td><td>₹${item.price.toLocaleString('en-IN')}</td><td>₹${(item.price*item.qty).toLocaleString('en-IN')}</td></tr>`).join('')}</tbody></table><div class="qp-totals"><div class="qp-total-row"><span>Subtotal</span><span>₹${q.sub.toLocaleString('en-IN')}</span></div><div class="qp-total-row"><span>GST (18%)</span><span>₹${q.gst.toLocaleString('en-IN')}</span></div>${q.disc?`<div class="qp-total-row"><span>Discount (${q.disc}%)</span><span>-₹${q.discAmt.toLocaleString('en-IN')}</span></div>`:''}<div class="qp-total-row qp-grand"><span>Grand Total</span><span>₹${q.grand.toLocaleString('en-IN')}</span></div></div>${q.notes?`<div class="qp-section" style="margin-top:14px"><h3>Notes</h3><p style="font-size:.84rem;color:var(--text-muted)">${q.notes}</p></div>`:''}</div>`;
  document.getElementById('quotePreviewModal').classList.add('active');
}
function printQuote(){window.print();}

// ==================== SUPPLIER QUOTATION ANALYZER ====================
function analyzeSupplierQuotations(){
  const product=document.getElementById('analyzerProduct')?.value;
  if(!product){showToast('Select a product to analyze','error');return;}
  const p=products.find(x=>x.name===product||x.id==product);
  if(!p) return;
  // Simulate supplier quotations
  const quotes=suppliers.map(s=>({
    supplier:s.name,rating:s.rating,delivery:s.avgDelivery,
    unitPrice:Math.round(p.costPrice*(0.85+Math.random()*0.35)),
    moq:Math.floor(5+Math.random()*20)*5,
    total:0
  }));
  quotes.forEach(q=>q.total=q.unitPrice*Math.max(q.moq,p.minLevel));
  quotes.sort((a,b)=>a.unitPrice-b.unitPrice);
  quotes[0].best=true;
  const el=document.getElementById('analyzerResults');
  if(!el) return;
  el.innerHTML=`<div class="supplier-grid">${quotes.map(q=>`
    <div class="supplier-card ${q.best?'best':''}">
      ${q.best?'<span class="badge badge-accent" style="margin-bottom:8px">Best Value</span>':''}
      <div class="supplier-name">${q.supplier}</div>
      <div class="supplier-meta">⭐ ${q.rating} · ${q.delivery} day delivery</div>
      <div class="supplier-price">₹${q.unitPrice}/unit</div>
      <div style="font-size:.82rem;color:var(--text-muted)">MOQ: ${q.moq} units · Total: ₹${q.total.toLocaleString('en-IN')}</div>
      <div style="margin-top:8px;font-size:.78rem;color:${q.unitPrice<=p.costPrice?'var(--success)':'var(--danger)'}">${q.unitPrice<=p.costPrice?'✓ Below current cost':'⚠ Above current cost (₹'+p.costPrice+')'}</div>
    </div>`).join('')}</div>`;
}

// ==================== SUPPLIERS ====================
function renderSuppliers(){
  const el=document.getElementById('suppliersBody');
  if(!el) return;
  el.innerHTML=suppliers.map(s=>`<tr>
    <td><code style="font-size:.76rem;color:var(--text-muted)">${s.id}</code></td>
    <td><strong>${s.name}</strong></td>
    <td style="font-size:.82rem">${s.email}</td>
    <td>${s.phone}</td>
    <td>⭐ ${s.rating}</td>
    <td>${s.totalOrders}</td>
    <td>${s.avgDelivery} days</td>
    <td>${s.categories.map(c=>`<span class="badge badge-info">${c}</span>`).join(' ')}</td>
  </tr>`).join('');
}
