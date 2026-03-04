import { useState, useEffect, useCallback, useRef } from "react";
import { ethers } from "ethers";

// ─── CHAINS (RPC publics) ─────────────────────────────────────────────────────
const CHAINS = {
  ethereum: {
    id:1, key:"ethereum", name:"Ethereum", symbol:"ETH", decimals:18,
    color:"#627EEA", gradient:"linear-gradient(135deg,#627EEA,#3B4FC8)", icon:"⟠",
    rpcs:["https://eth.llamarpc.com","https://rpc.ankr.com/eth"],
    explorer:"https://etherscan.io", cgId:"ethereum",
    wToken:"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    tokens:[
      { symbol:"USDT", address:"0xdac17f958d2ee523a2206206994597c13d831ec7", decimals:6,  cgId:"tether" },
      { symbol:"USDC", address:"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", decimals:6,  cgId:"usd-coin" },
      { symbol:"WBTC", address:"0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", decimals:8,  cgId:"wrapped-bitcoin" },
      { symbol:"DAI",  address:"0x6b175474e89094c44da98b954eedeac495271d0f", decimals:18, cgId:"dai" },
    ]
  },
  bnb: {
    id:56, key:"bnb", name:"BNB Chain", symbol:"BNB", decimals:18,
    color:"#F3BA2F", gradient:"linear-gradient(135deg,#F3BA2F,#D4920A)", icon:"⬡",
    rpcs:["https://bsc-dataseed.binance.org","https://bsc-dataseed1.defibit.io","https://rpc.ankr.com/bsc"],
    explorer:"https://bscscan.com", cgId:"binancecoin",
    wToken:"0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    tokens:[
      { symbol:"USDT", address:"0x55d398326f99059ff775485246999027b3197955", decimals:18, cgId:"tether" },
      { symbol:"USDC", address:"0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", decimals:18, cgId:"usd-coin" },
      { symbol:"CAKE", address:"0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82", decimals:18, cgId:"pancakeswap-token" },
      { symbol:"BUSD", address:"0xe9e7cea3dedca5984780bafc599bd69add087d56", decimals:18, cgId:"binance-usd" },
    ]
  },
  polygon: {
    id:137, key:"polygon", name:"Polygon", symbol:"MATIC", decimals:18,
    color:"#8247E5", gradient:"linear-gradient(135deg,#8247E5,#5B2FC9)", icon:"⬟",
    rpcs:["https://polygon-rpc.com","https://rpc.ankr.com/polygon"],
    explorer:"https://polygonscan.com", cgId:"matic-network",
    wToken:"0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270",
    tokens:[
      { symbol:"USDT", address:"0xc2132d05d31c914a87c6611c10748aeb04b58e8f", decimals:6,  cgId:"tether" },
      { symbol:"USDC", address:"0x2791bca1f2de4661ed88a30c99a7a9449aa84174", decimals:6,  cgId:"usd-coin" },
      { symbol:"DAI",  address:"0x8f3cf7ad23cd3cadbd9735aff958023239c6a063", decimals:18, cgId:"dai" },
    ]
  },
  arbitrum: {
    id:42161, key:"arbitrum", name:"Arbitrum", symbol:"ETH", decimals:18,
    color:"#28A0F0", gradient:"linear-gradient(135deg,#28A0F0,#1065A8)", icon:"△",
    rpcs:["https://arb1.arbitrum.io/rpc","https://rpc.ankr.com/arbitrum"],
    explorer:"https://arbiscan.io", cgId:"ethereum",
    wToken:"0x82aF49447D8a07e3bd95BD0d56f35241523fBab1",
    tokens:[
      { symbol:"USDT", address:"0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9", decimals:6,  cgId:"tether" },
      { symbol:"USDC", address:"0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals:6,  cgId:"usd-coin" },
      { symbol:"ARB",  address:"0x912ce59144191c1204e64559fe8253a0e49e6548", decimals:18, cgId:"arbitrum" },
    ]
  },
  avalanche: {
    id:43114, key:"avalanche", name:"Avalanche", symbol:"AVAX", decimals:18,
    color:"#E84142", gradient:"linear-gradient(135deg,#E84142,#A52B2C)", icon:"▲",
    rpcs:["https://api.avax.network/ext/bc/C/rpc","https://rpc.ankr.com/avalanche"],
    explorer:"https://snowtrace.io", cgId:"avalanche-2",
    wToken:"0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7",
    tokens:[
      { symbol:"USDT", address:"0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7", decimals:6, cgId:"tether" },
      { symbol:"USDC", address:"0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e", decimals:6, cgId:"usd-coin" },
    ]
  },
  base: {
    id:8453, key:"base", name:"Base", symbol:"ETH", decimals:18,
    color:"#0052FF", gradient:"linear-gradient(135deg,#0052FF,#0035A8)", icon:"◈",
    rpcs:["https://mainnet.base.org","https://rpc.ankr.com/base"],
    explorer:"https://basescan.org", cgId:"ethereum",
    wToken:"0x4200000000000000000000000000000000000006",
    tokens:[
      { symbol:"USDC", address:"0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", decimals:6,  cgId:"usd-coin" },
      { symbol:"DAI",  address:"0x50c5725949a6f0c72e6c4a641f24049a917db0cb", decimals:18, cgId:"dai" },
    ]
  },
};

const CHAIN_LIST = Object.values(CHAINS);

// ─── PANCAKESWAP V2 ───────────────────────────────────────────────────────────
const PANCAKE_ROUTER = "0x10ED43C718714eb63d5aA57B78B54704E256024E";
const PANCAKE_FACTORY = "0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73";

const PANCAKE_ROUTER_ABI = [
  "function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)",
  "function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) external payable returns (uint[] memory amounts)",
  "function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)",
  "function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)",
];

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transfer(address to, uint256 amount) returns (bool)",
];
const WC_METHODS = [
  "personal_sign",
  "eth_sign",
  "eth_signTypedData",
  "eth_signTypedData_v4",
  "eth_sendTransaction",
  "eth_signTransaction",
];
const WC_EVENTS = ["accountsChanged", "chainChanged"];
const UNLOCK_GUARD_KEY = "nexwallet_unlock_guard_v1";
const COMMON_PASSWORDS = new Set([
  "password","password123","12345678","123456789","1234567890","qwerty","qwerty123",
  "azerty","azerty123","iloveyou","welcome","admin","admin123","letmein","monkey",
  "dragon","abc123","00000000","11111111","123123123","passw0rd","motdepasse",
]);

