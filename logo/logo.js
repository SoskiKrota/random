(function(){
var ALL=[["#ef5f58",2],["#a274ff",262],["#6fcf7a",127],["#e38a64",18],["#5f82f5",226],["#9fb768",78],["#f6b9ca",343],["#eee47d",55],["#df7736",23],["#f6affd",295],["#8d95ef",235],["#ffb53e",37]];
var INK="#fdefe6",TAU=Math.PI*2;
var NAMES=["Свет по буквам","Прилив","Капля чернил","Тихое дыхание","Звёздная пыль","Лунный луч","Тонкий контур","Северное сияние","Мягкий фокус","Листья на ветру"];
var TEXT=["Новый цвет переходит от буквы к букве, словно по слову проходит тёплый свет.",
"Цвет поднимается снизу, как вода, с мягкой волнистой кромкой.",
"Цвет растекается каплей от того места, где вы коснулись слова.",
"Вокруг слова медленно разгорается свечение, и вместе с ним меняется цвет.",
"Слово рассыпается в пылинки и собирается снова уже другим.",
"Косой луч неторопливо проходит по слову и оставляет за собой новый цвет.",
"Цвет сначала обводит края букв, а потом тихо наполняет их.",
"Внутри букв колышется завеса, как полярное сияние.",
"Слово уходит в дымку и возвращается чётким уже в новом цвете.",
"Буквы по очереди переворачиваются, как листья, показывая другую сторону."];
var DUR=[3.4,3.8,4,4.2,4.6,4.4,4.6,4.8,4.4,4.2];

function clamp(x){return x<0?0:x>1?1:x}
function sm(x){x=clamp(x);return x*x*(3-2*x)}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
function mix(a,b,t){var x=rgb(a),y=rgb(b);return"#"+x.map(function(v,i){return("0"+Math.round(v+(y[i]-v)*clamp(t)).toString(16)).slice(-2)}).join("")}
function rgba(h,a){return"rgba("+rgb(h)+","+clamp(a)+")"}
function hash(n){var s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)}

/* одно слово на холсте; поля вокруг букв, чтобы ничего не обрезалось */
function Word(el){
  function canvas(){return document.createElement("canvas")}
  var cv=canvas(),g=cv.getContext("2d"),off=canvas(),o=off.getContext("2d"),mask=canvas(),m=mask.getContext("2d");
  var span=el.querySelector("span"),w={el:el,g:g};
  w.size=function(){
    var f=parseFloat(getComputedStyle(el).fontSize),d=Math.min(window.devicePixelRatio||1,3),tw=span.offsetWidth,px=Math.round(f*.9),py=Math.round(f*.9);
    var W=tw+2*px,H=f+2*py;
    w.f=f;w.d=d;w.W=W;w.H=H;w.x0=px;w.tw=tw;
    [cv,off,mask].forEach(function(c){c.width=Math.ceil(W*d);c.height=Math.ceil(H*d)});
    cv.style.width=cv.width/d+"px";cv.style.height=cv.height/d+"px";
    cv.style.left=(span.offsetLeft-px)+"px";cv.style.top=(span.offsetTop-py)+"px";
    [g,o,m].forEach(function(c){c.setTransform(d,0,0,d,0,0);c.font=f+"px Gwen,Georgia,serif";c.textBaseline="alphabetic"});
    var a=g.measureText("random").actualBoundingBoxAscent||f*.7,x=g.measureText("x").actualBoundingBoxAscent||f*.48;
    w.base=py+(f+a)/2;w.top=w.base-a;w.mid=w.base-x/2;
    w.L="random".split("").map(function(ch,i){var l=px+g.measureText("random".slice(0,i)).width,r=px+g.measureText("random".slice(0,i+1)).width;return{ch:ch,x:l,w:r-l,c:(l+r)/2}});
    m.fillStyle="#000";m.fillText("random",px,w.base);
    w.pts=null;
  };
  w.word=function(c){c.font=g.font;c.textBaseline="alphabetic";c.fillText("random",w.x0,w.base)};
  /* цвета рисуются на отдельном слое и вырезаются по форме букв */
  w.fill=function(paint){
    o.save();o.clearRect(0,0,w.W,w.H);paint(o);
    o.globalAlpha=1;o.globalCompositeOperation="destination-in";o.setTransform(1,0,0,1,0,0);o.shadowColor="transparent";o.drawImage(mask,0,0);o.restore();
    g.drawImage(off,0,0,off.width/w.d,off.height/w.d);
  };
  w.solid=function(c,a){g.save();g.globalAlpha=a===undefined?1:a;g.fillStyle=c;g.fillText("random",w.x0,w.base);g.restore()};
  /* мягкая тень вместо фильтра размытия: так работает и в Safari */
  w.soft=function(c,color,blur,draw){var far=w.W*3;c.save();c.shadowColor=color;c.shadowBlur=blur*w.d;c.shadowOffsetX=far*w.d;c.translate(-far,0);c.fillStyle="#000";draw(c);c.restore()};
  w.points=function(){
    if(w.pts)return w.pts;
    var data=m.getImageData(0,0,mask.width,mask.height).data,step=Math.max(.75,w.f/58),p=[],n=0;
    for(var y=w.top-2;y<w.base+w.f*.1;y+=step)for(var x=w.x0;x<w.x0+w.tw;x+=step){
      var i=(Math.round(y*w.d)*mask.width+Math.round(x*w.d))*4+3;
      if(data[i]>110){n++;p.push({x:x,y:y,a:hash(n),b:hash(n+999),c:hash(n+5000)})}
    }
    w.step=step;return w.pts=p;
  };
  el.appendChild(cv);return w;
}

function flat(c,w,color){c.fillStyle=color;c.fillRect(0,0,w.W,w.H)}

/* каждый вариант: переход от цвета a к цвету b, p от 0 до 1 */
var DRAW=[
function(w,a,b,p){var g=w.g;
  w.L.forEach(function(l,i){
    var q=clamp((p-i*.11)/.45),glow=Math.sin(Math.PI*q),col=mix(mix(a,b,sm(q)),INK,glow*glow*.35);
    g.save();g.fillStyle=col;g.shadowColor=rgba(col,glow*.9);g.shadowBlur=w.f*.28*glow*w.d;g.fillText(l.ch,l.x,w.base);g.restore();
  })},
function(w,a,b,p,t){
  var from=w.base+w.f*.22,to=w.top-w.f*.22,y=from+(to-from)*sm(p),amp=w.f*.055*Math.sin(Math.PI*clamp(p*.9+.05));
  w.fill(function(c){flat(c,w,a);
    [[-.07,.35,1.9],[0,.6,0],[.06,1,-1.3]].forEach(function(k){
      c.fillStyle=rgba(b,k[1]);c.beginPath();c.moveTo(0,w.H);
      for(var x=0;x<=w.W+3;x+=3)c.lineTo(x,y+k[0]*w.f+amp*Math.sin(x/w.f*4.2-t*2.1+k[2])+amp*.5*Math.sin(x/w.f*7.5+t*1.4+k[2]));
      c.lineTo(w.W+3,w.H);c.fill()})})},
function(w,a,b,p,t,o){
  var cx=w.x0+w.tw*o.x,cy=w.top+(w.base-w.top)*o.y,far=Math.max(cx-w.x0,w.x0+w.tw-cx)+w.f*.3;
  var R=far*1.45*Math.pow(sm(p),.85);
  w.fill(function(c){flat(c,w,a);
    [[1.14,.3],[1,.55],[.84,1]].forEach(function(k,j){
      w.soft(c,rgba(b,k[1]),w.f*.09,function(c){c.beginPath();
        for(var i=0;i<=72;i++){var h=i/72*TAU,r=R*k[0]*(1+.13*Math.sin(h*3+o.seed+j)+.08*Math.sin(h*7-o.seed*2+p*2)+.05*Math.sin(h*13+j*2));
          c.lineTo(cx+r*Math.cos(h),cy+r*Math.sin(h)*.85)}
        c.fill()})})})},
function(w,a,b,p){var g=w.g,col=mix(a,b,sm((p-.2)/.6)),k=Math.pow(Math.sin(Math.PI*p),2);
  [[.55,.6],[.22,.75]].forEach(function(s){w.soft(g,rgba(col,k*s[1]),w.f*s[0]*(.5+.5*k),w.word)});
  w.solid(col)},
function(w,a,b,p){var g=w.g,pts=w.points();
  var text=1-sm(Math.min(p,1-p)/.14);
  if(text>0)w.solid(p<.5?a:b,text);
  if(text>=1)return;
  var s=w.step*1.15,sw={};
  for(var i=0;i<pts.length;i++){var q=pts[i],lag=(q.x-w.x0)/w.tw*.22+q.a*.1,l=clamp((p-lag)/.68),e=Math.pow(Math.sin(Math.PI*l),2);
    var h=q.b*TAU,r=w.f*(.08+q.c*q.c*.55)*e;
    var x=q.x+Math.cos(h)*r+Math.sin(l*TAU+q.a*6)*w.f*.08*e,y=q.y+Math.sin(h)*r*.7-w.f*.12*e;
    var col=l<.5?a:b;(sw[col]||(sw[col]=[])).push(x,y,s*(1-.35*e*q.c))}
  g.save();g.globalAlpha=1-text;
  for(var k in sw){g.fillStyle=k;var u=sw[k];for(var j=0;j<u.length;j+=3)g.fillRect(u[j]-u[j+2]/2,u[j+1]-u[j+2]/2,u[j+2],u[j+2])}
  g.restore()},
function(w,a,b,p){var g=w.g,band=w.f*.75,lean=.35,x=w.x0-band*.9+(w.tw+band*1.8)*sm(p),vis=sm(p*5)*sm((1-p)*5);
  function beam(c,alpha,wide){c.save();c.translate(x,w.mid);c.transform(1,0,-lean,1,0,0);
    var gr=c.createLinearGradient(-wide,0,wide,0);gr.addColorStop(0,rgba(INK,0));gr.addColorStop(.5,rgba(INK,alpha));gr.addColorStop(1,rgba(INK,0));
    c.fillStyle=gr;c.fillRect(-wide,-w.H,wide*2,w.H*2);c.restore()}
  /* едва заметный луч за словом, гаснущий сверху и снизу */
  g.save();beam(g,.1*vis,band*.6);
  g.globalCompositeOperation="destination-in";var f=g.createLinearGradient(0,0,0,w.H);f.addColorStop(0,"rgba(0,0,0,0)");f.addColorStop(.5,"#000");f.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=f;g.fillRect(0,0,w.W,w.H);g.restore();
  w.fill(function(c){
    c.save();c.translate(x,w.mid);c.transform(1,0,-lean,1,0,0);
    var gr=c.createLinearGradient(-band*.5,0,band*.5,0);gr.addColorStop(0,b);gr.addColorStop(1,a);
    c.fillStyle=gr;c.fillRect(-w.W*2,-w.H,w.W*4,w.H*2);c.restore();
    beam(c,.75*vis,band*.55)})},
function(w,a,b,p){var g=w.g,line=sm(p/.55),full=sm((p-.5)/.45);
  w.solid(a,1-sm(p/.25)*.8);
  w.fill(function(c){var len=w.f*7;c.strokeStyle=b;c.lineWidth=Math.max(1.8,w.f*.06);c.lineJoin=c.lineCap="round";c.font=g.font;c.textBaseline="alphabetic";
    c.globalAlpha=sm(p/.06);c.setLineDash([Math.max(.01,len*line),len]);c.strokeText("random",w.x0,w.base);
    c.setLineDash([]);c.globalAlpha=full;c.fillStyle=b;c.fillText("random",w.x0,w.base)})},
function(w,a,b,p,t){
  w.fill(function(c){flat(c,w,a);
    var H=w.base-w.top+w.f*.2,y0=w.top-w.f*.1,env=Math.sin(Math.PI*p);
    for(var x=w.x0-4;x<w.x0+w.tw+4;x+=1){
      var u=(x-w.x0)/w.f,wave=.5*Math.sin(u*3.1+t*.9)+.3*Math.sin(u*7.3-t*1.3)+.2*Math.sin(u*13+t*.7);
      var front=sm(p)*2.3-.45+wave*.85*env;
      var gr=c.createLinearGradient(0,y0,0,y0+H);
      for(var k=0;k<=4;k++){var v=k/4;gr.addColorStop(v,rgba(b,sm((front-v*.7)/.42)))}
      c.fillStyle=gr;c.fillRect(x,0,1.3,w.H);
      var ray=Math.pow(Math.max(0,Math.sin(u*9+Math.sin(u*4-t)*2+t*.8)),3)*env*.75;
      if(ray>.01){c.fillStyle=rgba(b,ray);c.fillRect(x,0,1,w.H)}}})},
function(w,a,b,p){var g=w.g,k=Math.pow(Math.sin(Math.PI*p),1.6),col=mix(a,b,sm((p-.35)/.3));
  var sharp=1-sm(k/.55);
  if(k>.004)w.soft(g,rgba(col,1-.25*k),w.f*.19*k,w.word);
  if(sharp>0)w.solid(col,sharp);
  w.soft(g,rgba(col,.25*k),w.f*.35,function(c){for(var i=0;i<4;i++){c.beginPath();c.ellipse(w.x0+w.tw*(.12+i*.25)+Math.sin(p*3+i*2)*w.f*.25,w.mid+Math.sin(i*4.1+p*4)*w.f*.1,w.f*.35,w.f*.13,0,0,TAU);c.fill()}})},
function(w,a,b,p){var g=w.g;
  w.L.forEach(function(l,i){
    var q=sm((p-i*.1)/.5),h=q*Math.PI,cs=Math.cos(h),sn=Math.sin(h),col=q<.5?a:b;
    g.save();g.translate(l.c,w.mid-w.f*.07*sn);g.rotate(.09*sn*(i%2?1:-1));
    g.transform(1,.16*sn*(cs<0?-1:1),0,1,0,0);g.scale(Math.max(.05,Math.abs(cs)),1+.05*sn);
    g.fillStyle=mix(col,"#1b2636",sn*.28);g.fillText(l.ch,-l.w/2,w.base-w.mid);g.restore()})}
];

window.LOGO=function(n){
  var draw=DRAW[n-1],phone=document.getElementById("phone");
  function page(i){return(i<10?"0":"")+i+".html"}
  function button(id){return'<button class="word" id="'+id+'" type="button" aria-label="random, показать ещё раз"><span>random</span></button>'}
  phone.innerHTML=button("small")+'<main>'+button("big")+'<h1>'+NAMES[n-1]+'</h1><p>'+TEXT[n-1]+'</p></main><nav><a href="'+page((n+8)%10+1)+'">‹ Назад</a><span>'+n+' из 10</span><a href="'+page(n%10+1)+'">Дальше ›</a></nav>';
  var calm=window.matchMedia("(prefers-reduced-motion: reduce)");
  var words=[],start=0,seq,origin,last=null,frozen=null;
  /* два разных по тону цвета на один показ; в начале и в конце обычный цвет слова */
  function colours(){
    var pool=ALL.filter(function(c){return c[0]!==last}),x=pool[Math.random()*pool.length|0];
    var far=ALL.filter(function(c){var d=Math.abs(c[1]-x[1]);return Math.min(d,360-d)>70}),y=far[Math.random()*far.length|0];
    last=y[0];return[INK,x[0],y[0],INK];
  }
  function run(o,delay){seq=colours();origin=o||{x:.15+Math.random()*.7,y:.3+Math.random()*.6,seed:Math.random()*9};start=performance.now()+delay}
  function frame(now){
    var D=calm.matches?2.4:DUR[n-1],H=.7,PAUSE=2.8;
    var t=frozen!==null?frozen:(now-start)/1000;
    /* при уменьшенном движении показ один раз и по касанию */
    if(frozen===null&&!calm.matches&&t>3*D+2*H+PAUSE){run(null,500);t=-.5}
    var i=Math.max(0,Math.min(2,Math.floor(t/(D+H)))),p=clamp((t-i*(D+H))/D);
    words.forEach(function(w){
      var a=seq[i],b=seq[i+1];w.g.clearRect(0,0,w.W,w.H);
      if(calm.matches)w.solid(mix(a,b,sm(p)));
      else if(p<=0)w.solid(a);
      else if(p>=1)w.solid(b);
      else draw(w,a,b,p,Math.max(0,t),origin);
    });
    requestAnimationFrame(frame);
  }
  var els=[document.getElementById("small"),document.getElementById("big")];
  els.forEach(function(el){el.addEventListener("click",function(e){
    var r=el.querySelector("span").getBoundingClientRect(),o=null;
    if(e.clientX||e.clientY)o={x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height),seed:Math.random()*9};
    if(words.length){frozen=null;run(o,0)}
  })});
  var started=false;
  function begin(){if(started)return;started=true;
    words=els.map(Word);
    function size(){words.forEach(function(w){w.size()})}
    size();window.addEventListener("resize",size);
    if(document.fonts)document.fonts.ready.then(size);
    run(null,500);requestAnimationFrame(frame);
    window.__seek=function(t){frozen=t};
  }
  if(document.fonts&&document.fonts.load){document.fonts.load('84px Gwen').then(begin,begin);setTimeout(begin,1500)}else begin();
};
})();
