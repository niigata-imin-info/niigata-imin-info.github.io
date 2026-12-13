// ブックマーク（マイリスト）。保存先はこのブラウザの中（localStorage）だけ。
(function(){
  var KEY="niigata-imin-bm";
  function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}fire()}
  var subs=[];
  function fire(){subs.forEach(function(f){try{f()}catch(e){}})}
  var BM={
    list:load,
    has:function(id){return load().some(function(x){return x.id===id})},
    add:function(item){var a=load().filter(function(x){return x.id!==item.id});var d=new Date();item.added=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");a.unshift(item);save(a)},
    remove:function(id){save(load().filter(function(x){return x.id!==id}))},
    toggle:function(item){if(BM.has(item.id)){BM.remove(item.id);return false}BM.add(item);return true},
    onChange:function(f){subs.push(f)},
    // ボタンを作る（item は {id,t,url,area,kind,img}）
    button:function(item){
      var b=document.createElement("button");b.type="button";b.className="bm-btn";
      function paint(){var on=BM.has(item.id);b.setAttribute("aria-pressed",String(on));b.textContent=on?"★ マイリストに入っています":"☆ マイリストに入れる"}
      b.onclick=function(e){e.preventDefault();e.stopPropagation();BM.toggle(item);
        try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:"bm-"+item.id,title:"bookmark",event:true})}catch(_){} };
      paint();BM.onChange(paint);return b;
    }
  };
  window.addEventListener("storage",function(e){if(e.key===KEY)fire()});
  window.BM=BM;

  var css=".bm-btn{font:inherit;font-size:.85rem;font-weight:700;line-height:1.2;padding:7px 12px;min-height:36px;border-radius:999px;border:1.5px solid #b8860b;background:transparent;color:#8a6d1f;cursor:pointer;white-space:nowrap}"
   +".bm-btn[aria-pressed=true]{background:#f6eed6;color:#6b5414;border-color:#8a6d1f}"
   +"@media (prefers-color-scheme:dark){.bm-btn{color:#e0c070;border-color:#e0c070}.bm-btn[aria-pressed=true]{background:#3a3220;color:#f0d890}}"
   +".bm-btn:focus-visible{outline:2px solid #8a6d1f;outline-offset:2px}"
   +".bm-float{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:50;background:#8a6d1f;color:#fff;font-weight:700;font-size:.9rem;padding:10px 16px;border-radius:999px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)}"
   +".card-head .bm-btn{margin-left:auto}";
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  // 議員のページ：カードごとにボタン、右下にマイリストへの入り口
  function initTownPage(){
    var cards=document.querySelectorAll('article.card[id^="m-"]');
    if(!cards.length)return;
    var page=location.pathname.split("/").pop()||"index.html";
    var town=(document.title.match(/^(.+?[市町村])/)||[,""])[1];
    cards.forEach(function(c){
      var head=c.querySelector(".card-head");if(!head)return;
      var nmEl=head.querySelector(".nm");var nm=nmEl?nmEl.textContent.trim():c.id.slice(2);
      var sum=c.querySelector(".sum");
      head.appendChild(BM.button({id:"giin:"+page+"#"+c.id,t:town+" "+nm+"議員の発言",url:page+"#"+encodeURIComponent(c.id),area:town,kind:"議員の発言",note:sum?sum.textContent.trim().slice(0,80):""}));
    });
    var a=document.createElement("a");a.className="bm-float";a.href="index.html#mylist";
    function paint(){a.textContent="★ マイリスト（"+BM.list().length+"）"}
    paint();BM.onChange(paint);document.body.appendChild(a);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initTownPage);else initTownPage();
})();
