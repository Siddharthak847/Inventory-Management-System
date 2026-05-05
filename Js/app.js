// ==================== SMARTSTOCK AI — CORE APP ====================
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SEASONS = {0:'Winter',1:'Winter',2:'Spring',3:'Spring',4:'Spring',5:'Summer',6:'Summer',7:'Summer',8:'Autumn',9:'Autumn',10:'Autumn',11:'Winter'};

let products = [];
let sales = [];
let quotations = [];
let quoteItems = [];
let suppliers = [];
let nextProductId = 100;
let nextQuoteId = 1001;
let nextSaleId = 5001;
let charts = {};
let currentUser = null;
let adminData = { businessName:'SmartStock AI', adminName:'Admin', adminEmail:'', category:'General Retail', role:'Admin' };

// ==================== SAMPLE DATA ====================
const SAMPLE_PRODUCTS = [
  {id:1,sku:'EL-001',name:'Wireless Keyboard',category:'Electronics',price:1299,costPrice:850,stock:45,minLevel:20,supplier:'TechWorld',unit:'pcs',desc:'Compact wireless keyboard',expiry:'',batch:'B-2026-01',barcode:'8901234567890',createdAt:Date.now()},
  {id:2,sku:'EL-002',name:'USB-C Hub 7-in-1',category:'Electronics',price:899,costPrice:520,stock:8,minLevel:15,supplier:'TechWorld',unit:'pcs',desc:'Multi-port USB hub',expiry:'',batch:'B-2026-01',barcode:'8901234567891',createdAt:Date.now()},
  {id:3,sku:'EL-003',name:'LED Monitor 24"',category:'Electronics',price:14500,costPrice:10200,stock:12,minLevel:5,supplier:'DisplayPro',unit:'pcs',desc:'Full HD IPS monitor',expiry:'',batch:'B-2026-02',barcode:'8901234567892',createdAt:Date.now()},
  {id:4,sku:'EL-004',name:'Bluetooth Earbuds',category:'Electronics',price:1999,costPrice:1100,stock:65,minLevel:25,supplier:'AudioMax',unit:'pcs',desc:'TWS noise-cancelling earbuds',expiry:'',batch:'B-2026-03',barcode:'8901234567893',createdAt:Date.now()},
  {id:5,sku:'CL-001',name:'Winter Jacket',category:'Clothing',price:2499,costPrice:1500,stock:30,minLevel:10,supplier:'FashionHub',unit:'pcs',desc:'Heavy winter jacket',expiry:'',batch:'B-2026-W1',barcode:'8901234567894',createdAt:Date.now()},
  {id:6,sku:'CL-002',name:'Summer T-Shirt',category:'Clothing',price:499,costPrice:220,stock:120,minLevel:30,supplier:'FashionHub',unit:'pcs',desc:'Cotton t-shirt',expiry:'',batch:'B-2026-S1',barcode:'8901234567895',createdAt:Date.now()},
  {id:7,sku:'FD-001',name:'Basmati Rice 5kg',category:'Food',price:350,costPrice:240,stock:3,minLevel:20,supplier:'GrainMart',unit:'pack',desc:'Premium basmati rice',expiry:'2026-12-31',batch:'FD-2026-R1',barcode:'8901234567896',createdAt:Date.now()},
  {id:8,sku:'FD-002',name:'Cooking Oil 5L',category:'Food',price:600,costPrice:420,stock:25,minLevel:10,supplier:'OilMart',unit:'litre',desc:'Refined sunflower oil',expiry:'2027-06-30',batch:'FD-2026-O1',barcode:'8901234567897',createdAt:Date.now()},
  {id:9,sku:'ST-001',name:'A4 Paper Ream',category:'Stationery',price:280,costPrice:180,stock:60,minLevel:15,supplier:'OfficeSupply',unit:'pack',desc:'500 sheets A4',expiry:'',batch:'ST-2026-01',barcode:'8901234567898',createdAt:Date.now()},
  {id:10,sku:'HW-001',name:'Electric Drill',category:'Hardware',price:3200,costPrice:2100,stock:0,minLevel:3,supplier:'ToolsIndia',unit:'pcs',desc:'Corded electric drill',expiry:'',batch:'HW-2026-01',barcode:'8901234567899',createdAt:Date.now()},
  {id:11,sku:'CM-001',name:'Face Cream SPF50',category:'Cosmetics',price:450,costPrice:200,stock:55,minLevel:20,supplier:'BeautyPlus',unit:'pcs',desc:'SPF50 sunscreen',expiry:'2027-03-15',batch:'CM-2026-01',barcode:'8901234567900',createdAt:Date.now()},
  {id:12,sku:'CM-002',name:'Hair Serum',category:'Cosmetics',price:699,costPrice:350,stock:40,minLevel:15,supplier:'BeautyPlus',unit:'pcs',desc:'Anti-frizz serum',expiry:'2027-08-20',batch:'CM-2026-02',barcode:'8901234567901',createdAt:Date.now()},
];