// ─── CRYPTO ───────────────────────────────────────────────────────────────────
async function deriveKey(password, salt) {
  const mat = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name:"PBKDF2", salt, iterations:210000, hash:"SHA-256" },
    mat, { name:"AES-GCM", length:256 }, false, ["encrypt","decrypt"]
  );
}
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
function ub64(s) {
  const b = atob(s), u = new Uint8Array(b.length);
  for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i);
  return u.buffer;
}
async function encryptWallet(payload, password) {
  const iv   = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key  = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt(
    {name:"AES-GCM",iv}, key,
    new TextEncoder().encode(JSON.stringify(payload))
  );
  return { iv:b64(iv.buffer), salt:b64(salt.buffer), cipher:b64(cipher) };
}
async function decryptWallet(blob, password) {
  const key = await deriveKey(password, new Uint8Array(ub64(blob.salt)));
  const plain = await crypto.subtle.decrypt(
    {name:"AES-GCM", iv:new Uint8Array(ub64(blob.iv))}, key, ub64(blob.cipher)
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

// ─── PROVIDER avec failover ───────────────────────────────────────────────────
async function getProvider(chainKey) {
  const chain = CHAINS[chainKey];
  for (const rpc of chain.rpcs) {
    try {
      const p = new ethers.JsonRpcProvider(rpc, chain.id);
      await Promise.race([
        p.getBlockNumber(),
        new Promise((_,r) => setTimeout(()=>r(new Error("timeout")), 3000))
      ]);
      return p;
    } catch { continue; }
  }
  throw new Error(`Aucun RPC disponible pour ${chain.name}`);
}
function wcChainToKey(wcChainId) {
  const id = Number(String(wcChainId).split(":")[1] || wcChainId);
  const chain = CHAIN_LIST.find(c => c.id === id);
  return chain?.key || null;
}
function toJsonRpcResult(id, result) {
  return { id, jsonrpc:"2.0", result };
}
function toJsonRpcError(id, message, code = 5000) {
  return { id, jsonrpc:"2.0", error:{ code, message } };
}
function shortTopic(topic = "") {
  if (!topic) return "";
  return `${topic.slice(0, 10)}...${topic.slice(-6)}`;
}
function extractWcUri(rawText = "") {
  const text = String(rawText || "").trim();
  if (!text) return "";
  const decoded = decodeURIComponent(text);
  const match = decoded.match(/wc:[^\s"'<>]+/i);
  return match ? match[0] : "";
}
function passwordScore(password) {
  const p = String(password || "");
  let score = 0;
  if (p.length >= 12) score += 1;
  if (p.length >= 16) score += 1;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score += 1;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score += 1;
  if (!/(.)\1{3,}/.test(p)) score += 1;
  return Math.max(0, Math.min(score, 5));
}
function passwordStrengthMeta(password) {
  const score = passwordScore(password);
  if (score <= 1) return { score, label:"Très faible", color:"#f87171" };
  if (score === 2) return { score, label:"Faible", color:"#fb923c" };
  if (score === 3) return { score, label:"Moyen", color:"#f59e0b" };
  if (score === 4) return { score, label:"Fort", color:"#4ade80" };
  return { score, label:"Très fort", color:"#22c55e" };
}
function validatePasswordPolicy(password) {
  const p = String(password || "");
  if (p.length < 12) return "12 caractères minimum.";
  if (!/[a-z]/.test(p)) return "Ajoute une lettre minuscule.";
  if (!/[A-Z]/.test(p)) return "Ajoute une lettre majuscule.";
  if (!/\d/.test(p)) return "Ajoute un chiffre.";
  if (!/[^A-Za-z0-9]/.test(p)) return "Ajoute un caractère spécial.";
  if (COMMON_PASSWORDS.has(p.toLowerCase())) return "Mot de passe trop commun.";
  return "";
}
function readUnlockGuard() {
  try {
    return JSON.parse(localStorage.getItem(UNLOCK_GUARD_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeUnlockGuard(data) {
  localStorage.setItem(UNLOCK_GUARD_KEY, JSON.stringify(data));
}
function waitText(ms) {
  const sec = Math.ceil(ms / 1000);
  if (sec < 60) return `${sec}s`;
  return `${Math.ceil(sec / 60)} min`;
}
function registerUnlockFailure() {
  const now = Date.now();
  const prev = readUnlockGuard();
  const fails = Number(prev.fails || 0) + 1;
  const steps = [5000, 15000, 30000, 60000, 120000, 300000, 900000, 1800000];
  const lockMs = steps[Math.min(fails - 1, steps.length - 1)];
  const next = { fails, lockUntil: now + lockMs };
  writeUnlockGuard(next);
  return next;
}
function clearUnlockFailures() {
  localStorage.removeItem(UNLOCK_GUARD_KEY);
}

// ─── PRIX COINGECKO (gratuit, sans clé) ──────────────────────────────────────
async function fetchPrices(cgIds) {
  const ids = [...new Set(cgIds)].join(",");
  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) throw new Error("CoinGecko indisponible");
  const json = await res.json();
  const result = {};
  for (const [id, data] of Object.entries(json)) result[id] = data.usd;
  return result;
}
// ─── BALANCE NATIVE ───────────────────────────────────────────────────────────
async function fetchNativeBalance(address, chainKey) {
  const provider = await getProvider(chainKey);
  const raw = await provider.getBalance(address);
  return parseFloat(ethers.formatEther(raw));
}

// ─── BALANCE TOKENS ERC20 ─────────────────────────────────────────────────────
async function fetchTokenBalances(address, chainKey) {
  const provider = await getProvider(chainKey);
  const chain    = CHAINS[chainKey];
  const results  = await Promise.allSettled(
    chain.tokens.map(async (token) => {
      const contract = new ethers.Contract(token.address, ERC20_ABI, provider);
      const [raw, decimals, symbol] = await Promise.all([
        contract.balanceOf(address),
        contract.decimals(),
        contract.symbol(),
      ]);
      return {
        ...token,
        symbol,
        decimals: Number(decimals),
        balance: parseFloat(ethers.formatUnits(raw, decimals)),
        balanceRaw: raw,
      };
    })
  );
  return results
    .filter(r => r.status === "fulfilled")
    .map(r => r.value);
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const G = {
  page:{ minHeight:"100vh", background:"linear-gradient(135deg,#0a0a1a 0%,#0d1628 40%,#0a1a2e 70%,#050d1a 100%)", color:"#e8f0ff", fontFamily:"'Inter','Segoe UI',sans-serif", position:"relative", overflow:"hidden" },
  orb1:{ position:"fixed",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(99,102,241,0.15) 0%,transparent 70%)",top:-150,left:-150,pointerEvents:"none",zIndex:0 },
  orb2:{ position:"fixed",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,rgba(139,92,246,0.10) 0%,transparent 70%)",bottom:-200,right:-200,pointerEvents:"none",zIndex:0 },
  orb3:{ position:"fixed",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(34,211,238,0.08) 0%,transparent 70%)",top:"40%",left:"60%",pointerEvents:"none",zIndex:0 },
  container:{ maxWidth:480, margin:"0 auto", padding:"0 16px 100px", position:"relative", zIndex:1 },
  glass:{ background:"rgba(255,255,255,0.04)", backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", border:"1px solid rgba(255,255,255,0.10)", borderRadius:20 },
  glassDark:{ background:"rgba(10,15,30,0.6)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:20 },
  input:{ width:"100%", padding:"12px 14px", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:12, color:"#e8f0ff", fontSize:14, outline:"none", boxSizing:"border-box" },
  btn:{ width:"100%", padding:"14px", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:14, color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", transition:"all .2s" },
  btnGhost:{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:12, color:"#c4cfe8", fontSize:13, fontWeight:600, cursor:"pointer", padding:"10px 16px" },
  badge:{ display:"inline-flex", alignItems:"center", padding:"3px 10px", borderRadius:999, fontSize:11, fontWeight:700 },
};

// ─── COMPOSANTS BASE ──────────────────────────────────────────────────────────
const fmtUSD = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n||0);
const shortAddr = a => `${a.slice(0,6)}...${a.slice(-4)}`;

function GlassCard({children,style={},onClick}){
  return <div onClick={onClick} style={{...G.glass,padding:20,marginBottom:14,...style}}>{children}</div>;
}
function ChainBadge({chain,size="sm"}){
  const c=CHAINS[chain]||CHAINS.bnb, sz=size==="lg"?36:24;
  return <div style={{width:sz,height:sz,borderRadius:"50%",background:c.gradient,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size==="lg"?16:11,fontWeight:900,flexShrink:0,boxShadow:`0 0 12px ${c.color}44`}}>{c.icon}</div>;
}
function Spinner(){
  return <div style={{width:20,height:20,border:"2px solid rgba(255,255,255,0.2)",borderTop:"2px solid #818cf8",borderRadius:"50%",animation:"spin 0.8s linear infinite",display:"inline-block"}}/>;
}
function PseudoQR(){
  return (
    <div style={{width:180,height:180,margin:"0 auto",background:"#fff",borderRadius:16,padding:12,display:"grid",gridTemplateColumns:"repeat(10,1fr)",gap:2}}>
      {Array.from({length:100}).map((_,i)=>(
        <div key={i} style={{borderRadius:2,background:(Math.sin(i*0.7+Math.cos(i*0.3))*100%2>0)?"#0a0a1a":"#fff"}}/>
      ))}
    </div>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────
function BottomNav({page,setPage}){
  const tabs=[
    {id:"portfolio",icon:"◈",label:"Portfolio"},
    {id:"send",     icon:"↑",label:"Envoyer"},
    {id:"receive",  icon:"↓",label:"Recevoir"},
    {id:"swap",     icon:"⇄",label:"PancakeSwap"},
    {id:"connect",  icon:"◎",label:"Connect"},
    {id:"history",  icon:"☰",label:"Historique"},
    {id:"settings", icon:"⚙",label:"Sécurité"},
  ];
  return(
    <div style={{position:"fixed",bottom:0,left:0,right:0,...G.glassDark,borderRadius:"24px 24px 0 0",padding:"10px 4px 20px",display:"flex",justifyContent:"space-around",zIndex:100,borderBottom:"none"}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>setPage(t.id)} style={{background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:2,cursor:"pointer",padding:"4px 4px"}}>
          <span style={{fontSize:17,color:page===t.id?"#818cf8":"#4a5f82"}}>{t.icon}</span>
          <span style={{fontSize:9,fontWeight:700,color:page===t.id?"#818cf8":"#4a5f82",letterSpacing:".2px",textAlign:"center"}}>{t.label}</span>
          {page===t.id&&<div style={{width:4,height:4,borderRadius:"50%",background:"#818cf8"}}/>}
        </button>
      ))}
    </div>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({onAuth}){
  const [mode,setMode]         = useState("create");
  const [password,setPassword] = useState("");
  const [secret,setSecret]     = useState("");
  const [status,setStatus]     = useState("");
  const [isErr,setIsErr]       = useState(false);
  const [loading,setLoading]   = useState(false);
  const stored = !!localStorage.getItem("nexwallet_v1");
  const msg = (t,e=false) => { setStatus(t); setIsErr(e); };
  const strength = passwordStrengthMeta(password);

  const handleCreate = async () => {
    const policyError = validatePasswordPolicy(password);
    if(policyError) return msg(policyError, true);
    setLoading(true);
    try {
      const w  = ethers.Wallet.createRandom();
      const mn = w.mnemonic?.phrase;
      if(!mn) throw new Error("Seed introuvable");
      const enc = await encryptWallet({mnemonic:mn}, password);
      localStorage.setItem("nexwallet_v1", JSON.stringify(enc));
      sessionStorage.setItem("nexwallet_session", JSON.stringify({address:w.address, ts:Date.now()}));
      msg("✓ Wallet créé ! Sauvegarde ta seed phrase dans Sécurité.");
      setTimeout(()=>onAuth({address:w.address, mnemonic:mn, privateKey:w.privateKey}), 1000);
    } catch(e) { msg(e.message, true); }
    setLoading(false);
  };

  const handleImport = async () => {
    const policyError = validatePasswordPolicy(password);
    if(policyError) return msg(policyError, true);
    if(!secret.trim())     return msg("Seed phrase requise.",true);
    setLoading(true);
    try {
      const w   = ethers.Wallet.fromPhrase(secret.trim());
      const enc = await encryptWallet({mnemonic:secret.trim()}, password);
      localStorage.setItem("nexwallet_v1", JSON.stringify(enc));
      sessionStorage.setItem("nexwallet_session", JSON.stringify({address:w.address, ts:Date.now()}));
      msg("✓ Wallet importé !");
      setTimeout(()=>onAuth({address:w.address, mnemonic:secret.trim(), privateKey:w.privateKey}), 800);
    } catch(e) { msg(`Invalide: ${e.message}`, true); }
    setLoading(false);
  };

  const handleUnlock = async () => {
    if(password.length<1) return msg("Mot de passe requis.",true);
    const guard = readUnlockGuard();
    const now = Date.now();
    if (guard.lockUntil && now < guard.lockUntil) {
      return msg(`Trop d'essais. Réessaie dans ${waitText(guard.lockUntil - now)}.`, true);
    }
    setLoading(true);
    try {
      const raw = localStorage.getItem("nexwallet_v1");
      if(!raw) throw new Error("Aucun wallet trouvé");
      const payload = await decryptWallet(JSON.parse(raw), password);
      const w = payload.mnemonic
        ? ethers.Wallet.fromPhrase(payload.mnemonic)
        : new ethers.Wallet(payload.privateKey);
      sessionStorage.setItem("nexwallet_session", JSON.stringify({address:w.address, ts:Date.now()}));
      clearUnlockFailures();
      msg("✓ Déverrouillé !");
      setTimeout(()=>onAuth({address:w.address, ...payload}), 600);
    } catch(e) {
      const next = registerUnlockFailure();
      msg(`Échec: ${e.message}. Verrouillage ${waitText((next.lockUntil || Date.now()) - Date.now())}.`, true);
    }
    setLoading(false);
  };

  return(
    <div style={{...G.page,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={G.orb1}/><div style={G.orb2}/><div style={G.orb3}/>
      <div style={{...G.container,paddingBottom:40}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{width:72,height:72,borderRadius:22,margin:"0 auto 16px",background:"linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,boxShadow:"0 20px 40px rgba(99,102,241,0.4)"}}>◈</div>
          <h1 style={{margin:0,fontSize:26,fontWeight:800}}>NexWallet</h1>
          <p style={{margin:"6px 0 0",color:"#7a8fb5",fontSize:14}}>Multi-chain · Non-custodial · DeFi</p>
        </div>

        <div style={{display:"flex",gap:8,marginBottom:20,...G.glass,padding:6}}>
          {(stored?["unlock","create","import"]:["create","import"]).map(m=>(
            <button key={m} onClick={()=>setMode(m)} style={{flex:1,padding:"10px",border:"none",borderRadius:14,fontWeight:700,fontSize:13,cursor:"pointer",background:mode===m?"linear-gradient(135deg,#6366f1,#8b5cf6)":"transparent",color:mode===m?"#fff":"#7a8fb5"}}>
              {m==="create"?"Créer":m==="import"?"Importer":"Déverrouiller"}
            </button>
          ))}
        </div>

        <GlassCard>
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:"#7a8fb5",marginBottom:6,fontWeight:600}}>MOT DE PASSE LOCAL</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==="unlock"?"Ton mot de passe local":"12+ caractères, fort"} style={G.input}/>
            <div style={{marginTop:8}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:5}}>
                <span style={{color:"#7a8fb5"}}>Robustesse</span>
                <span style={{color:password?strength.color:"#4a5f82",fontWeight:700}}>{password?strength.label:"-"}</span>
              </div>
              <div style={{height:6,borderRadius:999,background:"rgba(255,255,255,0.08)",overflow:"hidden"}}>
                <div style={{height:"100%",width:`${(strength.score/5)*100}%`,background:strength.color,transition:"width .2s"}}/>
              </div>
            </div>
          </div>
          {mode==="import"&&(
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:12,color:"#7a8fb5",marginBottom:6,fontWeight:600}}>SEED PHRASE (12 ou 24 mots)</label>
              <textarea value={secret} onChange={e=>setSecret(e.target.value)} placeholder="mot1 mot2 mot3 ..." rows={3} style={{...G.input,resize:"vertical"}}/>
            </div>
          )}
          <button onClick={mode==="create"?handleCreate:mode==="import"?handleImport:handleUnlock} disabled={loading} style={{...G.btn,opacity:loading?.7:1}}>
            {loading?<Spinner/>:mode==="create"?"Créer mon wallet":mode==="import"?"Importer":"Déverrouiller"}
          </button>
          {status&&<p style={{margin:"12px 0 0",fontSize:13,color:isErr?"#f87171":"#4ade80",textAlign:"center"}}>{status}</p>}
        </GlassCard>

        <div style={{textAlign:"center"}}>
          <p style={{fontSize:11,color:"#4a5f82",marginBottom:10}}>RÉSEAUX SUPPORTÉS</p>
          <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
            {CHAIN_LIST.map(c=>(
              <div key={c.key} style={{...G.badge,background:`${c.color}18`,border:`1px solid ${c.color}44`,color:c.color}}>{c.icon} {c.name}</div>
            ))}
          </div>
        </div>
        <p style={{textAlign:"center",fontSize:11,color:"#2a3f5f",marginTop:16}}>🔒 AES-GCM 256 · PBKDF2 210k · 100% local</p>
        <p style={{textAlign:"center",fontSize:11,color:"#4a5f82",marginTop:8}}>Aucun mot de passe ni seed phrase n'est envoyé par NexWallet.</p>
      </div>
    </div>
  );
}
// ─── PORTFOLIO PAGE (données réelles) ────────────────────────────────────────
function PortfolioPage({address}) {
  const [balances,   setBalances]   = useState({});
  const [prices,     setPrices]     = useState({});
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [sel,        setSel]        = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Prix CoinGecko
      const cgIds = [
        ...new Set([
          ...CHAIN_LIST.map(c=>c.cgId),
          ...CHAIN_LIST.flatMap(c => c.tokens.map(t => t.cgId).filter(Boolean)),
        ]),
      ];
      const priceMap = await fetchPrices(cgIds);
      setPrices(priceMap);

      // 2. Balances sur chaque chaîne en parallèle
      const results = await Promise.allSettled(
        CHAIN_LIST.map(async c => {
          const [native, tokens] = await Promise.all([
            fetchNativeBalance(address, c.key),
            fetchTokenBalances(address, c.key),
          ]);
          return { key:c.key, native, tokens };
        })
      );

      const bal = {};
      for (const r of results) {
        if (r.status === "fulfilled") {
          bal[r.value.key] = { native:r.value.native, tokens:r.value.tokens };
        }
      }
      setBalances(bal);
      setLastUpdate(new Date().toLocaleTimeString("fr-FR"));
    } catch(e) {
      setError(`Erreur: ${e.message}`);
    }
    setLoading(false);
  }, [address]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const chainUSDReal = (key) => {
    const bal = balances[key];
    if(!bal) return 0;
    const c = CHAINS[key];
    const nativeUSD = bal.native * (prices[c.cgId] || 0);
    const tokensUSD = bal.tokens.reduce((s, t) => s + t.balance * (prices[t.cgId] || 0), 0);
    return nativeUSD + tokensUSD;
  };

  const total = CHAIN_LIST.reduce((s,c) => s + chainUSDReal(c.key), 0);

  return (
    <div>
      <GlassCard style={{background:"linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.10))",border:"1px solid rgba(99,102,241,0.25)"}}>
        <p style={{margin:0,fontSize:11,color:"#7a8fb5",fontWeight:700,letterSpacing:1}}>VALEUR TOTALE DU PORTFOLIO</p>
        {loading
          ? <div style={{margin:"12px 0",display:"flex",alignItems:"center",gap:10}}><Spinner/><span style={{color:"#7a8fb5",fontSize:13}}>Chargement on-chain...</span></div>
          : <h2 style={{margin:"8px 0 4px",fontSize:34,fontWeight:800}}>{fmtUSD(total)}</h2>
        }
        <div style={{marginTop:8,padding:"8px 12px",background:"rgba(0,0,0,0.2)",borderRadius:10,fontSize:12,color:"#7a8fb5",display:"flex",justifyContent:"space-between"}}>
          <span style={{fontFamily:"monospace",color:"#a5b4fc"}}>{shortAddr(address)}</span>
          {lastUpdate && <span>Mis à jour: {lastUpdate}</span>}
        </div>
        {error && <p style={{margin:"8px 0 0",fontSize:12,color:"#f87171"}}>{error}</p>}
        <button onClick={loadAll} disabled={loading} style={{...G.btn,marginTop:12,padding:"10px",fontSize:13,opacity:loading?.6:1}}>
          {loading ? "Chargement..." : "↻ Actualiser"}
        </button>
      </GlassCard>

      {/* Répartition */}
      {!loading && total > 0 && (
        <GlassCard style={{padding:"16px 20px"}}>
          <p style={{margin:"0 0 12px",fontSize:12,color:"#7a8fb5",fontWeight:700}}>RÉPARTITION PAR RÉSEAU</p>
          <div style={{display:"flex",gap:4,marginBottom:12,borderRadius:8,overflow:"hidden"}}>
            {CHAIN_LIST.filter(c=>chainUSDReal(c.key)>0).map(c=>(
              <div key={c.key} title={`${c.name}: ${fmtUSD(chainUSDReal(c.key))}`} style={{height:10,flex:chainUSDReal(c.key),background:c.gradient}}/>
            ))}
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {CHAIN_LIST.filter(c=>chainUSDReal(c.key)>0).map(c=>(
              <div key={c.key} style={{display:"flex",alignItems:"center",gap:5}}>
                <div style={{width:8,height:8,borderRadius:2,background:c.gradient}}/>
                <span style={{fontSize:11,color:"#7a8fb5"}}>{c.name}</span>
                <span style={{fontSize:11,color:"#c4cfe8",fontWeight:700}}>
                  {total>0?(chainUSDReal(c.key)/total*100).toFixed(1):0}%
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Chaînes */}
      {CHAIN_LIST.map(c => {
        const bal  = balances[c.key];
        const usd  = chainUSDReal(c.key);
        const open = sel === c.key;
        return (
          <div key={c.key} style={{marginBottom:8}}>
            <GlassCard style={{marginBottom:0,cursor:"pointer",padding:"14px 16px",border:open?`1px solid ${c.color}55`:"1px solid rgba(255,255,255,0.08)"}} onClick={()=>setSel(open?null:c.key)}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <ChainBadge chain={c.key}/>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:14}}>{c.name}</div>
                  <div style={{fontSize:12,color:"#7a8fb5"}}>
                    {loading ? "..." : bal ? `${bal.native.toFixed(4)} ${c.symbol}` : "Erreur RPC"}
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:700}}>{loading?"...":fmtUSD(usd)}</div>
                  <div style={{fontSize:11,color:"#7a8fb5"}}>{c.symbol} · {fmtUSD(prices[c.cgId]||0)}</div>
                </div>
                <span style={{color:"#4a5f82",marginLeft:4}}>{open?"▲":"▼"}</span>
              </div>
            </GlassCard>

            {open && bal && (
              <div style={{...G.glass,padding:"12px 16px",borderRadius:"0 0 16px 16px",marginTop:-4}}>
                {/* Natif */}
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:30,height:30,borderRadius:"50%",background:`${c.color}22`,border:`1px solid ${c.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:c.color}}>{c.symbol.slice(0,2)}</div>
                    <div>
                      <div style={{fontWeight:700,fontSize:13}}>{c.symbol}</div>
                      <div style={{fontSize:11,color:"#7a8fb5"}}>{bal.native.toFixed(6)}</div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontWeight:700,fontSize:13}}>{fmtUSD(bal.native*(prices[c.cgId]||0))}</div>
                    <div style={{fontSize:11,color:"#7a8fb5"}}>${(prices[c.cgId]||0).toFixed(2)}</div>
                  </div>
                </div>
                {/* Tokens */}
                {bal.tokens.filter(t=>t.balance>0).map(t=>{
                  const tokenPrice = prices[t.cgId] || 0;
                  return (
                  <div key={`${t.symbol}-${t.address}`} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:"#a5b4fc"}}>{t.symbol.slice(0,2)}</div>
                      <div>
                        <div style={{fontWeight:700,fontSize:13}}>{t.symbol}</div>
                        <div style={{fontSize:11,color:"#7a8fb5"}}>{t.balance.toFixed(4)}</div>
                      </div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontWeight:700,fontSize:13}}>{fmtUSD(t.balance * tokenPrice)}</div>
                      <div style={{fontSize:11,color:"#7a8fb5"}}>${tokenPrice.toFixed(4)}</div>
                    </div>
                  </div>
                )})}
                {bal.tokens.filter(t=>t.balance>0).length===0 && (
                  <p style={{fontSize:12,color:"#4a5f82",margin:"8px 0 0",textAlign:"center"}}>Aucun token sur ce réseau</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
// ─── SEND PAGE ────────────────────────────────────────────────────────────────
function SendPage({privateKey}) {
  const [chain,   setChain]   = useState("bnb");
  const [asset,   setAsset]   = useState("BNB");
  const [to,      setTo]      = useState("");
  const [amount,  setAmount]  = useState("");
  const [status,  setStatus]  = useState("");
  const [isErr,   setIsErr]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [step,    setStep]    = useState(1);
  const [txHash,  setTxHash]  = useState("");
  const [nativeBal, setNativeBal] = useState(null);
  const [gasEst,  setGasEst]  = useState(null);

  const c      = CHAINS[chain];
  const assets = [c.symbol, ...c.tokens.map(t=>t.symbol)];
  const isNative = asset === c.symbol;

  // Chargement solde natif réel
  useEffect(() => {
    if (!privateKey) return;
    const w = new ethers.Wallet(privateKey);
    setNativeBal(null);
    fetchNativeBalance(w.address, chain)
      .then(b => setNativeBal(b))
      .catch(() => setNativeBal(0));
  }, [chain, privateKey]);

  // Estimation gas réelle
  useEffect(() => {
    if (!amount || !to || !ethers.isAddress(to)) { setGasEst(null); return; }
    (async () => {
      try {
        const provider = await getProvider(chain);
        const feeData  = await provider.getFeeData();
        const gasPrice = feeData.gasPrice || 0n;
        const gasLimit = isNative ? 21000n : 65000n;
        const gasCost  = parseFloat(ethers.formatEther(gasPrice * gasLimit));
        setGasEst(gasCost.toFixed(6));
      } catch { setGasEst(null); }
    })();
  }, [amount, to, chain, isNative]);

  const handleSend = async () => {
    if (!ethers.isAddress(to))          return (setIsErr(true), setStatus("Adresse invalide."));
    if (!amount || Number(amount) <= 0) return (setIsErr(true), setStatus("Montant invalide."));
    setStatus(""); setIsErr(false); setStep(2);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setStatus("Connexion au réseau...");
    try {
      const provider = await getProvider(chain);
      const signer   = new ethers.Wallet(privateKey, provider);

      let tx;
      if (isNative) {
        setStatus("Envoi de la transaction...");
        tx = await signer.sendTransaction({
          to,
          value: ethers.parseEther(amount),
        });
      } else {
        const token    = c.tokens.find(t => t.symbol === asset);
        const contract = new ethers.Contract(token.address, ERC20_ABI, signer);
        setStatus("Envoi du token...");
        tx = await contract.transfer(to, ethers.parseUnits(amount, token.decimals));
      }

      setTxHash(tx.hash);
      setStatus("Transaction diffusée ! En attente de confirmation...");
      await tx.wait(1);
      setStatus("✓ Confirmée sur la blockchain !");
      setStep(3);
    } catch(e) {
      setIsErr(true);
      setStatus(`Erreur: ${e.reason || e.message}`);
    }
    setLoading(false);
  };

  if (step === 3) return (
    <GlassCard style={{textAlign:"center",padding:40}}>
      <div style={{fontSize:56,marginBottom:16}}>✅</div>
      <h3 style={{margin:"0 0 8px"}}>Transaction confirmée !</h3>
      <p style={{color:"#7a8fb5",fontSize:13,marginBottom:16}}>{amount} {asset} envoyé vers {shortAddr(to)}</p>
      <a href={`${c.explorer}/tx/${txHash}`} target="_blank" rel="noreferrer" style={{display:"block",padding:"10px",background:"rgba(99,102,241,0.15)",borderRadius:12,fontSize:12,color:"#818cf8",textDecoration:"none",marginBottom:16,wordBreak:"break-all"}}>
        🔗 Voir sur l'explorateur ↗
      </a>
      <button style={G.btn} onClick={()=>{setStep(1);setAmount("");setTo("");setTxHash("");}}>Nouveau transfert</button>
    </GlassCard>
  );

  if (step === 2) return (
    <GlassCard>
      <h3 style={{margin:"0 0 20px"}}>Confirmer la transaction</h3>
      {[
        ["Réseau", c.name],
        ["Actif",  `${amount} ${asset}`],
        ["Vers",   shortAddr(to)],
        ["Frais estimés", gasEst ? `${gasEst} ${c.symbol}` : "Calcul..."],
      ].map(([k,v])=>(
        <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:13}}>
          <span style={{color:"#7a8fb5"}}>{k}</span>
          <span style={{fontWeight:600}}>{v}</span>
        </div>
      ))}
      <p style={{fontSize:12,color:"#f59e0b",margin:"12px 0",lineHeight:1.6}}>⚠️ Cette transaction est réelle et irréversible.</p>
      {status && <p style={{fontSize:13,color:isErr?"#f87171":"#4ade80",marginBottom:12}}>{status}</p>}
      <div style={{display:"flex",gap:10,marginTop:8}}>
        <button style={{...G.btnGhost,flex:1}} onClick={()=>setStep(1)} disabled={loading}>Retour</button>
        <button style={{...G.btn,flex:2}} onClick={handleConfirm} disabled={loading}>
          {loading ? <Spinner/> : "Confirmer et envoyer"}
        </button>
      </div>
    </GlassCard>
  );

  return (
    <div>
      <GlassCard style={{background:"linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.08))",border:"1px solid rgba(99,102,241,0.2)"}}>
        <p style={{margin:0,fontSize:16,fontWeight:800}}>Envoyer</p>
        <p style={{margin:"4px 0 0",fontSize:12,color:"#7a8fb5"}}>Transaction réelle · Signée localement</p>
      </GlassCard>

      <GlassCard>
        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:8}}>RÉSEAU</label>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {CHAIN_LIST.map(ch=>(
            <button key={ch.key} onClick={()=>{setChain(ch.key);setAsset(ch.symbol);setNativeBal(null);}} style={{...G.btnGhost,width:"auto",padding:"7px 10px",fontSize:11,background:chain===ch.key?`${ch.color}22`:"rgba(255,255,255,0.04)",border:chain===ch.key?`1px solid ${ch.color}66`:"1px solid rgba(255,255,255,0.10)",color:chain===ch.key?ch.color:"#7a8fb5"}}>
              {ch.icon} {ch.name}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:8}}>ACTIF</label>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
          {assets.map(a=>(
            <button key={a} onClick={()=>setAsset(a)} style={{...G.btnGhost,width:"auto",padding:"7px 12px",fontSize:12,background:asset===a?"rgba(99,102,241,0.2)":"rgba(255,255,255,0.04)",border:asset===a?"1px solid rgba(99,102,241,0.5)":"1px solid rgba(255,255,255,0.10)",color:asset===a?"#a5b4fc":"#7a8fb5"}}>
              {a}
            </button>
          ))}
        </div>

        {isNative && (
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 12px",background:"rgba(0,0,0,0.2)",borderRadius:10,marginBottom:14,fontSize:12}}>
            <span style={{color:"#7a8fb5"}}>Solde on-chain</span>
            <span style={{color:"#a5b4fc",fontWeight:700}}>
              {nativeBal === null ? "Chargement..." : `${nativeBal.toFixed(6)} ${c.symbol}`}
            </span>
          </div>
        )}

        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:6}}>DESTINATAIRE</label>
        <input value={to} onChange={e=>setTo(e.target.value)} placeholder="0x..." style={{...G.input,marginBottom:14,borderColor:to&&!ethers.isAddress(to)?"rgba(239,68,68,0.5)":"rgba(255,255,255,0.12)"}}/>
        {to && !ethers.isAddress(to) && <p style={{fontSize:11,color:"#f87171",marginTop:-10,marginBottom:10}}>Adresse invalide</p>}

        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:6}}>MONTANT</label>
        <div style={{position:"relative",marginBottom:14}}>
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" style={{...G.input,paddingRight:70}}/>
          {isNative && nativeBal !== null && (
            <button onClick={()=>setAmount(Math.max(0,nativeBal-0.001).toFixed(6))} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"rgba(99,102,241,0.3)",border:"1px solid rgba(99,102,241,0.5)",borderRadius:8,color:"#a5b4fc",fontSize:11,fontWeight:700,padding:"3px 8px",cursor:"pointer"}}>MAX</button>
          )}
        </div>

        {gasEst && (
          <p style={{fontSize:12,color:"#7a8fb5",marginBottom:14}}>
            ⛽ Frais estimés: ~{gasEst} {c.symbol}
          </p>
        )}

        {status && <p style={{fontSize:13,color:isErr?"#f87171":"#4ade80",marginBottom:12}}>{status}</p>}
        <button style={G.btn} onClick={handleSend} disabled={!to||!amount}>Continuer →</button>
      </GlassCard>
    </div>
  );
}
// ─── RECEIVE PAGE ─────────────────────────────────────────────────────────────
function ReceivePage({address}) {
  const [copied, setCopied] = useState(false);
  const [chain,  setChain]  = useState("bnb");
  const c = CHAINS[chain];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      setCopied(false);
      return;
    }
    setCopied(true); setTimeout(()=>setCopied(false), 2000);
  };

  return (
    <div>
      <GlassCard style={{textAlign:"center"}}>
        <p style={{margin:"0 0 14px",fontSize:12,color:"#7a8fb5",fontWeight:700}}>RÉSEAU</p>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"center",marginBottom:20}}>
          {CHAIN_LIST.map(ch=>(
            <button key={ch.key} onClick={()=>setChain(ch.key)} style={{...G.btnGhost,width:"auto",padding:"7px 10px",fontSize:11,background:chain===ch.key?`${ch.color}22`:"rgba(255,255,255,0.04)",border:chain===ch.key?`1px solid ${ch.color}66`:"1px solid rgba(255,255,255,0.10)",color:chain===ch.key?ch.color:"#7a8fb5"}}>
              {ch.icon} {ch.name}
            </button>
          ))}
        </div>
        <PseudoQR/>
        <div style={{margin:"16px 0",padding:"12px 14px",background:"rgba(0,0,0,0.25)",borderRadius:12,fontSize:12,fontFamily:"monospace",color:"#a5b4fc",wordBreak:"break-all"}}>{address}</div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={copy} style={{...G.btn,flex:2}}>{copied?"✓ Copié !":"Copier l'adresse"}</button>
          <a href={`${c.explorer}/address/${address}`} target="_blank" rel="noreferrer" style={{...G.btnGhost,flex:1,display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none"}}>
            Explorer ↗
          </a>
        </div>
      </GlassCard>
      <GlassCard>
        <p style={{margin:"0 0 8px",fontSize:12,color:"#f59e0b",fontWeight:700}}>⚠️ Réseau : {c.name}</p>
        <p style={{margin:0,fontSize:12,color:"#7a8fb5",lineHeight:1.6}}>
          N'envoie que des actifs <strong style={{color:"#c4cfe8"}}>{c.name}</strong> sur cette adresse. Les fonds envoyés sur le mauvais réseau sont irrécupérables.
        </p>
      </GlassCard>
    </div>
  );
}

// ─── PANCAKESWAP DAPP (réelle) ────────────────────────────────────────────────
const PANCAKE_TOKENS = [
  { symbol:"BNB",  address:"NATIVE",                                       decimals:18, cgId:"binancecoin" },
  { symbol:"USDT", address:"0x55d398326f99059ff775485246999027b3197955", decimals:18, cgId:"tether"       },
  { symbol:"USDC", address:"0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", decimals:18, cgId:"usd-coin"     },
  { symbol:"CAKE", address:"0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82", decimals:18, cgId:"pancakeswap-token" },
  { symbol:"BUSD", address:"0xe9e7cea3dedca5984780bafc599bd69add087d56", decimals:18, cgId:"binance-usd"  },
  { symbol:"WBNB", address:"0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", decimals:18, cgId:"binancecoin" },
];

function SwapPage({privateKey}) {
  const [fromTok,  setFrom]    = useState(PANCAKE_TOKENS[0]);
  const [toTok,    setTo]      = useState(PANCAKE_TOKENS[1]);
  const [fromAmt,  setFromAmt] = useState("");
  const [toAmt,    setToAmt]   = useState("");
  const [slippage, setSlip]    = useState("0.5");
  const [loading,  setLoading] = useState(false);
  const [quoting,  setQuoting] = useState(false);
  const [status,   setStatus]  = useState("");
  const [isErr,    setIsErr]   = useState(false);
  const [step,     setStep]    = useState(1);
  const [txHash,   setTxHash]  = useState("");
  const [priceImpact, setPriceImpact] = useState(null);

  const wallet = privateKey ? new ethers.Wallet(privateKey) : null;

  // Quote réel depuis PancakeSwap Router
  const getQuote = useCallback(async (amt) => {
    if (!amt || Number(amt) <= 0) { setToAmt(""); setPriceImpact(null); return; }
    setQuoting(true);
    try {
      const provider = await getProvider("bnb");
      const router   = new ethers.Contract(PANCAKE_ROUTER, PANCAKE_ROUTER_ABI, provider);

      const amtIn    = ethers.parseUnits(amt, fromTok.decimals);
      const fromAddr = fromTok.address === "NATIVE"
        ? CHAINS.bnb.wToken
        : fromTok.address;
      const toAddr   = toTok.address === "NATIVE"
        ? CHAINS.bnb.wToken
        : toTok.address;

      if (fromAddr === toAddr) { setToAmt(""); return; }

      const path     = [fromAddr, toAddr];
      const amounts  = await router.getAmountsOut(amtIn, path);
      const out      = parseFloat(ethers.formatUnits(amounts[1], toTok.decimals));
      setToAmt(out.toFixed(6));

      // Impact de prix approximatif
      const impact = Math.abs(1 - out / (Number(amt) * 1)) * 100;
      setPriceImpact(impact.toFixed(2));
    } catch(e) {
      setToAmt("");
      setStatus(`Quote indisponible: ${e.message.slice(0,60)}`);
      setIsErr(true);
    }
    setQuoting(false);
  }, [fromTok, toTok]);

  useEffect(() => {
    const t = setTimeout(() => getQuote(fromAmt), 600);
    return () => clearTimeout(t);
  }, [fromAmt, fromTok, toTok, getQuote]);

  const handleSwap = async () => {
    if (!fromAmt || Number(fromAmt) <= 0) return;
    if (!wallet) return (setIsErr(true), setStatus("Wallet non connecté."));
    setStep(2);
    setStatus("");
    setIsErr(false);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setStatus("Connexion BNB Chain...");
    try {
      const provider  = await getProvider("bnb");
      const signer    = wallet.connect(provider);
      const router    = new ethers.Contract(PANCAKE_ROUTER, PANCAKE_ROUTER_ABI, signer);
      const deadline  = Math.floor(Date.now()/1000) + 60*20;
      const slip      = 1 - Number(slippage)/100;
      const amtOutMin = ethers.parseUnits(
        (Number(toAmt) * slip).toFixed(toTok.decimals > 6 ? 6 : toTok.decimals),
        toTok.decimals
      );
      const fromAddr  = fromTok.address === "NATIVE" ? CHAINS.bnb.wToken : fromTok.address;
      const toAddr    = toTok.address   === "NATIVE" ? CHAINS.bnb.wToken : toTok.address;
      const path      = [fromAddr, toAddr];
      const amtIn     = ethers.parseUnits(fromAmt, fromTok.decimals);
      let tx;

      if (fromTok.address === "NATIVE") {
        // BNB → Token
        setStatus("Envoi swap BNB → Token...");
        tx = await router.swapExactETHForTokens(
          amtOutMin, path, wallet.address, deadline,
          { value: amtIn }
        );
      } else if (toTok.address === "NATIVE") {
        // Token → BNB : approve d'abord
        setStatus("Approbation du token...");
        const tokenContract = new ethers.Contract(fromTok.address, ERC20_ABI, signer);
        const allowance     = await tokenContract.allowance(wallet.address, PANCAKE_ROUTER);
        if (allowance < amtIn) {
          const approveTx = await tokenContract.approve(PANCAKE_ROUTER, ethers.MaxUint256);
          await approveTx.wait(1);
        }
        setStatus("Envoi swap Token → BNB...");
        tx = await router.swapExactTokensForETH(
          amtIn, amtOutMin, path, wallet.address, deadline
        );
      } else {
        // Token → Token : approve d'abord
        setStatus("Approbation du token...");
        const tokenContract = new ethers.Contract(fromTok.address, ERC20_ABI, signer);
        const allowance     = await tokenContract.allowance(wallet.address, PANCAKE_ROUTER);
        if (allowance < amtIn) {
          const approveTx = await tokenContract.approve(PANCAKE_ROUTER, ethers.MaxUint256);
          await approveTx.wait(1);
        }
        setStatus("Envoi swap Token → Token...");
        tx = await router.swapExactTokensForTokens(
          amtIn, amtOutMin, path, wallet.address, deadline
        );
      }

      setTxHash(tx.hash);
      setStatus("Transaction diffusée ! Attente confirmation...");
      await tx.wait(1);
      setStatus("✓ Swap confirmé sur BNB Chain !");
      setStep(3);
    } catch(e) {
      setIsErr(true);
      setStatus(`Échec: ${e.reason || e.message.slice(0,80)}`);
    }
    setLoading(false);
  };

  if (step === 3) return (
    <GlassCard style={{textAlign:"center",padding:40}}>
      <div style={{fontSize:56,marginBottom:16}}>🎉</div>
      <h3 style={{margin:"0 0 8px"}}>Swap réalisé on-chain !</h3>
      <p style={{color:"#7a8fb5",fontSize:13,marginBottom:16}}>
        {fromAmt} {fromTok.symbol} → {toAmt} {toTok.symbol}
      </p>
      <a href={`https://bscscan.com/tx/${txHash}`} target="_blank" rel="noreferrer" style={{display:"block",padding:"10px",background:"rgba(243,186,47,0.1)",borderRadius:12,fontSize:12,color:"#F3BA2F",textDecoration:"none",marginBottom:16,wordBreak:"break-all"}}>
        🔗 Voir sur BscScan ↗
      </a>
      <button style={{...G.btn,background:"linear-gradient(135deg,#F3BA2F,#D4920A)"}} onClick={()=>{setStep(1);setFromAmt("");setToAmt("");setTxHash("");}}>
        Nouveau swap
      </button>
    </GlassCard>
  );

  if (step === 2) return (
    <GlassCard>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
        <img src="https://cryptologos.cc/logos/pancakeswap-cake-logo.png" style={{width:28,height:28,borderRadius:"50%"}} onError={e=>e.target.style.display="none"} alt=""/>
        <h3 style={{margin:0}}>Confirmer le swap</h3>
      </div>
      {[
        ["Vous donnez", `${fromAmt} ${fromTok.symbol}`],
        ["Vous recevez", `≥ ${(Number(toAmt)*(1-Number(slippage)/100)).toFixed(6)} ${toTok.symbol}`],
        ["Slippage max", `${slippage}%`],
        ["Router", "PancakeSwap V2"],
        ["Réseau", "BNB Chain (BSC)"],
      ].map(([k,v])=>(
        <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:13}}>
          <span style={{color:"#7a8fb5"}}>{k}</span>
          <span style={{fontWeight:600}}>{v}</span>
        </div>
      ))}
      {priceImpact && (
        <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0",fontSize:13}}>
          <span style={{color:"#7a8fb5"}}>Impact de prix</span>
          <span style={{color:Number(priceImpact)>2?"#f87171":"#4ade80",fontWeight:600}}>~{priceImpact}%</span>
        </div>
      )}
      <p style={{fontSize:12,color:"#f59e0b",margin:"8px 0 12px",lineHeight:1.6}}>⚠️ Ce swap est réel et irréversible sur BNB Chain.</p>
      {status && <p style={{fontSize:13,color:isErr?"#f87171":"#4ade80",marginBottom:12}}>{status}</p>}
      <div style={{display:"flex",gap:10}}>
        <button style={{...G.btnGhost,flex:1}} onClick={()=>setStep(1)} disabled={loading}>Retour</button>
        <button style={{...G.btn,flex:2,background:"linear-gradient(135deg,#F3BA2F,#D4920A)",color:"#000"}} onClick={handleConfirm} disabled={loading}>
          {loading ? <Spinner/> : "Confirmer le swap"}
        </button>
      </div>
    </GlassCard>
  );

  return (
    <div>
      {/* Header DApp */}
      <GlassCard style={{background:"linear-gradient(135deg,rgba(243,186,47,0.12),rgba(212,146,10,0.08))",border:"1px solid rgba(243,186,47,0.3)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <p style={{margin:0,fontSize:16,fontWeight:800}}>🥞 PancakeSwap</p>
            <p style={{margin:"3px 0 0",fontSize:12,color:"#7a8fb5"}}>DEX réel · BNB Chain · Router V2</p>
          </div>
          <div style={{...G.badge,background:"rgba(34,197,94,0.15)",border:"1px solid rgba(34,197,94,0.3)",color:"#4ade80",fontSize:11}}>
            ● BNB Chain
          </div>
        </div>
      </GlassCard>

      <GlassCard>
        {/* From */}
        <p style={{margin:"0 0 8px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>VOUS DONNEZ</p>
        <div style={{background:"rgba(0,0,0,0.2)",borderRadius:14,padding:14,marginBottom:4}}>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            <select
              value={fromTok.symbol}
              onChange={e=>setFrom(PANCAKE_TOKENS.find(t=>t.symbol===e.target.value))}
              style={{...G.input,width:110,flexShrink:0}}
            >
              {PANCAKE_TOKENS.filter(t=>t.symbol!==toTok.symbol).map(t=>(
                <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
              ))}
            </select>
            <input
              type="number"
              value={fromAmt}
              onChange={e=>setFromAmt(e.target.value)}
              placeholder="0.00"
              style={{...G.input,flex:1,fontSize:20,fontWeight:700}}
            />
          </div>
        </div>

        {/* Switch */}
        <div style={{textAlign:"center",margin:"6px 0"}}>
          <button onClick={()=>{const f=fromTok;setFrom(toTok);setTo(f);setFromAmt(toAmt);setToAmt("");}} style={{background:"linear-gradient(135deg,#F3BA2F,#D4920A)",border:"none",borderRadius:"50%",width:36,height:36,cursor:"pointer",fontSize:16,color:"#000",fontWeight:900}}>⇅</button>
        </div>

        {/* To */}
        <p style={{margin:"0 0 8px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>VOUS RECEVEZ</p>
        <div style={{background:"rgba(0,0,0,0.2)",borderRadius:14,padding:14,marginBottom:16}}>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            <select
              value={toTok.symbol}
              onChange={e=>setTo(PANCAKE_TOKENS.find(t=>t.symbol===e.target.value))}
              style={{...G.input,width:110,flexShrink:0}}
            >
              {PANCAKE_TOKENS.filter(t=>t.symbol!==fromTok.symbol).map(t=>(
                <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
              ))}
            </select>
            <div style={{flex:1,padding:"12px 14px",background:"rgba(255,255,255,0.03)",borderRadius:12,fontSize:20,fontWeight:700,color:toAmt?"#e8f0ff":"#3a4f70",display:"flex",alignItems:"center",gap:8}}>
              {quoting ? <Spinner/> : (toAmt || "0.00")}
            </div>
          </div>
        </div>

        {/* Slippage */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <span style={{fontSize:12,color:"#7a8fb5"}}>Tolérance slippage</span>
          <div style={{display:"flex",gap:6}}>
            {["0.1","0.5","1.0","3.0"].map(s=>(
              <button key={s} onClick={()=>setSlip(s)} style={{...G.btnGhost,width:"auto",padding:"4px 10px",fontSize:11,background:slippage===s?"rgba(243,186,47,0.2)":"rgba(255,255,255,0.04)",border:slippage===s?"1px solid rgba(243,186,47,0.5)":"1px solid rgba(255,255,255,0.10)",color:slippage===s?"#F3BA2F":"#7a8fb5"}}>
                {s}%
              </button>
            ))}
          </div>
        </div>

        {/* Info taux */}
        {toAmt && fromAmt && (
          <div style={{padding:"10px 14px",background:"rgba(243,186,47,0.06)",border:"1px solid rgba(243,186,47,0.15)",borderRadius:12,marginBottom:16,fontSize:12}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <span style={{color:"#7a8fb5"}}>Taux</span>
              <span style={{color:"#F3BA2F"}}>1 {fromTok.symbol} = {(Number(toAmt)/Number(fromAmt)).toFixed(4)} {toTok.symbol}</span>
            </div>
            {priceImpact && (
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <span style={{color:"#7a8fb5"}}>Impact de prix</span>
                <span style={{color:Number(priceImpact)>2?"#f87171":"#4ade80"}}>~{priceImpact}%</span>
              </div>
            )}
          </div>
        )}

        {status && <p style={{fontSize:12,color:isErr?"#f87171":"#4ade80",marginBottom:12}}>{status}</p>}

        <button
          style={{...G.btn,background:fromAmt&&toAmt?"linear-gradient(135deg,#F3BA2F,#D4920A)":"rgba(255,255,255,0.1)",color:fromAmt&&toAmt?"#000":"#4a5f82",opacity:quoting?.7:1}}
          onClick={handleSwap}
          disabled={!fromAmt||!toAmt||quoting}
        >
          {quoting?"Calcul du prix...":!fromAmt?"Entrez un montant":`Swapper ${fromTok.symbol} → ${toTok.symbol}`}
        </button>
      </GlassCard>

      <p style={{textAlign:"center",fontSize:11,color:"#2a3f5f"}}>
        Router PancakeSwap V2 · {PANCAKE_ROUTER.slice(0,10)}...
      </p>
    </div>
  );
}
// ─── CONNECT DAPPS (WALLETCONNECT V2) ───────────────────────────────────────
function ConnectPage({privateKey, address}) {
  const clientRef = useRef(null);
  const scannerRef = useRef(null);
  const [projectId, setProjectId] = useState(() => localStorage.getItem("wc_project_id") || "");
  const [pairUri,   setPairUri]   = useState("");
  const [loading,   setLoading]   = useState(false);
  const [status,    setStatus]    = useState("");
  const [isErr,     setIsErr]     = useState(false);
  const [sessions,  setSessions]  = useState([]);
  const [pending,   setPending]   = useState(null);
  const [scanOn,    setScanOn]    = useState(false);

  const msg = (text, err = false) => {
    setStatus(text);
    setIsErr(err);
  };
  const refreshSessions = useCallback(() => {
    const client = clientRef.current;
    if (!client) return;
    setSessions(Object.values(client.session.getAll()));
  }, []);

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;
      if (scanner) {
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  const initWalletConnect = async () => {
    if (!projectId.trim()) return msg("Project ID WalletConnect requis.", true);
    if (clientRef.current) return msg("WalletConnect déjà initialisé.");

    setLoading(true);
    msg("Initialisation WalletConnect...");
    try {
      localStorage.setItem("wc_project_id", projectId.trim());
      const SignClientModule = await import("@walletconnect/sign-client");
      const SignClient = SignClientModule?.default || SignClientModule;
      const client = await SignClient.init({
        projectId: projectId.trim(),
        metadata: {
          name:"NexWallet",
          description:"NexWallet Connect",
          url:"https://nexwallet.local",
          icons:["https://walletconnect.com/walletconnect-logo.png"],
        },
      });

      client.on("session_proposal", async (proposalEvent) => {
        try {
          const req = proposalEvent.params.requiredNamespaces?.eip155;
          if (!req) {
            await client.rejectSession({
              id: proposalEvent.id,
              reason: { code: 5100, message: "Namespace non supporté" },
            });
            return;
          }

          const chains = req.chains?.length
            ? req.chains
            : CHAIN_LIST.map(c => `eip155:${c.id}`);
          const namespaces = {
            eip155: {
              accounts: chains.map(chain => `${chain}:${address}`),
              methods: [...new Set([...(req.methods || []), ...WC_METHODS])],
              events: [...new Set([...(req.events || []), ...WC_EVENTS])],
            },
          };

          await client.approveSession({ id: proposalEvent.id, namespaces });
          refreshSessions();
          msg("Session DApp approuvée.");
        } catch (e) {
          msg(`Erreur proposition: ${e.message}`, true);
        }
      });

      client.on("session_request", async (requestEvent) => {
        setPending(requestEvent);
      });
      client.on("session_delete", () => {
        refreshSessions();
      });
      client.on("session_expire", () => {
        refreshSessions();
      });

      clientRef.current = client;
      refreshSessions();
      const deeplinkUri = extractWcUri(window.location.href);
      if (deeplinkUri) {
        await client.pair({ uri: deeplinkUri });
        msg("WalletConnect prêt. URI détectée automatiquement depuis le lien.");
      } else {
        msg("WalletConnect prêt. Utilise le scan QR pour connecter une DApp.");
      }
    } catch (e) {
      msg(`Init échouée: ${e.message}`, true);
    }
    setLoading(false);
  };

  const pairWithUri = async (uriInput) => {
    const client = clientRef.current;
    if (!client) return msg("Initialise WalletConnect d'abord.", true);
    const uri = extractWcUri(uriInput);
    if (!uri) return msg("URI WalletConnect invalide.", true);

    setLoading(true);
    msg("Pairing en cours...");
    try {
      await client.pair({ uri });
      setPairUri("");
      msg("Pairing envoyé. Attends la proposition de session.");
    } catch (e) {
      msg(`Pairing échoué: ${e.message}`, true);
    }
    setLoading(false);
  };
  const pair = async () => pairWithUri(pairUri);

  const stopScan = async () => {
    const scanner = scannerRef.current;
    if (!scanner) return;
    try {
      await scanner.stop();
    } catch {
      msg("Le scanner était déjà arrêté.");
    }
    scanner.clear();
    scannerRef.current = null;
    setScanOn(false);
  };

  const startScan = async () => {
    if (!clientRef.current) return msg("Initialise WalletConnect d'abord.", true);
    if (scanOn) return;
    setLoading(true);
    msg("Ouverture caméra...");
    try {
      const mod = await import("html5-qrcode");
      const Html5Qrcode = mod.Html5Qrcode;
      const Html5QrcodeSupportedFormats = mod.Html5QrcodeSupportedFormats;
      const scanner = new Html5Qrcode("wc-qr-reader");
      scannerRef.current = scanner;
      setScanOn(true);
      await scanner.start(
        { facingMode:"environment" },
        { fps:10, qrbox:220, formatsToSupport:[Html5QrcodeSupportedFormats.QR_CODE] },
        async (decodedText) => {
          const uri = extractWcUri(decodedText);
          if (!uri) return;
          await stopScan();
          await pairWithUri(uri);
        },
        () => {}
      );
      msg("Scanner actif. Pointe la caméra vers le QR WalletConnect.");
    } catch (e) {
      setScanOn(false);
      msg(`Impossible d'ouvrir la caméra: ${e.message}`, true);
    }
    setLoading(false);
  };

  const pairFromClipboard = async () => {
    if (!clientRef.current) return msg("Initialise WalletConnect d'abord.", true);
    try {
      const text = await navigator.clipboard.readText();
      const uri = extractWcUri(text);
      if (!uri) return msg("Aucune URI wc trouvée dans le presse-papiers.", true);
      await pairWithUri(uri);
    } catch (e) {
      msg(`Accès presse-papiers refusé: ${e.message}`, true);
    }
  };

  const pairFromPageLink = async () => {
    if (!clientRef.current) return msg("Initialise WalletConnect d'abord.", true);
    const uri = extractWcUri(window.location.href);
    if (!uri) return msg("Aucune URI wc trouvée dans le lien courant.", true);
    await pairWithUri(uri);
  };

  const normalizeTx = (tx = {}) => {
    const out = { ...tx };
    const bigFields = ["gas", "gasLimit", "value", "nonce", "maxFeePerGas", "maxPriorityFeePerGas"];
    for (const field of bigFields) {
      if (out[field] != null && out[field] !== "") out[field] = BigInt(out[field]);
    }
    if (out.chainId != null && out.chainId !== "") out.chainId = Number(out.chainId);
    return out;
  };

  const approveRequest = async () => {
    const client = clientRef.current;
    if (!client || !pending) return;

    const { topic, id, params } = pending;
    const method = params?.request?.method;
    const reqParams = params?.request?.params;
    const chainKey = wcChainToKey(params?.chainId) || "bnb";

    setLoading(true);
    msg(`Signature ${method} en cours...`);
    try {
      const provider = await getProvider(chainKey);
      const signer = new ethers.Wallet(privateKey, provider);
      let result;

      if (method === "personal_sign") {
        const p0 = reqParams?.[0];
        const p1 = reqParams?.[1];
        const raw = ethers.isAddress(p0) ? p1 : p0;
        const payload = typeof raw === "string" && raw.startsWith("0x") ? ethers.getBytes(raw) : String(raw || "");
        result = await signer.signMessage(payload);
      } else if (method === "eth_sign") {
        const raw = reqParams?.[0];
        const payload = typeof raw === "string" && raw.startsWith("0x") ? ethers.getBytes(raw) : String(raw || "");
        result = await signer.signMessage(payload);
      } else if (method === "eth_signTypedData" || method === "eth_signTypedData_v4") {
        const p0 = reqParams?.[0];
        const p1 = reqParams?.[1];
        const typedRaw = ethers.isAddress(p0) ? p1 : p0;
        const typed = typeof typedRaw === "string" ? JSON.parse(typedRaw) : typedRaw;
        const types = { ...(typed?.types || {}) };
        delete types.EIP712Domain;
        result = await signer.signTypedData(typed?.domain || {}, types, typed?.message || {});
      } else if (method === "eth_sendTransaction") {
        const txInput = Array.isArray(reqParams) ? reqParams[0] : reqParams;
        const tx = normalizeTx(txInput);
        if (tx.from && tx.from.toLowerCase() !== signer.address.toLowerCase()) {
          throw new Error("Adresse source non autorisée.");
        }
        const sent = await signer.sendTransaction(tx);
        result = sent.hash;
      } else if (method === "eth_signTransaction") {
        const txInput = Array.isArray(reqParams) ? reqParams[0] : reqParams;
        const tx = normalizeTx(txInput);
        result = await signer.signTransaction(tx);
      } else {
        throw new Error(`Méthode non supportée: ${method}`);
      }

      await client.respond({
        topic,
        response: toJsonRpcResult(id, result),
      });
      setPending(null);
      msg(`Requête ${method} approuvée.`);
    } catch (e) {
      await client.respond({
        topic,
        response: toJsonRpcError(id, e.message || "Requête rejetée", 5001),
      });
      msg(`Requête rejetée: ${e.message}`, true);
      setPending(null);
    }
    setLoading(false);
  };

  const rejectRequest = async () => {
    const client = clientRef.current;
    if (!client || !pending) return;
    const { topic, id } = pending;
    await client.respond({
      topic,
      response: toJsonRpcError(id, "Rejeté par l'utilisateur", 4001),
    });
    setPending(null);
    msg("Requête refusée.");
  };

  const disconnect = async (topic) => {
    const client = clientRef.current;
    if (!client) return;
    try {
      await client.disconnect({
        topic,
        reason: { code: 6000, message: "Session fermée par l'utilisateur" },
      });
      refreshSessions();
      msg("Session déconnectée.");
    } catch (e) {
      msg(`Déconnexion échouée: ${e.message}`, true);
    }
  };

  return (
    <div>
      <GlassCard style={{background:"linear-gradient(135deg,rgba(34,197,94,0.10),rgba(99,102,241,0.10))",border:"1px solid rgba(34,197,94,0.25)"}}>
        <p style={{margin:0,fontSize:16,fontWeight:800}}>Connect DApps</p>
        <p style={{margin:"4px 0 0",fontSize:12,color:"#7a8fb5"}}>WalletConnect v2 · Validation manuelle de chaque signature</p>
      </GlassCard>

      <GlassCard>
        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:6}}>WALLETCONNECT PROJECT ID</label>
        <input value={projectId} onChange={e=>setProjectId(e.target.value)} placeholder="Ton Project ID Reown/WalletConnect" style={{...G.input,marginBottom:10}}/>
        <button onClick={initWalletConnect} disabled={loading} style={G.btn}>
          {loading ? <Spinner/> : "Initialiser WalletConnect"}
        </button>
      </GlassCard>

      <GlassCard>
        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:6}}>PAIRING URI</label>
        <textarea value={pairUri} onChange={e=>setPairUri(e.target.value)} placeholder="wc:..." rows={3} style={{...G.input,resize:"vertical",marginBottom:10}}/>
        <div style={{display:"flex",gap:8,marginBottom:10}}>
          <button onClick={startScan} disabled={loading || !clientRef.current || scanOn} style={{...G.btn,flex:1,padding:"10px"}}>
            Scanner QR
          </button>
          {scanOn && (
            <button onClick={stopScan} style={{...G.btnGhost,flex:1,padding:"10px"}}>
              Stop scan
            </button>
          )}
        </div>
        {scanOn && <div id="wc-qr-reader" style={{marginBottom:10,borderRadius:12,overflow:"hidden"}}/>}
        <div style={{display:"flex",gap:8,marginBottom:10}}>
          <button onClick={pairFromPageLink} disabled={loading || !clientRef.current} style={{...G.btnGhost,flex:1,padding:"10px"}}>
            Depuis le lien
          </button>
          <button onClick={pairFromClipboard} disabled={loading || !clientRef.current} style={{...G.btnGhost,flex:1,padding:"10px"}}>
            Depuis presse-papiers
          </button>
        </div>
        <button onClick={pair} disabled={loading || !clientRef.current} style={G.btn}>
          {loading ? <Spinner/> : "Connecter avec URI détectée"}
        </button>
      </GlassCard>

      {pending && (
        <GlassCard style={{border:"1px solid rgba(245,158,11,0.45)",background:"rgba(245,158,11,0.06)"}}>
          <p style={{margin:"0 0 10px",fontSize:13,fontWeight:800,color:"#f59e0b"}}>Demande de signature</p>
          <div style={{fontSize:12,color:"#c4cfe8",lineHeight:1.7}}>
            <div><strong>Méthode:</strong> {pending?.params?.request?.method}</div>
            <div><strong>Chaîne:</strong> {pending?.params?.chainId}</div>
            <div><strong>Session:</strong> {shortTopic(pending?.topic)}</div>
          </div>
          <pre style={{marginTop:10,background:"rgba(0,0,0,0.25)",padding:10,borderRadius:10,fontSize:11,color:"#a5b4fc",overflow:"auto",maxHeight:140}}>
{JSON.stringify(pending?.params?.request?.params, null, 2)}
          </pre>
          <div style={{display:"flex",gap:10,marginTop:10}}>
            <button onClick={rejectRequest} disabled={loading} style={{...G.btnGhost,flex:1,color:"#f87171",border:"1px solid rgba(248,113,113,0.4)"}}>Refuser</button>
            <button onClick={approveRequest} disabled={loading} style={{...G.btn,flex:1}}>Signer & confirmer</button>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <p style={{margin:"0 0 10px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>SESSIONS ACTIVES</p>
        {sessions.length === 0 && <p style={{fontSize:12,color:"#4a5f82"}}>Aucune session active.</p>}
        {sessions.map((s) => (
          <div key={s.topic} style={{padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}>
              <div style={{minWidth:0}}>
                <div style={{fontSize:13,fontWeight:700}}>{s.peer?.metadata?.name || "DApp"}</div>
                <div style={{fontSize:11,color:"#7a8fb5",wordBreak:"break-all"}}>{s.peer?.metadata?.url || shortTopic(s.topic)}</div>
              </div>
              <button onClick={() => disconnect(s.topic)} style={{...G.btnGhost,width:"auto",padding:"8px 10px",color:"#f87171",border:"1px solid rgba(248,113,113,0.35)"}}>
                Déconnecter
              </button>
            </div>
          </div>
        ))}
      </GlassCard>

      {status && <p style={{fontSize:13,color:isErr?"#f87171":"#4ade80",marginTop:6,textAlign:"center"}}>{status}</p>}
    </div>
  );
}
// ─── HISTORY PAGE ─────────────────────────────────────────────────────────────
function HistoryPage({address}) {
  const [chain,   setChain]   = useState("bnb");
  const [txs,     setTxs]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [status,  setStatus]  = useState("");
  const [apiKey,  setApiKey]  = useState(() => {
    return localStorage.getItem("explorer_api_key_bnb")
      || localStorage.getItem("bscscan_key")
      || "";
  });

  const EXPLORERS = {
    bnb:       { api:"https://api.bscscan.com/api",          name:"BscScan"      },
    ethereum:  { api:"https://api.etherscan.io/api",         name:"Etherscan"    },
    polygon:   { api:"https://api.polygonscan.com/api",      name:"PolygonScan"  },
    arbitrum:  { api:"https://api.arbiscan.io/api",          name:"Arbiscan"     },
    avalanche: { api:"https://api.snowtrace.io/api",         name:"Snowtrace"    },
    base:      { api:"https://api.basescan.org/api",         name:"BaseScan"     },
  };
  const apiStorageKey = `explorer_api_key_${chain}`;

  const loadHistory = async () => {
    setLoading(true);
    setStatus("");
    setTxs([]);
    try {
      const exp = EXPLORERS[chain];
      const key = apiKey.trim();
      const makeUrl = (action) => {
        const u = new URL(exp.api);
        u.searchParams.set("module","account");
        u.searchParams.set("action",action);
        u.searchParams.set("address",address);
        u.searchParams.set("page","1");
        u.searchParams.set("offset","20");
        u.searchParams.set("sort","desc");
        if(key) u.searchParams.set("apikey",key);
        return u.toString();
      };

      const [r1,r2] = await Promise.all([
        fetch(makeUrl("txlist"),  {signal:AbortSignal.timeout(10000)}),
        fetch(makeUrl("tokentx"), {signal:AbortSignal.timeout(10000)}),
      ]);
      const [j1,j2] = await Promise.all([r1.json(), r2.json()]);

      const c    = CHAINS[chain];
      const addr = address.toLowerCase();

      const native = Array.isArray(j1.result) ? j1.result.map(tx=>({
        hash:      tx.hash,
        type:      tx.from.toLowerCase()===addr ? "Envoyé" : "Reçu",
        asset:     c.symbol,
        amount:    parseFloat(ethers.formatEther(tx.value)).toFixed(6),
        direction: tx.from.toLowerCase()===addr ? "out" : "in",
        time:      new Date(Number(tx.timeStamp)*1000).toLocaleString("fr-FR"),
        ts:        Number(tx.timeStamp),
        status:    tx.isError==="1" ? "failed" : "success",
        fee:       parseFloat(ethers.formatEther(BigInt(tx.gasUsed)*BigInt(tx.gasPrice))).toFixed(6),
      })) : [];

      const tokens = Array.isArray(j2.result) ? j2.result.map(tx=>({
        hash:      tx.hash,
        type:      tx.from.toLowerCase()===addr ? "Envoyé" : "Reçu",
        asset:     tx.tokenSymbol,
        amount:    parseFloat(ethers.formatUnits(tx.value, Number(tx.tokenDecimal||18))).toFixed(4),
        direction: tx.from.toLowerCase()===addr ? "out" : "in",
        time:      new Date(Number(tx.timeStamp)*1000).toLocaleString("fr-FR"),
        ts:        Number(tx.timeStamp),
        status:    "success",
        fee:       "",
      })) : [];

      const all = [...native,...tokens].sort((a,b)=>b.ts-a.ts).slice(0,30);
      setTxs(all);
      if(!all.length) setStatus("Aucune transaction trouvée.");
    } catch(e) {
      setStatus(`Erreur: ${e.message}`);
    }
    setLoading(false);
  };

  return (
    <div>
      <GlassCard style={{background:"linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.08))",border:"1px solid rgba(99,102,241,0.2)"}}>
        <p style={{margin:0,fontSize:16,fontWeight:800}}>Historique on-chain</p>
        <p style={{margin:"4px 0 0",fontSize:12,color:"#7a8fb5"}}>Transactions réelles via explorateurs blockchain</p>
      </GlassCard>

      <GlassCard>
        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:8}}>RÉSEAU</label>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
          {CHAIN_LIST.map(ch=>(
            <button key={ch.key} onClick={()=>{
              setChain(ch.key);
              setTxs([]);
              setApiKey(localStorage.getItem(`explorer_api_key_${ch.key}`) || "");
            }} style={{...G.btnGhost,width:"auto",padding:"6px 10px",fontSize:11,background:chain===ch.key?`${ch.color}22`:"rgba(255,255,255,0.04)",border:chain===ch.key?`1px solid ${ch.color}66`:"1px solid rgba(255,255,255,0.10)",color:chain===ch.key?ch.color:"#7a8fb5"}}>
              {ch.icon} {ch.name}
            </button>
          ))}
        </div>

        <label style={{display:"block",fontSize:11,color:"#7a8fb5",fontWeight:700,marginBottom:6}}>API KEY (optionnel, recommandé)</label>
        <div style={{display:"flex",gap:8,marginBottom:14}}>
          <input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder={`Clé ${EXPLORERS[chain]?.name || ""}`} style={{...G.input,flex:1}}/>
          <button onClick={()=>{localStorage.setItem(apiStorageKey, apiKey.trim());}} style={{...G.btnGhost,width:"auto",padding:"10px 14px",whiteSpace:"nowrap"}}>Sauver</button>
        </div>

        <button onClick={loadHistory} disabled={loading} style={{...G.btn,opacity:loading?.7:1}}>
          {loading ? <Spinner/> : "Charger les transactions"}
        </button>
        {status && <p style={{fontSize:13,color:"#7a8fb5",marginTop:10,textAlign:"center"}}>{status}</p>}
      </GlassCard>

      {txs.map((tx,i)=>(
        <GlassCard key={i} style={{padding:"12px 14px",marginBottom:8}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:40,height:40,borderRadius:"50%",background:tx.direction==="in"?"rgba(34,197,94,0.15)":tx.status==="failed"?"rgba(239,68,68,0.15)":"rgba(99,102,241,0.15)",border:`1px solid ${tx.direction==="in"?"rgba(34,197,94,0.3)":tx.status==="failed"?"rgba(239,68,68,0.3)":"rgba(99,102,241,0.3)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>
              {tx.status==="failed"?"✗":tx.direction==="in"?"↓":"↑"}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontWeight:700,fontSize:13}}>{tx.type} {tx.asset}</span>
                <span style={{fontWeight:700,fontSize:13,color:tx.direction==="in"?"#4ade80":tx.status==="failed"?"#f87171":"#a5b4fc"}}>
                  {tx.direction==="in"?"+":"-"}{tx.amount} {tx.asset}
                </span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:11,color:"#7a8fb5"}}>
                <span>{tx.time}</span>
                {tx.status==="failed" && <span style={{color:"#f87171"}}>⚠ Échouée</span>}
              </div>
              <a href={`${CHAINS[chain].explorer}/tx/${tx.hash}`} target="_blank" rel="noreferrer" style={{fontSize:10,color:"#818cf8",textDecoration:"none",fontFamily:"monospace"}}>
                {tx.hash.slice(0,20)}... ↗
              </a>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
);
}
// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
function SettingsPage({onLock, walletMnemonic, address}) {
  const [showSeed, setShowSeed] = useState(false);

  return (
    <div>
      <GlassCard style={{background:"linear-gradient(135deg,rgba(239,68,68,0.08),rgba(99,102,241,0.08))",border:"1px solid rgba(239,68,68,0.2)"}}>
        <p style={{margin:0,fontSize:16,fontWeight:800}}>⚙ Sécurité & Paramètres</p>
        <p style={{margin:"4px 0 0",fontSize:12,color:"#7a8fb5"}}>Gère ton wallet en toute sécurité</p>
      </GlassCard>

      <GlassCard>
        <p style={{margin:"0 0 12px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>INFORMATIONS DU WALLET</p>
        {[
          ["Adresse",     shortAddr(address)],
          ["Type",        "HD Wallet BIP-44"],
          ["Chiffrement", "AES-GCM 256 bits"],
          ["PBKDF2",      "210 000 itérations"],
          ["Stockage",    "Local · 100% privé"],
          ["Réseaux",     "6 chaînes EVM"],
        ].map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:13}}>
            <span style={{color:"#7a8fb5"}}>{k}</span>
            <span style={{fontWeight:600,color:"#a5b4fc"}}>{v}</span>
          </div>
        ))}
      </GlassCard>

      <GlassCard>
        <p style={{margin:"0 0 10px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>SEED PHRASE DE RÉCUPÉRATION</p>
        <p style={{margin:"0 0 12px",fontSize:12,color:"#f59e0b",lineHeight:1.6}}>
          ⚠️ Ne partage jamais ta seed phrase. Quiconque la possède a le contrôle total de tes fonds.
        </p>
        <button onClick={()=>setShowSeed(!showSeed)} style={{...G.btnGhost,marginBottom:12,width:"auto",background:"rgba(245,158,11,0.1)",border:"1px solid rgba(245,158,11,0.3)",color:"#f59e0b",padding:"10px 20px"}}>
          {showSeed ? "🙈 Masquer" : "👁 Afficher la seed phrase"}
        </button>
        {showSeed && walletMnemonic && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,padding:14,background:"rgba(0,0,0,0.3)",borderRadius:12,border:"1px solid rgba(245,158,11,0.2)"}}>
            {walletMnemonic.split(" ").map((w,i)=>(
              <div key={i} style={{padding:"6px 10px",background:"rgba(245,158,11,0.08)",borderRadius:8,fontSize:12,display:"flex",gap:6}}>
                <span style={{color:"#4a5f82",fontSize:10,minWidth:16}}>{i+1}.</span>
                <span style={{fontFamily:"monospace",color:"#fde68a"}}>{w}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <p style={{margin:"0 0 12px",fontSize:11,color:"#7a8fb5",fontWeight:700}}>ACTIONS</p>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <button onClick={onLock} style={{...G.btnGhost,background:"rgba(99,102,241,0.1)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",padding:"12px"}}>
            🔒 Verrouiller la session
          </button>
          <button onClick={()=>{
            if(confirm("⚠️ Supprimer définitivement le wallet local ? Assure-toi d'avoir sauvegardé ta seed.")) {
              localStorage.removeItem("nexwallet_v1");
              sessionStorage.removeItem("nexwallet_session");
              onLock();
            }
          }} style={{...G.btnGhost,background:"rgba(239,68,68,0.08)",border:"1px solid rgba(239,68,68,0.3)",color:"#f87171",padding:"12px"}}>
            🗑 Effacer le wallet local
          </button>
        </div>
      </GlassCard>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authed, setAuthed] = useState({ ok:false });

  const [page, setPage] = useState("portfolio");

  const handleAuth = p => setAuthed({ ok:true, ...p });
  const handleLock = () => {
    sessionStorage.removeItem("nexwallet_session");
    setAuthed({ ok:false });
    setPage("portfolio");
  };

  if (!authed.ok) return <AuthPage onAuth={handleAuth}/>;

  const pages = {
    portfolio: <PortfolioPage address={authed.address}/>,
    send:      <SendPage      privateKey={authed.privateKey}/>,
    receive:   <ReceivePage   address={authed.address}/>,
    swap:      <SwapPage      privateKey={authed.privateKey}/>,
    connect:   <ConnectPage   privateKey={authed.privateKey} address={authed.address}/>,
    history:   <HistoryPage   address={authed.address}/>,
    settings:  <SettingsPage  onLock={handleLock} walletMnemonic={authed.mnemonic} address={authed.address}/>,
  };

  const titles = {
    portfolio:"Portfolio", send:"Envoyer", receive:"Recevoir",
    swap:"🥞 PancakeSwap", connect:"Connect DApps", history:"Historique", settings:"Sécurité",
  };

  return (
    <div style={G.page}>
      <div style={G.orb1}/><div style={G.orb2}/><div style={G.orb3}/>
      <div style={G.container}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 0 14px"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>◈</div>
            <span style={{fontWeight:800,fontSize:17}}>NexWallet</span>
          </div>
          <div style={{...G.badge,padding:"5px 10px",background:"rgba(34,197,94,0.12)",border:"1px solid rgba(34,197,94,0.25)",color:"#4ade80",fontSize:11}}>
            ● {shortAddr(authed.address)}
          </div>
        </div>
        <p style={{margin:"0 0 16px",fontSize:22,fontWeight:800}}>{titles[page]}</p>
        {pages[page]}
      </div>
      <BottomNav page={page} setPage={setPage}/>
    </div>
  );
}
