// ==================== PRODUCT MANAGEMENT ====================
function renderProductsTable(list){
  const data=list||products;
  document.getElementById('productsBody').innerHTML=data.map(p=>`
    <tr>
      <td><code style="font-size:.76rem;color:var(--text-muted)">${p.sku}</code></td>
      <td><strong>${p.name}</strong><div style="font-size:.72rem;color:var(--text-muted)">${p.desc||''}</div></td>
      <td><span class="badge badge-info">${p.category}</span></td>
      <td>₹${p.price.toLocaleString('en-IN')}</td>
      <td style="font-size:.78rem;color:var(--text-muted)">₹${(p.costPrice||0).toLocaleString('en-IN')}</td>
      <td>${p.stock} ${p.unit}</td>
      <td>${p.minLevel} ${p.unit}</td>
      <td style="color:var(--text-muted);font-size:.8rem">${p.supplier||'—'}</td>
      <td><span class="badge ${p.stock===0?'badge-danger':p.stock<=p.minLevel?'badge-warning':'badge-success'}">${p.stock===0?'Out of Stock':p.stock<=p.minLevel?'Low Stock':'In Stock'}</span></td>
      <td><div class="action-btns">
        <button class="btn btn-sm btn-outline" onclick="openProductModal(${p.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Del</button>
      </div></td>
    </tr>`).join('');
}

function filterProducts(){
  const cat=document.getElementById('categoryFilter').value;
  const st=document.getElementById('stockFilter').value;
  let list=products;
  if(cat) list=list.filter(p=>p.category===cat);
  if(st==='low') list=list.filter(p=>p.stock>0&&p.stock<=p.minLevel);
  else if(st==='out') list=list.filter(p=>p.stock===0);
  else if(st==='ok') list=list.filter(p=>p.stock>p.minLevel);
  else if(st==='dead') list=list.filter(p=>p.stock>0&&p.stock===p.minLevel&&Math.random()>.5);
  renderProductsTable(list);
}

function openProductModal(id){
  const m=document.getElementById('productModal');
  if(id){
    const p=products.find(x=>x.id===id); if(!p) return;
    document.getElementById('modalTitle').textContent='Edit Product';
    document.getElementById('editProductId').value=id;
    document.getElementById('pName').value=p.name;
    document.getElementById('pSKU').value=p.sku;
    document.getElementById('pCategory').value=p.category;
    document.getElementById('pPrice').value=p.price;
    document.getElementById('pCostPrice').value=p.costPrice||'';
    document.getElementById('pStock').value=p.stock;
    document.getElementById('pMinLevel').value=p.minLevel;
    document.getElementById('pSupplier').value=p.supplier||'';
    document.getElementById('pUnit').value=p.unit||'pcs';
    document.getElementById('pDesc').value=p.desc||'';
    document.getElementById('pExpiry').value=p.expiry||'';
    document.getElementById('pBatch').value=p.batch||'';
    document.getElementById('pBarcode').value=p.barcode||'';
  } else {
    document.getElementById('modalTitle').textContent='Add Product';
    document.getElementById('editProductId').value='';
    ['pName','pSKU','pPrice','pCostPrice','pStock','pMinLevel','pSupplier','pDesc','pExpiry','pBatch','pBarcode'].forEach(id=>document.getElementById(id).value='');
    document.getElementById('pCategory').value='';
    document.getElementById('pUnit').value='pcs';
    document.getElementById('pSKU').value=generateSKU();
    document.getElementById('pBarcode').value=generateBarcode();
  }
  m.classList.add('active');
}

function generateSKU(){
  const cats={Electronics:'EL',Clothing:'CL',Food:'FD',Stationery:'ST',Hardware:'HW',Cosmetics:'CM'};
  const cat=document.getElementById('pCategory')?.value;
  const prefix=cats[cat]||'GN';
  return `${prefix}-${String(nextProductId).padStart(3,'0')}`;
}

function generateBarcode(){ return '890'+Math.floor(1000000000+Math.random()*9000000000); }

function closeProductModal(){ document.getElementById('productModal').classList.remove('active'); }