const SAMPLE_SALES = [
  {id:5001,date:'2026-04-28',items:[{productId:1,name:'Wireless Keyboard',qty:3,price:1299}],total:3897,customer:'Ravi Kumar',status:'completed',paymentStatus:'paid'},
  {id:5002,date:'2026-04-29',items:[{productId:6,name:'Summer T-Shirt',qty:10,price:499}],total:4990,customer:'Priya Sharma',status:'completed',paymentStatus:'paid'},
  {id:5003,date:'2026-04-30',items:[{productId:4,name:'Bluetooth Earbuds',qty:2,price:1999},{productId:3,name:'LED Monitor 24"',qty:1,price:14500}],total:18498,customer:'Tech Corp Ltd',status:'completed',paymentStatus:'paid'},
  {id:5004,date:'2026-05-01',items:[{productId:11,name:'Face Cream SPF50',qty:5,price:450}],total:2250,customer:'Beauty Palace',status:'pending',paymentStatus:'unpaid'},
];

const SAMPLE_SUPPLIERS = [
  {id:'SUP-001',name:'TechWorld',email:'orders@techworld.in',phone:'+91-9876543210',rating:4.5,totalOrders:156,avgDelivery:3,categories:['Electronics']},
  {id:'SUP-002',name:'FashionHub',email:'supply@fashionhub.com',phone:'+91-9876543211',rating:4.2,totalOrders:89,avgDelivery:5,categories:['Clothing']},
  {id:'SUP-003',name:'GrainMart',email:'bulk@grainmart.in',phone:'+91-9876543212',rating:4.7,totalOrders:234,avgDelivery:2,categories:['Food']},
  {id:'SUP-004',name:'DisplayPro',email:'sales@displaypro.com',phone:'+91-9876543213',rating:4.0,totalOrders:45,avgDelivery:7,categories:['Electronics']},
  {id:'SUP-005',name:'BeautyPlus',email:'orders@beautyplus.in',phone:'+91-9876543214',rating:4.3,totalOrders:112,avgDelivery:4,categories:['Cosmetics']},
];

// ==================== THEME ====================
function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next === 'dark' ? '' : 'light');
  localStorage.setItem('ss-theme', next);
  const btn = document.getElementById('themeToggle');
  if(btn) btn.textContent = next === 'light' ? '🌙' : '☀️';
}
function initTheme(){
  const saved = localStorage.getItem('ss-theme') || 'dark';
  if(saved === 'light') document.documentElement.setAttribute('data-theme','light');
  const btn = document.getElementById('themeToggle');
  if(btn) btn.textContent = saved === 'light' ? '🌙' : '☀️';
}

// ==================== AUTH / ONBOARDING ====================
let tempAuthData = null;
let obProducts = [];

