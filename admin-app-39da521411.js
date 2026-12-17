import{c as createRoot,r as React,h as HAS_BACKEND,s as supabase,S as SUPABASE_URL}from"./styles-D0VJatqJ.js";
const e=React.createElement;
const pick=(o,keys,def="")=>{for(const k of keys)if(o&&o[k]!==void 0&&o[k]!==null&&o[k]!=="")return o[k];return def};
const money=v=>Number(v||0).toLocaleString("en-US")+" ج.م";
const when=v=>{try{return new Date(v).toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch{return""}};
const STATUS={pending:"مستني",approved:"متفعّل",rejected:"مرفوض",active:"مفعّل",paid:"مدفوع"};
const statusAr=v=>STATUS[v]||v||"—";
const errText=err=>{const raw=err&&(err.message||err.hint||err.error_description);return raw?String(raw):"حصلت مشكلة مش معروفة."};
const isAuthError=err=>{const c=String(err&&err.code||"");const s=Number(err&&err.status||0);return c==="PGRST301"||c==="401"||s===401||/jwt|token|session/i.test(String(err&&err.message||""))};

let installPrompt=null;
window.addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();installPrompt=ev;});
function AdminInstall({compact=false}){
  const standalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const [installed,setInstalled]=React.useState(standalone),[help,setHelp]=React.useState(false);
  React.useEffect(()=>{const f=()=>{installPrompt=null;setInstalled(true);};window.addEventListener("appinstalled",f);return()=>window.removeEventListener("appinstalled",f);},[]);
  if(installed)return null;
  const install=async()=>{const p=installPrompt;if(!p){setHelp(x=>!x);return;}installPrompt=null;try{await p.prompt();if((await p.userChoice)?.outcome==="accepted")setInstalled(true);}catch{setHelp(true);}};
  const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  return e("div",{className:compact?"admin-install compact":"admin-install"},[
    e("button",{key:"b",type:"button",className:compact?"iconbtn":"gbtn ghost","aria-label":"ثبّت لوحة الإدارة","aria-expanded":help,onClick:install},compact?"⤓":"ثبّت التطبيق على الشاشة الرئيسية"),
    help&&e("p",{key:"h",className:"admin-install-help",role:"status"},ios?"افتح اللينك في سفاري، واضغط مشاركة، وبعدين إضافة إلى الشاشة الرئيسية.":"افتح اللينك في Chrome، واضغط على النقط التلاتة، وبعدين تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.")
  ]);
}
async function callAction(name,id){
  const tries=[{p_payment_id:id},{payment_id:id},{p_id:id}];
  let last=null;
  for(const args of tries){const{data,error}=await supabase.rpc(name,args);if(!error)return{ok:true,data};last=error;}
  return{ok:false,error:last};
}
function Viewer({url,onClose}){
  React.useEffect(()=>{
    const onPop=()=>onClose(false);
    window.addEventListener("popstate",onPop);
    return()=>window.removeEventListener("popstate",onPop);
  },[onClose]);
  return e("div",{className:"rcpt",role:"dialog","aria-modal":"true",onClick:()=>onClose(true)},[
    e("img",{key:"i",src:url,alt:"إيصال التحويل"}),
    e("a",{key:"o",className:"rcpt-open",href:url,target:"_blank",rel:"noopener"},["فتح بالحجم الكامل"]),
    e("button",{key:"x",type:"button",className:"rcpt-x",onClick:ev=>{ev.stopPropagation();onClose(true)},"aria-label":"إغلاق"},"✕")
  ]);
}
function openViewer(setViewer,url){
  try{history.pushState({receipt:1},"")}catch{}
  setViewer(url);
}
function Row({row,receiptUrl,busy,onAsk}){
  const id=pick(row,["id","payment_id"]);
  const uid=pick(row,["user_id","uid"]);
  const name=pick(row,["payer_name","name","full_name","customer_name"])||(uid?"حساب "+String(uid).slice(0,8):"بدون اسم");
  const email=pick(row,["payer_email","email","user_email"]);
  const amount=pick(row,["amount_egp","amount","total"],0);
  const method=pick(row,["method","payment_method"]);
  const ref=pick(row,["reference","ref"]);
  const plan=pick(row,["plan"]);
  const created=pick(row,["created_at","created","sent_at"]);
  const decided=pick(row,["reviewed_at","decided_at","updated_at"]);
  const status=pick(row,["status"]);
  const url=receiptUrl[id];
  const [zoom,setZoom]=React.useState(null);
  const noReceipt=!url;
  return e(React.Fragment,null,[
    e("div",{key:"r",className:"payrow"},[
      url?e("button",{key:"s",type:"button",className:"shot",onClick:()=>openViewer(setZoom,url),"aria-label":"عرض صورة التحويل بالحجم الكامل"},e("img",{src:url,alt:"إيصال التحويل"}))
         :e("div",{key:"s",className:"shot"},e("span",null,"مفيش صورة")),
      e("div",{key:"p",className:"pinfo"},[
        e("div",{key:"n",className:"nm"},name),
        email&&e("div",{key:"e",className:"em ltr"},email),
        e("div",{key:"m1",className:"meta"},[money(amount)," · ",method||"—"]),
        (plan||ref)&&e("div",{key:"m2",className:"meta dim"},[plan?"خطة "+plan:"",plan&&ref?" · ":"",ref?"مرجع "+ref:""]),
        e("div",{key:"m3",className:"meta dim"},when(created)),
        status&&status!=="pending"&&e("div",{key:"m4",className:"meta dim"},["الحالة: "+statusAr(status)]),
        status&&status!=="pending"&&decided&&e("div",{key:"m5",className:"meta dim"},["القرار: "+when(decided)]),
        noReceipt&&status==="pending"&&e("div",{key:"w",className:"warn"},"مفيش إيصال متاح للتحويل ده، فمينفعش يتفعّل.")
      ]),
      status==="pending"&&e("div",{key:"a",className:"pacts"},[
        e("button",{key:"ok",className:"ok",disabled:busy||noReceipt,title:noReceipt?"مفيش إيصال":undefined,onClick:()=>onAsk("approve_payment",row)},"تفعيل"),
        e("button",{key:"no",className:"no",disabled:busy,onClick:()=>onAsk("reject_payment",row)},"رفض")
      ])
    ]),
    zoom&&e(Viewer,{key:"v",url:zoom,onClose:back=>{setZoom(null);if(back){try{history.back()}catch{}}}})
  ]);
}
function ConfirmSheet({action,row,receiptUrl,busy,onCancel,onConfirm}){
  const id=pick(row,["id","payment_id"]);
  const uid=pick(row,["user_id","uid"]);
  const name=pick(row,["payer_name","name","full_name","customer_name"])||(uid?"حساب "+String(uid).slice(0,8):"بدون اسم");
  const amount=pick(row,["amount_egp","amount","total"],0);
  const ref=pick(row,["reference","ref"]);
  const plan=pick(row,["plan"]);
  const method=pick(row,["method","payment_method"]);
  const url=receiptUrl[id];
  const approve=action==="approve_payment";
  const [zoom,setZoom]=React.useState(null);
  const rows=[["المبلغ",money(amount)],["المرجع",ref||"—"],["الحساب",name],["الخطة",plan||"—"],["الطريقة",method||"—"]];
  return e(React.Fragment,null,[
    e("div",{key:"s",className:"sheet",role:"dialog","aria-modal":"true"},[
      e("div",{key:"c",className:"sheet-card"},[
        e("h2",{key:"h"},"تأكيد "+ (approve?"التفعيل":"الرفض")),
        e("div",{key:"r",className:"sheet-rows"},rows.map(([k,v])=>e("div",{key:k,className:"sheet-row"},[e("span",null,k),e("b",{className:/^[A-Za-z0-9@._-]+$/.test(String(v))?"ltr":undefined},String(v))]))),
        e("div",{key:"p",className:"sheet-proof"},[
          url?e("button",{type:"button",className:"proofbtn",onClick:()=>openViewer(setZoom,url),"aria-label":"عرض الإيصال بالحجم الكامل"},[
            e("img",{key:"i",className:"sheet-img",src:url,alt:"إيصال التحويل"}),
            e("span",{key:"s",className:"proofhint"},"اضغط لعرض الصورة بالحجم الكامل")
          ]):e("div",{key:"n",className:"proofbtn empty"},e("span",null,"مفيش صورة تحويل مرفوعة"))
        ]),
        approve&&!url&&e("p",{key:"w",className:"warn"},"مفيش إيصال متاح، مش هينفع تفعيل قبل ما الصورة تتفتح."),
        e("div",{key:"a",className:"sheet-actions"},[
          e("button",{key:"x",type:"button",className:"gbtn ghost",disabled:busy,onClick:onCancel},"رجوع"),
          e("button",{key:"y",type:"button",className:approve?"gbtn okbig":"gbtn nobig",disabled:busy||(approve&&!url),onClick:()=>onConfirm(action,id)},busy?"بنسجّل…":(approve?"أيوه، فعّل":"أيوه، ارفض"))
        ])
      ])
    ]),
    zoom&&e(Viewer,{key:"v",url:zoom,onClose:back=>{setZoom(null);if(back){try{history.back()}catch{}}}})
  ]);
}
function PendingList({rows,receiptUrl,busy,onAsk}){
  if(!rows.length)return e("div",{className:"empty"},[e("div",{key:"i",className:"empty-ic"},"✓"),e("b",{key:"b"},"مفيش حد مستني"),e("p",{key:"p"},"مفيش تحويلات محتاجة مراجعتك دلوقتي.")]);
  return e("div",{className:"adm-list"},rows.map(r=>e(Row,{key:pick(r,["id","payment_id"]),row:r,receiptUrl,busy,onAsk})));
}
function DoneList({rows,receiptUrl,busy,onAsk}){
  if(!rows.length)return e("div",{className:"empty"},e("b",null,"لسه مفيش حاجة اتقفلت"));
  return e("div",{className:"adm-list"},rows.map(r=>e(Row,{key:pick(r,["id","payment_id"]),row:r,receiptUrl,busy,onAsk})));
}
function Stats({token,onNeedAuth}){
  const [s,setS]=React.useState({loading:true});
  React.useEffect(()=>{(async()=>{
    try{
      const res=await fetch(SUPABASE_URL+"/functions/v1/admin-stats",{headers:{Authorization:"Bearer "+token}});
      if(res.status===401||res.status===403)return setS({denied:res.status===401?"signed_out":"not_admin"});
      if(!res.ok)return setS({error:"السيرفر رجّع "+res.status});
      setS({data:await res.json()});
    }catch(err){setS({error:"مش قادر أوصل للسيرفر. "+errText(err)})}
  })()},[token]);
  if(s.loading)return e("div",{className:"empty"},e("b",null,"بنجيب الأرقام…"));
  if(s.denied)return e("div",{className:"empty"},[
    e("div",{key:"i",className:"empty-ic"},"🔒"),
    e("b",{key:"b"},"مش مسموح"),
    e("p",{key:"p"},s.denied==="not_admin"?"الحساب ده مش أدمن على الكورس.":"محتاج تدخل تاني."),
    e("button",{key:"a",className:"gbtn",style:{marginTop:14},onClick:onNeedAuth},"سجّل دخول بحساب تاني")
  ]);
  if(s.error)return e("div",{className:"empty"},[e("b",{key:"b"},s.error),e("button",{key:"a",className:"gbtn",style:{marginTop:14},onClick:onNeedAuth},"سجّل دخول بحساب تاني")]);
  const d=s.data||{},subs=d.active_subscriptions||{},series=d.series_30d||[];
  const max=Math.max(1,...series.map(t=>Number(t.visits||0)));
  const fresh=!Number(d.visits_total||0)&&!Number(d.revenue_total_egp||0);
  return e("div",{className:"stats admin-stats-stack"},[
    e("div",{key:"c",className:"cards"},[
      e("div",{key:"1",className:"scard"},[e("b",null,Number(d.visits_total||0).toLocaleString("en-US")),e("span",null,"زيارات")]),
      e("div",{key:"2",className:"scard"},[e("b",null,Number(d.visitors_unique||0).toLocaleString("en-US")),e("span",null,"زوار مختلفين")]),
      e("div",{key:"3",className:"scard"},[e("b",null,Number(d.signups||0).toLocaleString("en-US")),e("span",null,"تسجيلات")]),
      e("div",{key:"4",className:"scard"},[e("b",null,Number(d.revenue_total_egp||0).toLocaleString("en-US")),e("span",null,"إيراد ج.م")])
    ]),
    fresh&&e("p",{key:"h",className:"hint"},"الأرقام دي بتبدأ من أول ما التتبع اشتغل، فمفيش تاريخ قبل كده."),
    e("div",{key:"s1",className:"sec"},[e("h2",null,"آخر 30 يوم"),e("span",null,"زيارات في اليوم")]),
    e("div",{key:"sp",className:"spark"},series.map((t,i)=>e("i",{key:i,style:{height:Math.max(3,Math.round(Number(t.visits||0)/max*60))+"px"},title:String(t.visits||0)}))),
    e("div",{key:"s2",className:"sec"},[e("h2",null,"الاشتراكات المفتوحة"),e("span",null,Object.values(subs).reduce((a,b)=>a+Number(b||0),0)+" حساب")]),
    e("div",{key:"m1",className:"menu"},Object.keys(subs).length?Object.entries(subs).map(([k,v])=>e("div",{key:k,className:"mi"},[e("div",{className:"tx"},k),e("div",{className:"rt"},v)])):[e("div",{key:"n",className:"mi"},[e("div",{className:"tx"},"مفيش اشتراكات مفعّلة"),e("div",{className:"rt"},"0")])]),
    e("div",{key:"s3",className:"sec"},[e("h2",null,"الدروس الأكتر فتحاً"),e("span",null,"أعلى 10")]),
    e("div",{key:"m2",className:"menu"},(d.top_lessons||[]).length?(d.top_lessons||[]).map(t=>e("div",{key:t.lesson,className:"mi"},[e("div",{className:"tx"},"الدرس "+t.lesson),e("div",{className:"rt"},t.plays)])):[e("div",{className:"mi"},[e("div",{className:"tx"},"لسه مفيش دروس اتفتحت"),e("div",{className:"rt"},"0")])]),
    e("div",{key:"m3",className:"menu",style:{marginTop:10}},[
      e("div",{key:"a",className:"mi"},[e("div",{className:"tx"},"حسابات"),e("div",{className:"rt"},d.accounts_total||0)]),
      e("div",{key:"b",className:"mi"},[e("div",{className:"tx"},"حسابات مفعّلة"),e("div",{className:"rt"},d.activated_accounts||0)]),
      e("div",{key:"c",className:"mi"},[e("div",{className:"tx"},"إيراد آخر 30 يوم"),e("div",{className:"rt"},Number(d.revenue_last_30d_egp||0).toLocaleString("en-US"))]),
      e("div",{key:"d",className:"mi"},[e("div",{className:"tx"},"تحويلات مستنية"),e("div",{className:"rt"},d.pending_payments||0)])
    ])
  ]);
}
function SignIn({notice}){
  const [err,setErr]=React.useState(notice||""),[busy,setBusy]=React.useState(false);
  const go=async()=>{setBusy(true);setErr("");try{const back=window.location.origin+window.location.pathname;const{error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:back,queryParams:{prompt:"select_account"}}});if(error)throw error;}catch(x){setErr("الدخول مش شغال دلوقتي. جرّب تاني.");setBusy(false);}};
  return e("div",{className:"app"},e("div",{className:"scroll"},[
    e("div",{key:"h",className:"signhero"},[e("div",{className:"mark big-mark"},"م"),e("h1",null,"إدارة مصري إنجلش"),e("p",null,"لوحة المتابعة دي لصاحب الكورس بس. الدخول بحساب جوجل، والسيرفر هو اللي بيحدد مين يقدر يشوف.")]),
    e("div",{key:"a",style:{padding:"18px 16px 0"}},[
      e("button",{key:"g",className:"gbtn",onClick:go,disabled:busy},busy?"بنسجل دخولك…":"الدخول بجوجل"),
      e(AdminInstall,{key:"i"}),
      err&&e("div",{key:"e",className:"errchip",style:{marginTop:12}},err)
    ])
  ]));
}
function App(){
  const [session,setSession]=React.useState(null);
  const [ready,setReady]=React.useState(false);
  const [tab,setTab]=React.useState("pending");
  const [pending,setPending]=React.useState([]);
  const [done,setDone]=React.useState([]);
  const [error,setError]=React.useState("");
  const [busy,setBusy]=React.useState(false);
  const [urls,setUrls]=React.useState({});
  const [ask,setAsk]=React.useState(null);
  const [toast,setToast]=React.useState("");
  const [needAuth,setNeedAuth]=React.useState(false);
  React.useEffect(()=>{
    if(!HAS_BACKEND){setReady(true);return;}
    supabase.auth.getSession().then(({data})=>{setSession(data.session||null);setReady(true)});
    const{data:sub}=supabase.auth.onAuthStateChange((_ev,s)=>setSession(s));
    return()=>sub&&sub.subscription&&sub.subscription.unsubscribe();
  },[]);
  const load=async()=>{
    setError("");
    const p=await supabase.from("payments").select("*").eq("status","pending").order("created_at",{ascending:false});
    if(p.error){if(isAuthError(p.error)){setNeedAuth(true);return;}setError("السيرفر رفض قراءة التحويلات: "+errText(p.error));setPending([]);return;}
    setPending(p.data||[]);
    const d=await supabase.from("payments").select("*").in("status",["approved","rejected","active","paid"]).order("created_at",{ascending:false}).limit(30);
    if(d.error){if(isAuthError(d.error)){setNeedAuth(true);return;}setError("السيرفر رفض قراءة المنتهيين: "+errText(d.error));}
    else setDone(d.data||[]);
    const map={};
    for(const row of [...(p.data||[]),...(d.data||[])]){
      const raw=pick(row,["receipt_url","receipt_path","receipt","proof_url"]);
      if(!raw)continue;
      const path=String(raw).replace(/^receipts\//,"");
      const{data,error:serr}=await supabase.storage.from("receipts").createSignedUrl(path,600);
      if(data&&data.signedUrl)map[pick(row,["id","payment_id"])]=data.signedUrl;
      else if(serr)setError("مش قادر أفتح صورة إيصال: "+errText(serr));
    }
    setUrls(map);
  };
  React.useEffect(()=>{if(session)load()},[session]);
  const refresh=async()=>{setBusy(true);try{await load()}finally{setBusy(false)}};
  const signOut=async()=>{try{await supabase.auth.signOut()}catch{}location.reload();};
  const confirm=async(action,id)=>{
    setBusy(true);setError("");
    const res=await callAction(action,id);
    setBusy(false);
    if(!res.ok){setError("السيرفر رفض: "+errText(res.error));setAsk(null);return;}
    setAsk(null);setToast(action==="approve_payment"?"اتفعّل":"اترفض");setTimeout(()=>setToast(""),2000);
    await load();
  };
  if(!ready)return e("div",{className:"app"},e("div",{className:"scroll"},e("div",{className:"empty"},e("b",null,"لحظة…"))));
  if(!HAS_BACKEND)return e("div",{className:"app"},e("div",{className:"scroll"},e("div",{className:"empty"},[e("b",{key:"b"},"مفيش سيرفر متوصل"),e("p",{key:"p"},"الصفحة دي محتاجة الاتصال بالسيرفر.")])));
  if(!session||needAuth)return e(SignIn,{notice:needAuth?"الجلسة انتهت. سجّل دخول بحساب تاني.":""});
  const count=pending.length;
  return e("div",{className:"app"},[
    e("header",{key:"h",className:"top"},[
      e("div",{key:"m",className:"mark"},"م"),
      e("div",{key:"t",style:{flex:1}},[e("div",{key:"a",className:"ttl"},"إدارة مصري إنجلش"),e("div",{key:"b",className:"sub"},session.user&&session.user.email)]),
      e(AdminInstall,{key:"i",compact:true}),
      e("button",{key:"r",className:"iconbtn",disabled:busy,onClick:refresh,"aria-label":"تحديث"},busy?"…":"↻"),
      e("button",{key:"o",className:"iconbtn","aria-label":"خروج",title:"خروج",disabled:busy,onClick:signOut},"⎋")
    ]),
    e("div",{key:"tabs",className:"tabs"},[
      e("button",{key:"p",className:tab==="pending"?"on":"",onClick:()=>setTab("pending")},["المستنيين ",count>0&&e("i",{key:"c",className:"cnt"},count)]),
      e("button",{key:"s",className:tab==="stats"?"on":"",onClick:()=>setTab("stats")},"الإحصائيات"),
      e("button",{key:"d",className:tab==="done"?"on":"",onClick:()=>setTab("done")},"المنتهيين")
    ]),
    e("div",{key:"sc",className:"scroll",onTouchStart:ev=>{ev.currentTarget.dataset.y=ev.touches[0].clientY},onTouchEnd:ev=>{const dy=Number(ev.currentTarget.dataset.y||0);if(ev.changedTouches[0].clientY-dy>70&&ev.currentTarget.scrollTop<=0&&!busy)refresh();}},[
      error&&e("div",{key:"e",className:"errbox"},[e("b",null,"مشكلة: "),error]),
      tab==="pending"&&e(PendingList,{key:"pl",rows:pending,receiptUrl:urls,busy,onAsk:(a,row)=>setAsk({action:a,row})}),
      tab==="stats"&&e(Stats,{key:"st",token:session.access_token,onNeedAuth:signOut}),
      tab==="done"&&e(DoneList,{key:"dl",rows:done,receiptUrl:urls,busy,onAsk:(a,row)=>setAsk({action:a,row})})
    ]),
    ask&&e(ConfirmSheet,{key:"cf",action:ask.action,row:ask.row,receiptUrl:urls,busy,onCancel:()=>setAsk(null),onConfirm:confirm}),
    toast&&e("div",{key:"tb",className:"updbar"},e("span",null,toast))
  ]);
}
createRoot(document.getElementById("root")).render(e(App));
if("serviceWorker"in navigator&&location.protocol==="https:"){
  window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(()=>{})});
}