async function saveProduct(){
  const name=document.getElementById('pName').value.trim();
  const sku=document.getElementById('pSKU').value.trim();
  const cat=document.getElementById('pCategory').value;
  const price=parseFloat(document.getElementById('pPrice').value);
  const costPrice=parseFloat(document.getElementById('pCostPrice').value)||Math.round(price*0.6);
  const stock=parseInt(document.getElementById('pStock').value);
  const minLevel=parseInt(document.getElementById('pMinLevel').value);
  if(!name||!sku||!cat||isNaN(price)||isNaN(stock)||isNaN(minLevel)){showToast('Fill required fields','error');return;}
  const editId=parseInt(document.getElementById('editProductId').value);
  const obj={name,sku,category:cat,price,costPrice,stock,minLevel,supplier:document.getElementById('pSupplier').value.trim(),unit:document.getElementById('pUnit').value,desc:document.getElementById('pDesc').value.trim(),expiry:document.getElementById('pExpiry').value,batch:document.getElementById('pBatch').value.trim(),barcode:document.getElementById('pBarcode').value.trim()};
  if(editId){
    const idx=products.findIndex(p=>p.id===editId);
    products[idx]={...products[idx],...obj};
    showToast('Product updated!','success');
  } else {
    obj.id=nextProductId++; obj.createdAt=Date.now();
    products.push(obj);
    showToast('Product added!','success');
  }
  closeProductModal(); renderProductsTable(); updateDashboardStats(); await saveCurrentState();
}

async function deleteProduct(id){
  if(!confirm('Delete this product?')) return;
  products=products.filter(p=>p.id!==id);
  renderProductsTable(); updateDashboardStats(); await saveCurrentState();
  showToast('Product deleted','info');
}

function updateDashboardStats(){
  const el=id=>document.getElementById(id);
  el('totalProducts').textContent=products.length;
  el('totalValue').textContent='₹'+products.reduce((s,p)=>s+p.price*p.stock,0).toLocaleString('en-IN');
  el('lowStockCount').textContent=products.filter(p=>p.stock<=p.minLevel).length;
  updateNotifications();
}

// ==================== CSV IMPORT/EXPORT ====================
function exportProductsCSV(){
  const header='SKU,Name,Category,Price,Cost Price,Stock,Min Level,Supplier,Unit,Expiry,Batch,Barcode,Status\n';
  const rows=products.map(p=>`${p.sku},"${p.name}",${p.category},${p.price},${p.costPrice||''},${p.stock},${p.minLevel},"${p.supplier||''}",${p.unit},${p.expiry||''},${p.batch||''},${p.barcode||''},${p.stock===0?'Out of Stock':p.stock<=p.minLevel?'Low Stock':'In Stock'}`).join('\n');
  const blob=new Blob([header+rows],{type:'text/csv'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='smartstock_products.csv'; a.click();
  showToast('Products exported!','success');
}

function importProductsCSV(){
  const input=document.createElement('input'); input.type='file'; input.accept='.csv';
  input.onchange=async(e)=>{
    const file=e.target.files[0]; if(!file) return;
    const text=await file.text();
    const lines=text.split('\n').slice(1).filter(l=>l.trim());
    let count=0;
    lines.forEach(line=>{
      const parts=line.split(',');
      if(parts.length>=7){
        products.push({id:nextProductId++,sku:parts[0].trim(),name:parts[1].replace(/"/g,'').trim(),category:parts[2].trim(),price:parseFloat(parts[3])||0,costPrice:parseFloat(parts[4])||0,stock:parseInt(parts[5])||0,minLevel:parseInt(parts[6])||5,supplier:parts[7]?.replace(/"/g,'').trim()||'',unit:parts[8]?.trim()||'pcs',expiry:parts[9]?.trim()||'',batch:parts[10]?.trim()||'',barcode:parts[11]?.trim()||generateBarcode(),desc:'',createdAt:Date.now()});
        count++;
      }
    });
    await saveCurrentState(); renderProductsTable(); updateDashboardStats();
    showToast(`Imported ${count} products!`,'success');
  };
  input.click();
}