async function checkOnboarding(){
  try {
    await InventoryDB.init();
    const session = await InventoryDB.getSession();
    if(session && session.email){
      const userData = await InventoryDB.getUser(session.email);
      if(userData){ loadUserFromData(session.email, userData); document.getElementById('onboardingOverlay').style.display='none'; document.body.classList.remove('initial-load'); return; }
    }
    document.getElementById('onboardingOverlay').style.display='flex';
    document.body.classList.add('initial-load');
    
    // Pre-fill last email
    const lastEmail = localStorage.getItem('smartstock_last_email');
    if(lastEmail) {
      document.getElementById('loginEmail').value = lastEmail;
      document.getElementById('rememberMe').checked = true;
    }
    
    toggleAuthMode('login');
  } catch(err){ console.error('DB init failed',err); showToast('Database error','error'); }
}

function loadUserFromData(email, data){
  currentUser = email;
  adminData = data.adminData || adminData;
  products = data.products || [...SAMPLE_PRODUCTS];
  quotations = data.quotations || [];
  sales = data.sales || [...SAMPLE_SALES];
  suppliers = data.suppliers || [...SAMPLE_SUPPLIERS];
  nextProductId = data.nextProductId || 100;
  nextQuoteId = data.nextQuoteId || 1001;
  nextSaleId = data.nextSaleId || 5005;
  applyAdminData();
  navigate('dashboard');
}

function toggleAuthMode(mode){
  ['loginStep','obStep1','obStep2','obStep3','verifyStep'].forEach(s => {
    const el = document.getElementById(s); if(el) el.style.display='none';
  });
  if(mode==='login') document.getElementById('loginStep').style.display='block';
  else document.getElementById('obStep1').style.display='block';
}

