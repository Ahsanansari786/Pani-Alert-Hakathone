
const store = {
  get(key, fallback=[]){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}},
  set(key, value){localStorage.setItem(key, JSON.stringify(value))}
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function readBookings(){return store.get("bookings",[])}
function readReports(){return store.get("reports",[])}
function addNotification(title, detail){
  const items=store.get("paniNotifications",[]);
  items.unshift({id:Date.now(),title,detail,date:new Date().toLocaleString(),read:false});
  store.set("paniNotifications",items.slice(0,50));
}
function toast(message){const el=document.getElementById("toast");if(el){el.textContent=message;el.hidden=false;setTimeout(()=>el.hidden=true,2600)}else alert(message)}
