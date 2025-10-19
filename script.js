// LocalStorage keys
const STORAGE_KEYS = { USERS:'chat_demo_users', CURRENT:'chat_demo_current', CHATS:'chat_demo_chats' };

function readJSON(key,fallback){ try{ return JSON.parse(localStorage.getItem(key))||fallback }catch(e){return fallback} }
function writeJSON(key,v){ localStorage.setItem(key,JSON.stringify(v)); }

// Initialize storage
if(!readJSON(STORAGE_KEYS.USERS,null)) writeJSON(STORAGE_KEYS.USERS,{});
if(!readJSON(STORAGE_KEYS.CHATS,null)) writeJSON(STORAGE_KEYS.CHATS,{});

// UI elements
const tabs=document.querySelectorAll('.tab');
const loginView=document.getElementById('loginView');
const registerView=document.getElementById('registerView');
const loginForm=document.getElementById('loginForm');
const registerForm=document.getElementById('registerForm');
const loginMsg=document.getElementById('loginMsg');
const regMsg=document.getElementById('regMsg');
const btnLogout=document.getElementById('btnLogout');
const avatar=document.getElementById('avatar');
const displayName=document.getElementById('displayName');
const displayStatus=document.getElementById('displayStatus');
const composer=document.getElementById('composer');
const msgInput=document.getElementById('msgInput');
const messagesEl=document.getElementById('messages');
const sendBtn=document.getElementById('sendBtn');
const clearAll=document.getElementById('clearAll');
const demoBtn=document.getElementById('demoBtn');

// Tabs
tabs.forEach(t=>t.addEventListener('click',()=>{
  tabs.forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  if(t.dataset.tab==='login'){ loginView.style.display='block'; registerView.style.display='none'; }
  else{ loginView.style.display='none'; registerView.style.display='block'; }
}));

// Helpers
function getUsers(){return readJSON(STORAGE_KEYS.USERS,{});}
function setUsers(u){writeJSON(STORAGE_KEYS.USERS,u);}
function getCurrent(){return readJSON(STORAGE_KEYS.CURRENT,null);}
function setCurrent(u){writeJSON(STORAGE_KEYS.CURRENT,u);}
function clearCurrent(){localStorage.removeItem(STORAGE_KEYS.CURRENT);}
function getChats(){return readJSON(STORAGE_KEYS.CHATS,{});}
function setChats(c){writeJSON(STORAGE_KEYS.CHATS,c);}

// Register
registerForm.addEventListener('submit',e=>{
  e.preventDefault(); regMsg.textContent='';
  const u=document.getElementById('regUser').value.trim();
  const p=document.getElementById('regPass').value;
  const p2=document.getElementById('regPass2').value;
  if(p!==p2){ regMsg.textContent='Passwords do not match'; regMsg.className='error'; return; }
  const users=getUsers();
  if(users[u]){ regMsg.textContent='Username taken'; regMsg.className='error'; return; }
  users[u]={username:u,password:p}; setUsers(users);
  const chats=getChats(); if(!chats[u]) chats[u]=[]; setChats(chats);
  regMsg.textContent='Account created — you can log in now'; regMsg.className='success';
  document.querySelector('.tab[data-tab="login"]').click();
});

// Login
loginForm.addEventListener('submit',e=>{
  e.preventDefault(); loginMsg.textContent='';
  const u=document.getElementById('loginUser').value.trim();
  const p=document.getElementById('loginPass').value;
  const users=getUsers();
  if(!users[u] || users[u].password!==p){ loginMsg.textContent='Invalid username or password'; loginMsg.className='error'; return; }
  setCurrent({username:u});
  loginMsg.textContent='Signed in'; loginMsg.className='success';
  renderForUser(u);
});

// Logout
btnLogout.addEventListener('click',()=>{ clearCurrent(); location.reload(); });

// Send message
sendBtn.addEventListener('click',()=>sendMessageFromInput());
msgInput.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); sendMessageFromInput(); } });

function sendMessageFromInput(){
  const text=msgInput.value.trim();
  if(!text) return;
  const user=getCurrent();
  if(!user) return;
  addMessage(user.username,text,true);
  msgInput.value='';
}

// Add message
function addMessage(username,text,fromMe){
  const chats=getChats();
  if(!chats[username]) chats[username]=[];
  const item={id:Date.now()+Math.random().toString(36).slice(2,8),text,ts:Date.now(),fromMe};
  chats[username].push(item); setChats(chats);
  renderMessagesFor(username);
  if(fromMe){
    setTimeout(()=>{ chats[username].push({id:Date.now(),text:`Auto-reply: ${text}`,ts:Date.now(),fromMe:false}); setChats(chats); renderMessagesFor(username); },700); }
}

// Render messages
function renderMessagesFor(username){
  const chats=getChats(); const msgs=chats[username]||[];
  messagesEl.innerHTML='';
  msgs.forEach(m=>{
    const div=document.createElement('div'); div.className='bubble '+(m.fromMe?'me':'them');
    div.innerHTML=`<div>${escapeHtml(m.text)}</div><div class="meta">${new Date(m.ts).toLocaleTimeString()}</div>`;
    messagesEl.appendChild(div);
  });
  messagesEl.scrollTop=messagesEl.scrollHeight;
}

function escapeHtml(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');}

function renderForUser(username){
  avatar.textContent=username[0].toUpperCase();
  displayName.textContent=username;
  displayStatus.textContent='Online';
  btnLogout.style.display='inline-block';
  composer.style.display='flex';
  document.getElementById('authPanel').style.display='none';
  renderMessagesFor(username);
}

// Demo buttons
clearAll.addEventListener('click',()=>{
  if(!confirm('Clear all data?')) return;
  localStorage.removeItem(STORAGE_KEYS.USERS);
  localStorage.removeItem(STORAGE_KEYS.CHATS);
  localStorage.removeItem(STORAGE_KEYS.CURRENT);
  location.reload();
});

demoBtn.addEventListener('click',()=>{
  const users=getUsers(); users['alice']={username:'alice',password:'alice123'}; users['bob']={username:'bob',password:'bob123'}; setUsers(users);
  const chats=getChats(); chats['alice']=[{id:1,text:'Hi Alice',ts:Date.now(),fromMe:false}]; chats['bob']=[{id:1,text:'Hi Bob',ts:Date.now(),fromMe:false}]; setChats(chats);
  alert('Demo accounts created: alice/alice123 and bob/bob123.');
});

// Auto-login if session
(function(){const cur=getCurrent(); if(cur && cur.username) renderForUser(cur.username);})();