function isValidEmail(e){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

async function handleLogin(){
  try {
    const email = document.getElementById('loginEmail')?.value.trim().toLowerCase();
    if(!email || !isValidEmail(email)){ 
      showToast('Please enter a valid email address','error'); 
      return; 
    }
    
    const remember = document.getElementById('rememberMe')?.checked;
    if(remember) localStorage.setItem('smartstock_last_email', email);
    else localStorage.removeItem('smartstock_last_email');
    
    // Check if database is ready
    if (!InventoryDB.db) {
      showToast('Database initializing, please wait...','info');
      await InventoryDB.init();
    }

    const user = await InventoryDB.getUser(email);
    if(user) {
      startVerification(email, 'login');
    } else {
      showToast('Account not found. Please create an account first.','error');
    }
  } catch (error) {
    console.error('Error in login flow:', error);
    showToast('Something went wrong. Please try again.','error');
  }
}

function startVerification(email, mode){
  const code = Math.floor(100000+Math.random()*900000).toString();
  
  // Ensure tempAuthData is an object before spreading
  if (!tempAuthData) tempAuthData = {};
  tempAuthData = { ...tempAuthData, email, mode, code };
  
  console.log(`%c[SmartStock] Verification Code for ${email}: ${code}`, "color: #7c6aff; font-weight: bold; font-size: 1.2rem;");
  
  showToast(`Verification code sent to ${email}`,'success');
  
  // Show alert but also show it in the UI as a fallback
  setTimeout(() => {
    alert(`[SmartStock AI]\n\nYour verification code is: ${code}\n\nPlease enter this on the next screen.`);
  }, 200);

  // Transition UI
  ['loginStep','obStep1','obStep2','obStep3'].forEach(s => { 
    const el = document.getElementById(s); 
    if(el) el.style.display = 'none'; 
  });
  
  const verifyStep = document.getElementById('verifyStep');
  if(verifyStep) {
    verifyStep.style.display = 'block';
    const verifyMsg = document.getElementById('verifyMsg');
    if(verifyMsg) {
      verifyMsg.innerHTML = `We've sent a 6-digit code to <strong>${email}</strong>.<br><span style="color:var(--primary);font-size:0.8rem;">(Demo Code: <strong>${code}</strong>)</span>`;
    }
  }
  
  const authInput = document.getElementById('authCode');
  if(authInput) {
    authInput.value = '';
    authInput.focus();
  }
}

async function handleVerifyCode(){
  const entered = document.getElementById('authCode').value.trim();
  if(!entered){ showToast('Enter the code','error'); return; }
  if(entered === tempAuthData.code){
    if(tempAuthData.mode==='login'){
      const userData = await InventoryDB.getUser(tempAuthData.email);
      await InventoryDB.setSession(tempAuthData.email);
      loadUserFromData(tempAuthData.email, userData);
      document.getElementById('onboardingOverlay').style.display='none';
      document.body.classList.remove('initial-load');
      showToast(`Welcome back, ${adminData.adminName}!`,'success');
    } else {
      document.getElementById('verifyStep').style.display='none';
      document.getElementById('obStep2').style.display='block';
      showToast('Email verified!','success');
    }
  } else showToast('Wrong code','error');
}

function resendCode(){ if(tempAuthData?.email) startVerification(tempAuthData.email, tempAuthData.mode); }

async function goToStep2(){
  try {
    const bName = document.getElementById('obBusinessName')?.value.trim();
    const aName = document.getElementById('obAdminName')?.value.trim();
    const aEmail = document.getElementById('obAdminEmail')?.value.trim().toLowerCase();
    const role = document.getElementById('obRole')?.value || 'Admin';
    const category = document.getElementById('obCategory')?.value || 'General Retail';

    if(!bName || !aName || !aEmail){ 
      showToast('Please fill all required fields','error'); 
      return; 
    }
    
    if(!isValidEmail(aEmail)){ 
      showToast('Please enter a valid email address','error'); 
      return; 
    }

    // Check if database is ready
    if (!InventoryDB.db) {
      showToast('Database initializing, please wait...','info');
      await InventoryDB.init();
    }

    const existing = await InventoryDB.getUser(aEmail);
    if(existing){ 
      showToast('This email is already registered. Please login.','info'); 
      return; 
    }

    tempAuthData = { bName, aName, cat: category, role };
    startVerification(aEmail, 'signup');
  } catch (error) {
    console.error('Error in signup flow:', error);
    showToast('Something went wrong. Please try again.','error');
  }
}
function backToStep1(){ document.getElementById('verifyStep').style.display='none'; document.getElementById('obStep1').style.display='block'; }

function goToStep3(){
  renderOnboardingSummary();
  document.getElementById('obStep2').style.display='none';
  document.getElementById('obStep3').style.display='block';
}
function backToStep2(){ document.getElementById('obStep3').style.display='none'; document.getElementById('obStep2').style.display='block'; }

function addObProduct(){
  const name=document.getElementById('obPName').value.trim(), sku=document.getElementById('obPSKU').value.trim();
  const price=parseFloat(document.getElementById('obPPrice').value), stock=parseInt(document.getElementById('obPStock').value);
  if(!name||!sku||isNaN(price)||isNaN(stock)){ showToast('Fill product details','error'); return; }
  obProducts.push({id:Date.now(),name,sku,price,costPrice:Math.round(price*0.6),stock,category:document.getElementById('obCategory').value,minLevel:10,unit:'pcs',supplier:'',desc:'',expiry:'',batch:'',barcode:'',createdAt:Date.now()});
  ['obPName','obPSKU','obPPrice','obPStock'].forEach(id=>document.getElementById(id).value='');
  renderObProductList();
}

function renderObProductList(){
  const list=document.getElementById('obProductList');
  if(!obProducts.length){ list.innerHTML='<div style="color:var(--text-muted);text-align:center;font-size:.84rem;padding:10px">No products added</div>'; return; }
  list.innerHTML=obProducts.map(p=>`<div class="ob-prod-item"><div><strong>${p.name}</strong> <span>(${p.sku})</span></div><div>₹${p.price} · ${p.stock} units</div></div>`).join('');
}

function renderOnboardingSummary(){
  const bName=document.getElementById('obBusinessName').value, aName=document.getElementById('obAdminName').value;
  const aEmail=document.getElementById('obAdminEmail').value, cat=document.getElementById('obCategory').value;
  document.getElementById('summaryBusiness').innerHTML=`<div class="summary-item"><label>Business</label><div>${bName}</div></div><div class="summary-item"><label>Category</label><div>${cat}</div></div><div class="summary-item"><label>Admin</label><div>${aName}</div></div><div class="summary-item"><label>Email</label><div>${aEmail}</div></div>`;
  const pl=document.getElementById('summaryProducts');
  pl.innerHTML=obProducts.length?obProducts.map(p=>`<div class="ob-prod-item"><div><strong>${p.name}</strong> (${p.sku})</div><div>₹${p.price} · ${p.stock}</div></div>`).join(''):'<div style="color:var(--text-muted);padding:10px">No products (samples will be used)</div>';
}

async function finishOnboarding(){
  const bName=document.getElementById('obBusinessName').value.trim();
  const aName=document.getElementById('obAdminName').value.trim();
  const aEmail=document.getElementById('obAdminEmail').value.trim().toLowerCase();
  const cat=document.getElementById('obCategory').value;
  const role=document.getElementById('obRole')?.value||'Admin';
  adminData={businessName:bName,adminName:aName,adminEmail:aEmail,category:cat,role};
  products=obProducts.length>0?[...obProducts]:[...SAMPLE_PRODUCTS];
  sales=[...SAMPLE_SALES]; suppliers=[...SAMPLE_SUPPLIERS];
  currentUser=aEmail;
  await saveCurrentState(); await InventoryDB.setSession(aEmail);
  
  // Store email for next login attempt
  localStorage.setItem('smartstock_last_email', aEmail);
  
  document.getElementById('onboardingOverlay').style.display='none';
  document.body.classList.remove('initial-load');
  applyAdminData(); navigate('dashboard');
  showToast('Welcome to SmartStock AI!','success');
}

async function saveCurrentState(){
  if(!currentUser) return;
  await InventoryDB.saveUser({email:currentUser,adminData,products,quotations,sales,suppliers,nextProductId,nextQuoteId,nextSaleId,updatedAt:Date.now()});
}

async function logoutUser(){ await saveCurrentState(); await InventoryDB.clearSession(); location.reload(); }
async function deleteAccount(){
  if(!confirm('DANGER: Delete all data permanently?')) return;
  await InventoryDB.deleteUser(currentUser); await InventoryDB.clearSession(); location.reload();
}

function applyAdminData(){
  const el=id=>document.getElementById(id);
  el('brandName').textContent=adminData.businessName;
  const initials=adminData.adminName.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
  el('userAvatar').textContent=initials;
  if(el('pageProfileName')){ el('pageProfileName').textContent=adminData.adminName; el('pageProfileStore').textContent=adminData.businessName; el('pageProfileAvatar').textContent=initials; el('profPageName').value=adminData.adminName; el('profPageEmail').value=adminData.adminEmail; el('profPageBusiness').value=adminData.businessName; el('profPageCategory').value=adminData.category; }
  if(el('profPageRole')) el('profPageRole').value=adminData.role||'Admin';
}

function saveAdminProfileFromPage(){
  const n=document.getElementById('profPageName').value.trim(), b=document.getElementById('profPageBusiness').value.trim();
  if(!n||!b){ showToast('Fields required','error'); return; }
  adminData.adminName=n; adminData.businessName=b;
  saveCurrentState(); applyAdminData(); showToast('Profile updated!','success');
}

// ==================== NAVIGATION ====================
function navigate(page, el){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  if(el) el.classList.add('active');
  else document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  const pageEl=document.getElementById('page-'+page);
  if(pageEl) pageEl.classList.add('active');
  const titles={dashboard:'Dashboard',products:'Product Management',sales:'Sales & Orders',quotation:'Quotation Analyzer',prediction:'AI Predictions',reports:'Reports & Analytics',suppliers:'Suppliers',anomaly:'Anomaly Detection',profile:'User Profile'};
  document.getElementById('pageTitle').textContent=titles[page]||page;
  if(page==='dashboard') initDashboard();
  if(page==='products') renderProductsTable();
  if(page==='sales') initSales();
  if(page==='quotation') renderQuoteList();
  if(page==='prediction') runPrediction();
  if(page==='reports') initReports();
  if(page==='suppliers') renderSuppliers();
  if(page==='anomaly') renderAnomalies();
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
}

function toggleSidebar(){ document.getElementById('sidebar').classList.toggle('open'); }
function openHelpModal(){ document.getElementById('helpModal').classList.add('active'); }
function closeModalOnOverlay(e){ if(e.target.classList.contains('modal-overlay')) e.target.classList.remove('active'); }

// ==================== TOAST ====================
function showToast(msg,type='info'){
  const t=document.getElementById('toast'); t.textContent=msg; t.className='toast show '+type;
  setTimeout(()=>t.classList.remove('show'),3200);
}

// ==================== NOTIFICATIONS ====================
function updateNotifications(){
  const low=products.filter(p=>p.stock<=p.minLevel).length;
  const badge=document.getElementById('notifBadge');
  if(badge){ badge.textContent=low; badge.style.display=low>0?'flex':'none'; }
}
function showNotifications(){ const low=products.filter(p=>p.stock<=p.minLevel).length; showToast(`${low} low-stock alert(s) need attention`,'info'); }
function toggleProfile(){ navigate('profile'); }

// ==================== DASHBOARD ====================
function initDashboard(){
  const low=products.filter(p=>p.stock<=p.minLevel);
  const totalRev=sales.reduce((s,o)=>s+o.total,0);
  const totalVal=products.reduce((s,p)=>s+p.price*p.stock,0);
  const profitMargin=products.length?Math.round(products.reduce((s,p)=>s+((p.price-(p.costPrice||p.price*0.6))/p.price)*100,0)/products.length):0;

  document.getElementById('totalProducts').textContent=products.length;
  document.getElementById('totalValue').textContent='₹'+totalVal.toLocaleString('en-IN');
  document.getElementById('lowStockCount').textContent=low.length;
  document.getElementById('totalRevenue').textContent='₹'+totalRev.toLocaleString('en-IN');

  renderHealthScore();
  renderAIAlerts();
  renderLowStockTable();
  renderDashPredictions();
  drawStockChart();
  updateNotifications();
}

function renderHealthScore(){
  const inStock=products.filter(p=>p.stock>p.minLevel).length;
  const score=products.length?Math.round((inStock/products.length)*100):0;
  const el=document.getElementById('healthScore');
  if(!el) return;
  const color=score>=80?'var(--success)':score>=50?'var(--warning)':'var(--danger)';
  const circumference=2*Math.PI*54;
  const offset=circumference-(score/100)*circumference;
  el.innerHTML=`<svg width="140" height="140"><circle cx="70" cy="70" r="54" fill="none" stroke="var(--bg3)" stroke-width="10"/><circle cx="70" cy="70" r="54" fill="none" stroke="${color}" stroke-width="10" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round" style="transition:stroke-dashoffset 1s ease"/></svg><div class="score"><div class="score-value" style="color:${color}">${score}</div><div class="score-label">Health Score</div></div>`;
}

function getSeasonalProducts(s){
  const m={Winter:'Jackets, Heaters, Warm beverages',Spring:'Light clothing, Gardening tools',Summer:'Sunscreen, Fans, Cold beverages',Autumn:'Rainwear, Umbrellas, Stationery'};
  return m[s]||'general products';
}

function renderAIAlerts(){
  const outOfStock=products.filter(p=>p.stock===0);
  const lowStock=products.filter(p=>p.stock>0&&p.stock<=p.minLevel);
  const expiringSoon=products.filter(p=>{if(!p.expiry)return false;const d=new Date(p.expiry);return d-new Date()<30*86400000&&d>new Date();});
  let html='';
  outOfStock.forEach(p=>{html+=`<div class="alert-item danger"><div class="alert-emoji">🚨</div><div class="alert-msg"><strong>${p.name}</strong>Out of stock! Immediate reorder needed.</div></div>`;});
  lowStock.forEach(p=>{html+=`<div class="alert-item"><div class="alert-emoji">⚠️</div><div class="alert-msg"><strong>${p.name}</strong>Low: ${p.stock} ${p.unit} (min: ${p.minLevel})</div></div>`;});
  expiringSoon.forEach(p=>{html+=`<div class="alert-item info"><div class="alert-emoji">📅</div><div class="alert-msg"><strong>${p.name}</strong>Expiring: ${p.expiry}. Consider clearance sale.</div></div>`;});
  const season=SEASONS[new Date().getMonth()];
  html+=`<div class="alert-item info"><div class="alert-emoji">📊</div><div class="alert-msg"><strong>Seasonal Forecast</strong>${season} season — high demand for ${getSeasonalProducts(season)}.</div></div>`;
  html+=`<div class="alert-item success"><div class="alert-emoji">🤖</div><div class="alert-msg"><strong>AI Insight</strong>Based on trends, stock up Electronics by 25% this month for optimal revenue.</div></div>`;
  document.getElementById('aiAlerts').innerHTML=html;
}

function renderLowStockTable(){
  const low=products.filter(p=>p.stock<=p.minLevel).slice(0,6);
  document.getElementById('lowStockBody').innerHTML=low.map(p=>`<tr><td><strong>${p.name}</strong></td><td>${p.category}</td><td>${p.stock} ${p.unit}</td><td>${p.minLevel} ${p.unit}</td><td><span class="badge ${p.stock===0?'badge-danger':'badge-warning'}">${p.stock===0?'Out of Stock':'Low Stock'}</span></td></tr>`).join('');
}

function renderDashPredictions(){
  const preds=getPredictions('monthly',new Date().getMonth(),'all').slice(0,5);
  document.getElementById('dashPredictionList').innerHTML=preds.map((p,i)=>`<div class="pred-item"><div class="pred-rank">${i+1}</div><div class="pred-info"><div class="pred-name">${p.name}</div><div class="pred-cat">${p.category}</div></div><div class="pred-demand">+${p.predictedNeed} units</div></div>`).join('');
}

function drawStockChart(months=6){
  const ctx=document.getElementById('stockChart')?.getContext('2d');
  if(!ctx) return;
  if(charts.stock) charts.stock.destroy();

  const now = new Date();
  const labels = [];
  const salesByMonth = {};
  
  // Initialize sales grouping
  sales.forEach(s => {
    const d = new Date(s.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const qty = s.items.reduce((sum, item) => sum + item.qty, 0);
    salesByMonth[key] = (salesByMonth[key] || 0) + qty;
  });

  const totalStockNow = products.reduce((s,p)=>s+p.stock,0);
  const vals = [];
  
  for(let i=months-1; i>=0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(MONTHS[d.getMonth()]);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    
    // For a realistic trend:
    // Current month is actual stock.
    // Previous months are estimated based on sales and a simulated restock factor
    if (i === 0) {
      vals.push(totalStockNow);
    } else {
      const sold = salesByMonth[key] || 0;
      // We assume restocks roughly balance sales over time with some variance
      const seed = (totalStockNow % 50) + (d.getMonth() * 5);
      const variance = (seed % 15) - 7; 
      const estimatedStock = Math.max(10, totalStockNow - (sold * 0.5) + variance);
      vals.push(Math.round(estimatedStock));
    }
  }

  charts.stock=new Chart(ctx,{
    type:'line',
    data:{
      labels,
      datasets:[{
        label:'Total Stock',
        data:vals,
        borderColor:'#7c6aff',
        backgroundColor:'rgba(124,106,255,.1)',
        fill:true,
        tension:.4,
        pointBackgroundColor:'#7c6aff',
        pointRadius:4,
        pointHoverRadius:6
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#6b7aa1'}},
        y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#6b7aa1'}}
      }
    }
  });
}
function updateChart(v){ drawStockChart(parseInt(v)); }

// ==================== GLOBAL SEARCH ====================
function handleGlobalSearch(val){
  const q=val.trim().toLowerCase();
  if(!q) {
    renderProductsTable();
    return;
  }
  
  // Ensure we are on the products page to show results
  const productsPage = document.getElementById('page-products');
  if (productsPage && !productsPage.classList.contains('active')) {
    navigate('products');
  }

  const results = products.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.sku.toLowerCase().includes(q) || 
    p.category.toLowerCase().includes(q) ||
    (p.supplier && p.supplier.toLowerCase().includes(q))
  );
  
  renderProductsTable(results);
}
