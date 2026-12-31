(function(){
"use strict";
/* قائمة الهاتف */
var burger=document.querySelector(".burger"),nav=document.querySelector("nav.main");
if(burger&&nav){burger.addEventListener("click",function(){
  var open=nav.classList.toggle("open");
  burger.setAttribute("aria-expanded",open?"true":"false");
});}

/* بحث وفلاتر الصفحة الرئيسية */
var search=document.getElementById("hammam-search");
var cards=Array.prototype.slice.call(document.querySelectorAll("[data-card]"));
if(search&&cards.length){
  var state={region:"all",lodging:false,family:false,q:""};
  var count=document.getElementById("result-count");
  var empty=document.getElementById("no-results");
  function apply(){
    var shown=0;
    cards.forEach(function(c){
      var ok=true;
      if(state.region!=="all"&&c.getAttribute("data-region")!==state.region)ok=false;
      if(state.lodging&&c.getAttribute("data-lodging")!=="1")ok=false;
      if(state.family&&c.getAttribute("data-family")!=="1")ok=false;
      if(state.q&&c.getAttribute("data-search").indexOf(state.q)===-1)ok=false;
      c.style.display=ok?"":"none";
      if(ok)shown++;
    });
    if(count)count.textContent="يظهر الآن "+shown+" من "+cards.length+" حمامًا";
    if(empty)empty.style.display=shown?"none":"";
  }
  search.addEventListener("input",function(){state.q=search.value.trim();apply();});
  document.querySelectorAll("[data-filter-region]").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll("[data-filter-region]").forEach(function(x){x.classList.remove("on");});
      b.classList.add("on");state.region=b.getAttribute("data-filter-region");apply();
    });
  });
  document.querySelectorAll("[data-filter-toggle]").forEach(function(b){
    b.addEventListener("click",function(){
      var k=b.getAttribute("data-filter-toggle");
      state[k]=!state[k];b.classList.toggle("on",state[k]);
      b.setAttribute("aria-pressed",state[k]?"true":"false");apply();
    });
  });
  apply();
}

/* أداة أقرب حمام إليّ */
var wilayaSel=document.getElementById("wilaya-select");
var dataEl=document.getElementById("hammam-data");
if(wilayaSel&&dataEl){
  var hammams=JSON.parse(dataEl.textContent);
  var out=document.getElementById("nearest-results");
  function distKm(a,b,c,d){
    var R=6371,p=Math.PI/180;
    var h=Math.sin((c-a)*p/2)*Math.sin((c-a)*p/2)+
      Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)*Math.sin((d-b)*p/2);
    return 2*R*Math.asin(Math.sqrt(h));
  }
  function render(){
    var opt=wilayaSel.options[wilayaSel.selectedIndex];
    if(!opt||!opt.value){out.innerHTML="";return;}
    var lat=parseFloat(opt.getAttribute("data-lat")),lon=parseFloat(opt.getAttribute("data-lon"));
    var sorted=hammams.map(function(h){
      return {h:h,d:distKm(lat,lon,h.lat,h.lon)};
    }).sort(function(x,y){return x.d-y.d;});
    var html='<ol class="rank-list">';
    sorted.forEach(function(r){
      html+='<li><div><a href="'+r.h.url+'"><b>'+r.h.name+'</b></a>'+
        '<div style="color:#5a737c;font-size:.92rem">ولاية '+r.h.wilaya+
        (r.h.lodging?' · توجد إقامة':'')+(r.h.family?' · مناسب للعائلات':'')+'</div></div>'+
        '<span class="dist">≈ '+Math.round(r.d)+' كم</span></li>';
    });
    html+="</ol>";
    out.innerHTML=html;
    try{localStorage.setItem("hammamat-wilaya",opt.value);}catch(e){}
  }
  wilayaSel.addEventListener("change",render);
  try{
    var saved=localStorage.getItem("hammamat-wilaya");
    if(saved){wilayaSel.value=saved;if(wilayaSel.value)render();}
  }catch(e){}
}

/* قائمة التحضير التفاعلية */
var checkWrap=document.getElementById("prep-checklist");
if(checkWrap){
  var boxes=Array.prototype.slice.call(checkWrap.querySelectorAll("input[type=checkbox]"));
  var bar=document.getElementById("prep-progress");
  var label=document.getElementById("prep-label");
  var KEY="hammamat-prep-v1";
  function save(){
    var state={};
    boxes.forEach(function(b){state[b.id]=b.checked;});
    try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}
  }
  function refresh(){
    var done=0;
    boxes.forEach(function(b){
      b.closest("li").classList.toggle("done",b.checked);
      if(b.checked)done++;
    });
    if(bar)bar.style.width=(boxes.length?Math.round(done/boxes.length*100):0)+"%";
    if(label)label.textContent="جهّزت "+done+" من "+boxes.length+" عناصر";
  }
  try{
    var savedState=JSON.parse(localStorage.getItem(KEY)||"{}");
    boxes.forEach(function(b){if(savedState[b.id])b.checked=true;});
  }catch(e){}
  boxes.forEach(function(b){b.addEventListener("change",function(){save();refresh();});});
  var reset=document.getElementById("prep-reset");
  if(reset)reset.addEventListener("click",function(){
    boxes.forEach(function(b){b.checked=false;});save();refresh();
  });
  refresh();
}

/* نموذج اتصل بنا: نسخ رسالة جاهزة */
var contactBtn=document.getElementById("contact-copy");
if(contactBtn){
  var fields=["c-name","c-email","c-type","c-msg"];
  var preview=document.getElementById("contact-preview");
  function buildMsg(){
    var name=document.getElementById("c-name").value.trim();
    var email=document.getElementById("c-email").value.trim();
    var type=document.getElementById("c-type").value;
    var msg=document.getElementById("c-msg").value.trim();
    var lines=["الموضوع: "+type];
    if(name)lines.push("الاسم: "+name);
    if(email)lines.push("بريد الرد: "+email);
    lines.push("",msg||"(اكتب رسالتك هنا)");
    return lines.join("\n");
  }
  function refreshPreview(){if(preview)preview.value=buildMsg();}
  fields.forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.addEventListener("input",refreshPreview);
  });
  refreshPreview();
  contactBtn.addEventListener("click",function(){
    var text=buildMsg();
    function done(){contactBtn.textContent="تم النسخ ✓ الصقها في بريدك"; 
      setTimeout(function(){contactBtn.textContent="نسخ الرسالة الجاهزة";},2600);}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done,function(){
        if(preview){preview.select();document.execCommand("copy");done();}
      });
    }else if(preview){preview.select();document.execCommand("copy");done();}
  });
}
})();

/* scroll reveal animations */
(function(){
  "use strict";
  var els=document.querySelectorAll(".card,article.page,.panel,section.block,.fact,.related a,.rank-list li,.check-list li,.faq details,.toc,.note,.table-wrap");
  if(!els.length)return;
  if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!("IntersectionObserver" in window))return;
  els.forEach(function(el,i){
    el.classList.add("reveal");
    el.style.transitionDelay=((i%4)*60)+"ms";
  });
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        en.target.classList.add("in");
        en.target.style.transitionDelay="0ms";
        io.unobserve(en.target);
      }
    });
  },{threshold:.08,rootMargin:"0px 0px -40px 0px"});
  els.forEach(function(el){io.observe(el);});
})();
