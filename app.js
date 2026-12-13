const $=id=>document.getElementById(id);
const chat=$("chat"), dialog=$("prefs");
let messages=JSON.parse(localStorage.getItem("nova_messages")||"[]");
let cfg=JSON.parse(localStorage.getItem("nova_cfg")||'{"endpoint":"","model":"","key":""}');
function draw(){chat.innerHTML="";if(!messages.length){addBubble("bot","Bienvenue dans NOVA AI. Configure un serveur IA dans Réglages.");return}messages.forEach(m=>addBubble(m.role==="user"?"user":"bot",m.content))}
function addBubble(role,text){const d=document.createElement("div");d.className="msg "+role;d.textContent=text;chat.appendChild(d);window.scrollTo(0,document.body.scrollHeight)}
function persist(){localStorage.setItem("nova_messages",JSON.stringify(messages))}
$("settings").onclick=()=>{ $("endpoint").value=cfg.endpoint;$("model").value=cfg.model;$("key").value=cfg.key;dialog.showModal()};
$("cancel").onclick=()=>dialog.close();
$("save").onclick=()=>{cfg={endpoint:$("endpoint").value.trim().replace(/\/$/,""),model:$("model").value.trim(),key:$("key").value.trim()};localStorage.setItem("nova_cfg",JSON.stringify(cfg));dialog.close()};
async function send(){const text=$("prompt").value.trim();if(!text)return;if(!cfg.endpoint||!cfg.model){dialog.showModal();return}
$("prompt").value="";messages.push({role:"user",content:text});persist();draw();const wait=document.createElement("div");wait.className="msg bot";wait.textContent="NOVA réfléchit…";chat.appendChild(wait);
try{const headers={"Content-Type":"application/json"};if(cfg.key)headers.Authorization="Bearer "+cfg.key;
const r=await fetch(cfg.endpoint+"/chat/completions",{method:"POST",headers,body:JSON.stringify({model:cfg.model,messages:messages,stream:false})});
if(!r.ok)throw new Error("Erreur serveur ("+r.status+"). Vérifie l'adresse, le modèle et les autorisations réseau.");
const data=await r.json();const answer=data.choices?.[0]?.message?.content||"Réponse vide du serveur.";messages.push({role:"assistant",content:answer});persist();draw();
}catch(e){wait.textContent="Connexion impossible : "+e.message+"\n\nVérifie que le serveur est allumé, accessible depuis l'iPhone et autorise les requêtes du navigateur."}}
$("send").onclick=send;
$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
draw();