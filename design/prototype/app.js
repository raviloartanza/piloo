"use strict";(()=>{var kt=(i,t=document)=>t.querySelector(i),oe=(i,t=document)=>Array.from(t.querySelectorAll(i)),Pe=document.documentElement,we=(i,t,e)=>Math.min(e,Math.max(t,i)),Ii=(i,t,e)=>i+(t-i)*e,Tr=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n)),$c=(i,t,e)=>{let n=we((e-i)/(t-i),0,1);return n*n*(3-2*n)},Q0=i=>new Promise(t=>setTimeout(t,i)),yi=matchMedia("(prefers-reduced-motion: reduce)"),ni=matchMedia("(hover: hover) and (pointer: fine)"),Zc=()=>yi.matches,re=()=>Pe.dataset.motion==="on"&&!yi.matches;function rl(i,t){Pe.dispatchEvent(new CustomEvent(i,{detail:t}))}function ys(i,t){Pe.addEventListener(i,t)}var wd=new Set,j0=performance.now(),Td=0,Gn={skip:!1,freeze:!1,gait:null};function Ed(i){Td+=i,wd.forEach(t=>t(i,Td))}function tg(i){let t=Math.min(.05,(i-j0)/1e3);j0=i,Gn.freeze||Ed(t),requestAnimationFrame(tg)}requestAnimationFrame(tg);var hn={add:i=>wd.add(i),remove:i=>wd.delete(i)},$r=()=>Td;function eg(i,t=1/30,e=!0){let n=Math.max(1,Math.round(i/t));Gn.skip=!0;for(let r=1;r<n;r++)Ed(t);Gn.skip=!e,Ed(t),Gn.skip=!1}var te={x:-9999,y:-9999,nx:0,ny:0,inside:!1,type:"mouse",moved:0},ng=i=>{te.type=i.pointerType,te.inside=!0,te.moved=performance.now(),te.x=i.clientX,te.y=i.clientY,te.nx=i.clientX/innerWidth*2-1,te.ny=i.clientY/innerHeight*2-1};addEventListener("pointermove",ng,{passive:!0});addEventListener("pointerdown",ng,{passive:!0});Pe.addEventListener("pointerleave",()=>{te.inside=!1});addEventListener("blur",()=>{te.inside=!1});var Ad=document.createElement("canvas");Ad.width=Ad.height=1;var il=Ad.getContext("2d",{willReadFrequently:!0});function ve(i){il.clearRect(0,0,1,1),il.fillStyle="#000",il.fillStyle=i,il.fillRect(0,0,1,1);let t=il.getImageData(0,0,1,1).data;return[t[0]/255,t[1]/255,t[2]/255]}function Oe(i){return getComputedStyle(Pe).getPropertyValue(i).trim()}function Ms(i){return ve(Oe(i))}function _n(i){return`rgb(${Math.round(i[0]*255)} ${Math.round(i[1]*255)} ${Math.round(i[2]*255)})`}function sl(i,t){return`rgb(${Math.round(i[0]*255)} ${Math.round(i[1]*255)} ${Math.round(i[2]*255)} / ${t})`}function Ss(i,t,e={}){let n=new IntersectionObserver(r=>r.forEach(s=>t(s.isIntersecting,s)),e);return n.observe(i),n}function bs(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var ii=(()=>{let i=[[0]],t=1,e=[[0]];for(;t<8;){let n=Array.from({length:t*2},()=>Array(t*2));for(let r=0;r<t;r++)for(let s=0;s<t;s++){let o=e[r][s]*4;n[r][s]=o,n[r][s+t]=o+2,n[r+t][s]=o+3,n[r+t][s+t]=o+1}e=n,t*=2}return e.map(n=>n.map(r=>(r+.5)/64))})();function Zr(i){if(i===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return i}function hg(i,t){i.prototype=Object.create(t.prototype),i.prototype.constructor=i,i.__proto__=t}var wi={autoSleep:120,force3D:"auto",nullTargetWarn:1,units:{lineHeight:""}},hl={duration:.5,overwrite:!1,delay:0},Hd,Un,sn,tr=1e8,qe=1/tr,Fd=Math.PI*2,oM=Fd/4,aM=0,fg=Math.sqrt,lM=Math.cos,cM=Math.sin,Tn=function(t){return typeof t=="string"},fn=function(t){return typeof t=="function"},Kr=function(t){return typeof t=="number"},au=function(t){return typeof t>"u"},Cr=function(t){return typeof t=="object"},bi=function(t){return t!==!1},Wd=function(){return typeof window<"u"},Jc=function(t){return fn(t)||Tn(t)},dg=typeof ArrayBuffer=="function"&&ArrayBuffer.isView||function(){},Hn=Array.isArray,uM=/random\([^)]+\)/g,hM=/,\s*/g,ig=/(?:-?\.?\d|\.)+/gi,Xd=/[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,ho=/[-+=.]*\d+[.e-]*\d*[a-z%]*/g,Cd=/[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,qd=/[+-]=-?[.\d]+/,fM=/[^,'"\[\]\s]+/gi,dM=/^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,an,Er,Od,Yd,Di={},tu={},pg,mg=function(t){return(tu=Yo(t,Di))&&Wn},lu=function(t,e){return console.warn("Invalid property",t,"set to",e,"Missing plugin? gsap.registerPlugin()")},fl=function(t,e){return!e&&console.warn(t)},gg=function(t,e){return t&&(Di[t]=e)&&tu&&(tu[t]=e)||Di},dl=function(){return 0},pM={suppressEvents:!0,isStart:!0,kill:!1},Kc={suppressEvents:!0,kill:!1},mM={suppressEvents:!0},$d={},Ts=[],Ud={},_g,Mi={},Rd={},rg=30,jc=[],Zd="",Jd=function(t){var e=t[0],n,r;if(Cr(e)||fn(e)||(t=[t]),!(n=(e._gsap||{}).harness)){for(r=jc.length;r--&&!jc[r].targetTest(e););n=jc[r]}for(r=t.length;r--;)t[r]&&(t[r]._gsap||(t[r]._gsap=new tp(t[r],n)))||t.splice(r,1);return t},Es=function(t){return t._gsap||Jd(er(t))[0]._gsap},Kd=function(t,e,n){return(n=t[e])&&fn(n)?t[e]():au(n)&&t.getAttribute&&t.getAttribute(e)||n},ri=function(t,e){return(t=t.split(",")).forEach(e)||t},dn=function(t){return Math.round(t*1e5)/1e5||0},on=function(t){return Math.round(t*1e7)/1e7||0},fo=function(t,e){var n=e.charAt(0),r=parseFloat(e.substr(2));return t=parseFloat(t),n==="+"?t+r:n==="-"?t-r:n==="*"?t*r:t/r},gM=function(t,e){for(var n=e.length,r=0;t.indexOf(e[r])<0&&++r<n;);return r<n},eu=function(){var t=Ts.length,e=Ts.slice(0),n,r;for(Ud={},Ts.length=0,n=0;n<t;n++)r=e[n],r&&r._lazy&&(r.render(r._lazy[0],r._lazy[1],!0)._lazy=0)},jd=function(t){return!!(t._initted||t._startAt||t.add)},xg=function(t,e,n,r){Ts.length&&!Un&&eu(),t.render(e,n,r||!!(Un&&e<0&&jd(t))),Ts.length&&!Un&&eu()},vg=function(t){var e=parseFloat(t);return(e||e===0)&&(t+"").match(fM).length<2?e:Tn(t)?t.trim():t},yg=function(t){return t},Ni=function(t,e){for(var n in e)n in t||(t[n]=e[n]);return t},_M=function(t){return function(e,n){for(var r in n)r in e||r==="duration"&&t||r==="ease"||(e[r]=n[r])}},Yo=function(t,e){for(var n in e)t[n]=e[n];return t},sg=function i(t,e){for(var n in e)n!=="__proto__"&&n!=="constructor"&&n!=="prototype"&&(t[n]=Cr(e[n])?i(t[n]||(t[n]={}),e[n]):e[n]);return t},nu=function(t,e){var n={},r;for(r in t)r in e||(n[r]=t[r]);return n},ll=function(t){var e=t.parent||an,n=t.keyframes?_M(Hn(t.keyframes)):Ni;if(bi(t.inherit))for(;e;)n(t,e.vars.defaults),e=e.parent||e._dp;return t},xM=function(t,e){for(var n=t.length,r=n===e.length;r&&n--&&t[n]===e[n];);return n<0},Mg=function(t,e,n,r,s){n===void 0&&(n="_first"),r===void 0&&(r="_last");var o=t[r],a;if(s)for(a=e[s];o&&o[s]>a;)o=o._prev;return o?(e._next=o._next,o._next=e):(e._next=t[n],t[n]=e),e._next?e._next._prev=e:t[r]=e,e._prev=o,e.parent=e._dp=t,e},cu=function(t,e,n,r){n===void 0&&(n="_first"),r===void 0&&(r="_last");var s=e._prev,o=e._next;s?s._next=o:t[n]===e&&(t[n]=o),o?o._prev=s:t[r]===e&&(t[r]=s),e._next=e._prev=e.parent=null},As=function(t,e){t.parent&&(!e||t.parent.autoRemoveChildren)&&t.parent.remove&&t.parent.remove(t),t._act=0},lo=function(t,e){if(t&&(!e||e._end>t._dur||e._start<0))for(var n=t;n;)n._dirty=1,n=n.parent;return t},vM=function(t){for(var e=t.parent;e&&e.parent;)e._dirty=1,e.totalDuration(),e=e.parent;return t},Bd=function(t,e,n,r){return t._startAt&&(Un?t._startAt.revert(Kc):t.vars.immediateRender&&!t.vars.autoRevert||t._startAt.render(e,!0,r))},yM=function i(t){return!t||t._ts&&i(t.parent)},og=function(t){return t._repeat?$o(t._tTime,t=t.duration()+t._rDelay)*t:0},$o=function(t,e){var n=Math.floor(t=on(t/e));return t&&n===t?n-1:n},iu=function(t,e){return(t-e._start)*e._ts+(e._ts>=0?0:e._dirty?e.totalDuration():e._tDur)},uu=function(t){return t._end=on(t._start+(t._tDur/Math.abs(t._ts||t._rts||qe)||0))},hu=function(t,e){var n=t._dp;return n&&n.smoothChildTiming&&t._ts&&(t._start=on(n._time-(t._ts>0?e/t._ts:((t._dirty?t.totalDuration():t._tDur)-e)/-t._ts)),uu(t),n._dirty||lo(n,t)),t},Sg=function(t,e){var n;if((e._time||!e._dur&&e._initted||e._start<t._time&&(e._dur||!e.add))&&(n=iu(t.rawTime(),e),(!e._dur||_l(0,e.totalDuration(),n)-e._tTime>qe)&&e.render(n,!0)),lo(t,e)._dp&&t._initted&&t._time>=t._dur&&t._ts){if(t._dur<t.duration())for(n=t;n._dp;)n.rawTime()>=0&&n.totalTime(n._tTime),n=n._dp;t._zTime=-qe}},Ar=function(t,e,n,r){return e.parent&&As(e),e._start=on((Kr(n)?n:!n&&ru(e)&&(!t._last||t._last._start>=t._time)?t._last?t._last._start:t._time:n||t!==an?Qi(t,n,e):t._time)+e._delay),e._end=on(e._start+(e.totalDuration()/Math.abs(e.timeScale())||0)),Mg(t,e,"_first","_last",t._sort?"_start":0),ru(e)||(t._recent=e),r||Sg(t,e),t._ts<0&&hu(t,t._tTime),t},bg=function(t,e){return(Di.ScrollTrigger||lu("scrollTrigger",e))&&Di.ScrollTrigger.create(e,t)},wg=function(t,e,n,r,s){if(ip(t,e,s),!t._initted)return 1;if(!n&&t._pt&&!Un&&(t._dur&&t.vars.lazy!==!1||!t._dur&&t.vars.lazy)&&_g!==Si.frame)return Ts.push(t),t._lazy=[s,r],1},MM=function i(t){var e=t.parent;return e&&e._ts&&e._initted&&!e._lock&&(e.rawTime()<0||i(e))},ru=function(t){var e=t.data;return e==="isFromStart"||e==="isStart"},SM=function(t,e,n,r){var s=t.ratio,o=e<0||!e&&(!t._start&&MM(t)&&!(!t._initted&&ru(t))||(t._ts<0||t._dp._ts<0)&&!ru(t))?0:1,a=t._rDelay,l=0,c,u,d;if(a&&t._repeat&&(l=_l(0,t._tDur,e),u=$o(l,a),t._yoyo&&u&1&&(o=1-o),u!==$o(t._tTime,a)&&(s=1-o,t.vars.repeatRefresh&&t._initted&&t.invalidate())),o!==s||Un||r||t._zTime===qe||!e&&t._zTime){if(!t._initted&&wg(t,e,r,n,l))return;for(d=t._zTime,t._zTime=e||(n?qe:0),n||(n=e&&!d),t.ratio=o,t._from&&(o=1-o),t._time=0,t._tTime=l,c=t._pt;c;)c.r(o,c.d),c=c._next;e<0&&Bd(t,e,n,!0),t._onUpdate&&!n&&Li(t,"onUpdate"),l&&t._repeat&&!n&&t.parent&&Li(t,"onRepeat"),(e>=t._tDur||e<0)&&t.ratio===o&&(o&&As(t,1),!n&&!Un&&(Li(t,o?"onComplete":"onReverseComplete",!0),t._prom&&t._prom()))}else t._zTime||(t._zTime=e)},bM=function(t,e,n){var r;if(n>e)for(r=t._first;r&&r._start<=n;){if(r.data==="isPause"&&r._start>e)return r;r=r._next}else for(r=t._last;r&&r._start>=n;){if(r.data==="isPause"&&r._start<e)return r;r=r._prev}},Zo=function(t,e,n,r){var s=t._repeat,o=on(e)||0,a=t._tTime/t._tDur;return a&&!r&&(t._time*=o/t._dur),t._dur=o,t._tDur=s?s<0?1e10:on(o*(s+1)+t._rDelay*s):o,a>0&&!r&&hu(t,t._tTime=t._tDur*a),t.parent&&uu(t),n||lo(t.parent,t),t},ag=function(t){return t instanceof Vn?lo(t):Zo(t,t._dur)},wM={_start:0,endTime:dl,totalDuration:dl},Qi=function i(t,e,n){var r=t.labels,s=t._recent||wM,o=t.duration()>=tr?s.endTime(!1):t._dur,a,l,c;return Tn(e)&&(isNaN(e)||e in r)?(l=e.charAt(0),c=e.substr(-1)==="%",a=e.indexOf("="),l==="<"||l===">"?(a>=0&&(e=e.replace(/=/,"")),(l==="<"?s._start:s.endTime(s._repeat>=0))+(parseFloat(e.substr(1))||0)*(c?(a<0?s:n).totalDuration()/100:1)):a<0?(e in r||(r[e]=o),r[e]):(l=parseFloat(e.charAt(a-1)+e.substr(a+1)),c&&n&&(l=l/100*(Hn(n)?n[0]:n).totalDuration()),a>1?i(t,e.substr(0,a-1),n)+l:o+l)):e==null?o:+e},cl=function(t,e,n){var r=Kr(e[1]),s=(r?2:1)+(t<2?0:1),o=e[s],a,l;if(r&&(o.duration=e[1]),o.parent=n,t){for(a=o,l=n;l&&!("immediateRender"in a);)a=l.vars.defaults||{},l=bi(l.vars.inherit)&&l.parent;o.immediateRender=bi(a.immediateRender),t<2?o.runBackwards=1:o.startAt=e[s-1]}return new xn(e[0],o,e[s+1])},Cs=function(t,e){return t||t===0?e(t):e},_l=function(t,e,n){return n<t?t:n>e?e:n},Bn=function(t,e){return!Tn(t)||!(e=dM.exec(t))?"":e[1]},TM=function(t,e,n){return Cs(n,function(r){return _l(t,e,r)})},kd=[].slice,Tg=function(t,e){return t&&Cr(t)&&"length"in t&&(!e&&!t.length||t.length-1 in t&&Cr(t[0]))&&!t.nodeType&&t!==Er},EM=function(t,e,n){return n===void 0&&(n=[]),t.forEach(function(r){var s;return Tn(r)&&!e||Tg(r,1)?(s=n).push.apply(s,er(r)):n.push(r)})||n},er=function(t,e,n){return sn&&!e&&sn.selector?sn.selector(t):Tn(t)&&!n&&(Od||!Jo())?kd.call((e||Yd).querySelectorAll(t),0):Hn(t)?EM(t,n):Tg(t)?kd.call(t,0):t?[t]:[]},zd=function(t){return t=er(t)[0]||fl("Invalid scope")||{},function(e){var n=t.current||t.nativeElement||t;return er(e,n.querySelectorAll?n:n===t?fl("Invalid scope")||Yd.createElement("div"):t)}},Eg=function(t){return t.sort(function(){return .5-Math.random()})},Ag=function(t){if(fn(t))return t;var e=Cr(t)?t:{each:t},n=co(e.ease),r=e.from||0,s=parseFloat(e.base)||0,o={},a=r>0&&r<1,l=isNaN(r)||a,c=e.axis,u=r,d=r;return Tn(r)?u=d={center:.5,edges:.5,end:1}[r]||0:!a&&l&&(u=r[0],d=r[1]),function(h,f,p){var x=(p||e).length,g=o[x],_,S,w,v,y,b,m,M,A;if(!g){if(A=e.grid==="auto"?0:(e.grid||[1,tr])[1],!A){for(m=-tr;m<(m=p[A++].getBoundingClientRect().left)&&A<x;);A<x&&A--}for(g=o[x]=[],_=l?Math.min(A,x)*u-.5:r%A,S=A===tr?0:l?x*d/A-.5:r/A|0,m=0,M=tr,b=0;b<x;b++)w=b%A-_,v=S-(b/A|0),g[b]=y=c?Math.abs(c==="y"?v:w):fg(w*w+v*v),y>m&&(m=y),y<M&&(M=y);r==="random"&&Eg(g),g.max=m-M,g.min=M,g.v=x=(parseFloat(e.amount)||parseFloat(e.each)*(A>x?x-1:c?c==="y"?x/A:A:Math.max(A,x/A))||0)*(r==="edges"?-1:1),g.b=x<0?s-x:s,g.u=Bn(e.amount||e.each)||0,n=n&&x<0?kM(n):n}return x=(g[h]-g.min)/g.max||0,on(g.b+(n?n(x):x)*g.v)+g.u}},Gd=function(t){var e=Math.pow(10,((t+"").split(".")[1]||"").length);return function(n){var r=on(Math.round(parseFloat(n)/t)*t*e);return(r-r%1)/e+(Kr(n)?0:Bn(n))}},Cg=function(t,e){var n=Hn(t),r,s;return!n&&Cr(t)&&(r=n=t.radius||tr,t.values?(t=er(t.values),(s=!Kr(t[0]))&&(r*=r)):t=Gd(t.increment)),Cs(e,n?fn(t)?function(o){return s=t(o),Math.abs(s-o)<=r?s:o}:function(o){for(var a=parseFloat(s?o.x:o),l=parseFloat(s?o.y:0),c=tr,u=0,d=t.length,h,f;d--;)s?(h=t[d].x-a,f=t[d].y-l,h=h*h+f*f):h=Math.abs(t[d]-a),h<c&&(c=h,u=d);return u=!r||c<=r?t[u]:o,s||u===o||Kr(o)?u:u+Bn(o)}:Gd(t))},Rg=function(t,e,n,r){return Cs(Hn(t)?!e:n===!0?!!(n=0):!r,function(){return Hn(t)?t[~~(Math.random()*t.length)]:(n=n||1e-5)&&(r=n<1?Math.pow(10,(n+"").length-2):1)&&Math.floor(Math.round((t-n/2+Math.random()*(e-t+n*.99))/n)*n*r)/r})},AM=function(){for(var t=arguments.length,e=new Array(t),n=0;n<t;n++)e[n]=arguments[n];return function(r){return e.reduce(function(s,o){return o(s)},r)}},CM=function(t,e){return function(n){return t(parseFloat(n))+(e||Bn(n))}},RM=function(t,e,n){return Ig(t,e,0,1,n)},Pg=function(t,e,n){return Cs(n,function(r){return t[~~e(r)]})},PM=function i(t,e,n){var r=e-t;return Hn(t)?Pg(t,i(0,t.length),e):Cs(n,function(s){return(r+(s-t)%r)%r+t})},IM=function i(t,e,n){var r=e-t,s=r*2;return Hn(t)?Pg(t,i(0,t.length-1),e):Cs(n,function(o){return o=(s+(o-t)%s)%s||0,t+(o>r?s-o:o)})},Ko=function(t){return t.replace(uM,function(e){var n=e.indexOf("[")+1,r=e.substring(n||7,n?e.indexOf("]"):e.length-1).split(hM);return Rg(n?r:+r[0],n?0:+r[1],+r[2]||1e-5)})},Ig=function(t,e,n,r,s){var o=e-t,a=r-n;return Cs(s,function(l){return n+((l-t)/o*a||0)})},LM=function i(t,e,n,r){var s=isNaN(t+e)?0:function(f){return(1-f)*t+f*e};if(!s){var o=Tn(t),a={},l,c,u,d,h;if(n===!0&&(r=1)&&(n=null),o)t={p:t},e={p:e};else if(Hn(t)&&!Hn(e)){for(u=[],d=t.length,h=d-2,c=1;c<d;c++)u.push(i(t[c-1],t[c]));d--,s=function(p){p*=d;var x=Math.min(h,~~p);return u[x](p-x)},n=e}else r||(t=Yo(Hn(t)?[]:{},t));if(!u){for(l in e)ep.call(a,t,l,"get",e[l]);s=function(p){return op(p,a)||(o?t.p:t)}}}return Cs(n,s)},lg=function(t,e,n){var r=t.labels,s=tr,o,a,l;for(o in r)a=r[o]-e,a<0==!!n&&a&&s>(a=Math.abs(a))&&(l=o,s=a);return l},Li=function(t,e,n){var r=t.vars,s=r[e],o=sn,a=t._ctx,l,c,u;if(s)return l=r[e+"Params"],c=r.callbackScope||t,n&&Ts.length&&eu(),a&&(sn=a),u=l?s.apply(c,l):s.call(c),sn=o,u},ol=function(t){return As(t),t.scrollTrigger&&t.scrollTrigger.kill(!!Un),t.progress()<1&&Li(t,"onInterrupt"),t},qo,Lg=[],Dg=function(t){if(t)if(t=!t.name&&t.default||t,Wd()||t.headless){var e=t.name,n=fn(t),r=e&&!n&&t.init?function(){this._props=[]}:t,s={init:dl,render:op,add:ep,kill:ZM,modifier:$M,rawVars:0},o={targetTest:0,get:0,getSetter:fu,aliases:{},register:0};if(Jo(),t!==r){if(Mi[e])return;Ni(r,Ni(nu(t,s),o)),Yo(r.prototype,Yo(s,nu(t,o))),Mi[r.prop=e]=r,t.targetTest&&(jc.push(r),$d[e]=1),e=(e==="css"?"CSS":e.charAt(0).toUpperCase()+e.substr(1))+"Plugin"}gg(e,r),t.register&&t.register(Wn,r,si)}else Lg.push(t)},Ze=255,al={aqua:[0,Ze,Ze],lime:[0,Ze,0],silver:[192,192,192],black:[0,0,0],maroon:[128,0,0],teal:[0,128,128],blue:[0,0,Ze],navy:[0,0,128],white:[Ze,Ze,Ze],olive:[128,128,0],yellow:[Ze,Ze,0],orange:[Ze,165,0],gray:[128,128,128],purple:[128,0,128],green:[0,128,0],red:[Ze,0,0],pink:[Ze,192,203],cyan:[0,Ze,Ze],transparent:[Ze,Ze,Ze,0]},Pd=function(t,e,n){return t+=t<0?1:t>1?-1:0,(t*6<1?e+(n-e)*t*6:t<.5?n:t*3<2?e+(n-e)*(2/3-t)*6:e)*Ze+.5|0},Ng=function(t,e,n){var r=t?Kr(t)?[t>>16,t>>8&Ze,t&Ze]:0:al.black,s,o,a,l,c,u,d,h,f,p;if(!r){if(t.substr(-1)===","&&(t=t.substr(0,t.length-1)),al[t])r=al[t];else if(t.charAt(0)==="#"){if(t.length<6&&(s=t.charAt(1),o=t.charAt(2),a=t.charAt(3),t="#"+s+s+o+o+a+a+(t.length===5?t.charAt(4)+t.charAt(4):"")),t.length===9)return r=parseInt(t.substr(1,6),16),[r>>16,r>>8&Ze,r&Ze,parseInt(t.substr(7),16)/255];t=parseInt(t.substr(1),16),r=[t>>16,t>>8&Ze,t&Ze]}else if(t.substr(0,3)==="hsl"){if(r=p=t.match(ig),!e)l=+r[0]%360/360,c=+r[1]/100,u=+r[2]/100,o=u<=.5?u*(c+1):u+c-u*c,s=u*2-o,r.length>3&&(r[3]*=1),r[0]=Pd(l+1/3,s,o),r[1]=Pd(l,s,o),r[2]=Pd(l-1/3,s,o);else if(~t.indexOf("="))return r=t.match(Xd),n&&r.length<4&&(r[3]=1),r}else r=t.match(ig)||al.transparent;r=r.map(Number)}return e&&!p&&(s=r[0]/Ze,o=r[1]/Ze,a=r[2]/Ze,d=Math.max(s,o,a),h=Math.min(s,o,a),u=(d+h)/2,d===h?l=c=0:(f=d-h,c=u>.5?f/(2-d-h):f/(d+h),l=d===s?(o-a)/f+(o<a?6:0):d===o?(a-s)/f+2:(s-o)/f+4,l*=60),r[0]=~~(l+.5),r[1]=~~(c*100+.5),r[2]=~~(u*100+.5)),n&&r.length<4&&(r[3]=1),r},Fg=function(t){var e=[],n=[],r=-1;return t.split(Jr).forEach(function(s){var o=s.match(ho)||[];e.push.apply(e,o),n.push(r+=o.length+1)}),e.c=n,e},cg=function(t,e,n){var r="",s=(t+r).match(Jr),o=e?"hsla(":"rgba(",a=0,l,c,u,d;if(!s)return t;if(s=s.map(function(h){return(h=Ng(h,e,1))&&o+(e?h[0]+","+h[1]+"%,"+h[2]+"%,"+h[3]:h.join(","))+")"}),n&&(u=Fg(t),l=n.c,l.join(r)!==u.c.join(r)))for(c=t.replace(Jr,"1").split(ho),d=c.length-1;a<d;a++)r+=c[a]+(~l.indexOf(a)?s.shift()||o+"0,0,0,0)":(u.length?u:s.length?s:n).shift());if(!c)for(c=t.split(Jr),d=c.length-1;a<d;a++)r+=c[a]+s[a];return r+c[d]},Jr=(function(){var i="(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b",t;for(t in al)i+="|"+t+"\\b";return new RegExp(i+")","gi")})(),DM=/hsl[a]?\(/,Qd=function(t){var e=t.join(" "),n;if(Jr.lastIndex=0,Jr.test(e))return n=DM.test(e),t[1]=cg(t[1],n),t[0]=cg(t[0],n,Fg(t[1])),!0},pl,Si=(function(){var i=Date.now,t=500,e=33,n=i(),r=n,s=1e3/240,o=s,a=[],l,c,u,d,h,f,p=function x(g){var _=i()-r,S=g===!0,w,v,y,b;if((_>t||_<0)&&(n+=_-e),r+=_,y=r-n,w=y-o,(w>0||S)&&(b=++d.frame,h=y-d.time*1e3,d.time=y=y/1e3,o+=w+(w>=s?0:s-w),v=1),S||(l=c(x)),v)for(f=0;f<a.length;f++)a[f](y,h,b,g)};return d={time:0,frame:0,tick:function(){p(!0)},deltaRatio:function(g){return h/(1e3/(g||60))},wake:function(){pg&&(!Od&&Wd()&&(Er=Od=window,Yd=Er.document||{},Di.gsap=Wn,(Er.gsapVersions||(Er.gsapVersions=[])).push(Wn.version),mg(tu||Er.GreenSockGlobals||!Er.gsap&&Er||{}),Lg.forEach(Dg)),u=typeof requestAnimationFrame<"u"&&requestAnimationFrame,l&&d.sleep(),c=u||function(g){return setTimeout(g,o-d.time*1e3+1|0)},pl=1,p(2))},sleep:function(){(u?cancelAnimationFrame:clearTimeout)(l),pl=0,c=dl},lagSmoothing:function(g,_){t=g||1/0,e=Math.min(_||33,t)},fps:function(g){s=1e3/(g||240),o=d.time*1e3+s},add:function(g,_,S){var w=_?function(v,y,b,m){g(v,y,b,m),d.remove(w)}:g;return d.remove(g),a[S?"unshift":"push"](w),Jo(),w},remove:function(g,_){~(_=a.indexOf(g))&&a.splice(_,1)&&f>=_&&f--},_listeners:a},d})(),Jo=function(){return!pl&&Si.wake()},Ne={},NM=/^[\d.\-M][\d.\-,\s]/,FM=/["']/g,OM=function(t){for(var e={},n=t.substr(1,t.length-3).split(":"),r=n[0],s=1,o=n.length,a,l,c;s<o;s++)l=n[s],a=s!==o-1?l.lastIndexOf(","):l.length,c=l.substr(0,a),e[r]=isNaN(c)?c.replace(FM,"").trim():+c,r=l.substr(a+1).trim();return e},UM=function(t){var e=t.indexOf("(")+1,n=t.indexOf(")"),r=t.indexOf("(",e);return t.substring(e,~r&&r<n?t.indexOf(")",n+1):n)},BM=function(t){var e=(t+"").split("("),n=Ne[e[0]];return n&&e.length>1&&n.config?n.config.apply(null,~t.indexOf("{")?[OM(e[1])]:UM(t).split(",").map(vg)):Ne._CE&&NM.test(t)?Ne._CE("",t):n},kM=function(t){return function(e){return 1-t(1-e)}},co=function(t,e){return t&&(fn(t)?t:Ne[t]||BM(t))||e},po=function(t,e,n,r){n===void 0&&(n=function(l){return 1-e(1-l)}),r===void 0&&(r=function(l){return l<.5?e(l*2)/2:1-e((1-l)*2)/2});var s={easeIn:e,easeOut:n,easeInOut:r},o;return ri(t,function(a){Ne[a]=Di[a]=s,Ne[o=a.toLowerCase()]=n;for(var l in s)Ne[o+(l==="easeIn"?".in":l==="easeOut"?".out":".inOut")]=Ne[a+"."+l]=s[l]}),s},Og=function(t){return function(e){return e<.5?(1-t(1-e*2))/2:.5+t((e-.5)*2)/2}},Id=function i(t,e,n){var r=e>=1?e:1,s=(n||(t?.3:.45))/(e<1?e:1),o=s/Fd*(Math.asin(1/r)||0),a=function(u){return u===1?1:r*Math.pow(2,-10*u)*cM((u-o)*s)+1},l=t==="out"?a:t==="in"?function(c){return 1-a(1-c)}:Og(a);return s=Fd/s,l.config=function(c,u){return i(t,c,u)},l},Ld=function i(t,e){e===void 0&&(e=1.70158);var n=function(o){return o?--o*o*((e+1)*o+e)+1:0},r=t==="out"?n:t==="in"?function(s){return 1-n(1-s)}:Og(n);return r.config=function(s){return i(t,s)},r};ri("Linear,Quad,Cubic,Quart,Quint,Strong",function(i,t){var e=t<5?t+1:t;po(i+",Power"+(e-1),t?function(n){return Math.pow(n,e)}:function(n){return n},function(n){return 1-Math.pow(1-n,e)},function(n){return n<.5?Math.pow(n*2,e)/2:1-Math.pow((1-n)*2,e)/2})});Ne.Linear.easeNone=Ne.none=Ne.Linear.easeIn;po("Elastic",Id("in"),Id("out"),Id());(function(i,t){var e=1/t,n=2*e,r=2.5*e,s=function(a){return a<e?i*a*a:a<n?i*Math.pow(a-1.5/t,2)+.75:a<r?i*(a-=2.25/t)*a+.9375:i*Math.pow(a-2.625/t,2)+.984375};po("Bounce",function(o){return 1-s(1-o)},s)})(7.5625,2.75);po("Expo",function(i){return Math.pow(2,10*(i-1))*i+i*i*i*i*i*i*(1-i)});po("Circ",function(i){return-(fg(1-i*i)-1)});po("Sine",function(i){return i===1?1:-lM(i*oM)+1});po("Back",Ld("in"),Ld("out"),Ld());Ne.SteppedEase=Ne.steps=Di.SteppedEase={config:function(t,e){t===void 0&&(t=1);var n=1/t,r=t+(e?0:1),s=e?1:0,o=1-qe;return function(a){return((r*_l(0,o,a)|0)+s)*n}}};hl.ease=Ne["quad.out"];ri("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt",function(i){return Zd+=i+","+i+"Params,"});var tp=function(t,e){this.id=aM++,t._gsap=this,this.target=t,this.harness=e,this.get=e?e.get:Kd,this.set=e?e.getSetter:fu},ml=(function(){function i(e){this.vars=e,this._delay=+e.delay||0,(this._repeat=e.repeat===1/0?-2:e.repeat||0)&&(this._rDelay=e.repeatDelay||0,this._yoyo=!!e.yoyo||!!e.yoyoEase),this._ts=1,Zo(this,+e.duration,1,1),this.data=e.data,sn&&(this._ctx=sn,sn.data.push(this)),pl||Si.wake()}var t=i.prototype;return t.delay=function(n){return n||n===0?(this.parent&&this.parent.smoothChildTiming&&this.startTime(this._start+n-this._delay),this._delay=n,this):this._delay},t.duration=function(n){return arguments.length?this.totalDuration(this._repeat>0?n+(n+this._rDelay)*this._repeat:n):this.totalDuration()&&this._dur},t.totalDuration=function(n){return arguments.length?(this._dirty=0,Zo(this,this._repeat<0?n:(n-this._repeat*this._rDelay)/(this._repeat+1))):this._tDur},t.totalTime=function(n,r){if(Jo(),!arguments.length)return this._tTime;var s=this._dp;if(s&&s.smoothChildTiming&&this._ts){for(hu(this,n),!s._dp||s.parent||Sg(s,this);s&&s.parent;)s.parent._time!==s._start+(s._ts>=0?s._tTime/s._ts:(s.totalDuration()-s._tTime)/-s._ts)&&s.totalTime(s._tTime,!0),s=s.parent;!this.parent&&this._dp.autoRemoveChildren&&(this._ts>0&&n<this._tDur||this._ts<0&&n>0||!this._tDur&&!n)&&Ar(this._dp,this,this._start-this._delay)}return(this._tTime!==n||!this._dur&&!r||this._initted&&Math.abs(this._zTime)===qe||!this._initted&&this._dur&&n||!n&&!this._initted&&(this.add||this._ptLookup))&&(this._ts||(this._pTime=n),xg(this,n,r)),this},t.time=function(n,r){return arguments.length?this.totalTime(Math.min(this.totalDuration(),n+og(this))%(this._dur+this._rDelay)||(n?this._dur:0),r):this._time},t.totalProgress=function(n,r){return arguments.length?this.totalTime(this.totalDuration()*n,r):this.totalDuration()?Math.min(1,this._tTime/this._tDur):this.rawTime()>=0&&this._initted?1:0},t.progress=function(n,r){return arguments.length?this.totalTime(this.duration()*(this._yoyo&&!(this.iteration()&1)?1-n:n)+og(this),r):this.duration()?Math.min(1,this._time/this._dur):this.rawTime()>0?1:0},t.iteration=function(n,r){var s=this.duration()+this._rDelay;return arguments.length?this.totalTime(this._time+(n-1)*s,r):this._repeat?$o(this._tTime,s)+1:1},t.timeScale=function(n,r){if(!arguments.length)return this._rts===-qe?0:this._rts;if(this._rts===n)return this;var s=this.parent&&this._ts?iu(this.parent._time,this):this._tTime,o=this._rts<0;this._rts=+n||0,this._ts=this._ps||n===-qe?0:this._rts;var a=this.totalDuration();return(o!==this._rts<0||s>0&&s<a)&&this.totalTime(_l(-Math.abs(this._delay),a,s),r!==!1),uu(this),vM(this)},t.paused=function(n){if(!arguments.length)return this._ps;if(this._ps!==n)if(this._ps=n,n)this._pTime=this._tTime||Math.max(-this._delay,this.rawTime()),this._ts=this._act=0;else{Jo(),this._ts=this._rts;var r=this.parent&&!this.parent.smoothChildTiming?this.rawTime():this._tTime||this._pTime,s=this.progress()===1&&Math.abs(this._zTime)!==qe,o;if(s)for(this._tTime-=qe,o=this._first;o;){if(!o._dur&&o._zTime<0&&o._ts&&o._start<=r+qe){s=!1;break}o=o._next}this.totalTime(r,s)}return this},t.startTime=function(n){if(arguments.length){this._start=on(n);var r=this.parent||this._dp;return r&&(r._sort||!this.parent)&&Ar(r,this,this._start-this._delay),this}return this._start},t.endTime=function(n){return this._start+(bi(n)?this.totalDuration():this.duration())/Math.abs(this._ts||1)},t.rawTime=function(n){var r=this.parent||this._dp;return r?n&&(!this._ts||this._repeat&&this._time&&this.totalProgress()<1)?this._tTime%(this._dur+this._rDelay):this._ts?iu(r.rawTime(n),this):this._tTime:this._tTime},t.revert=function(n){n===void 0&&(n=mM);var r=Un;return Un=n,jd(this)&&(this.timeline&&this.timeline.revert(n),this.totalTime(-.01,n.suppressEvents)),this.data!=="nested"&&n.kill!==!1&&this.kill(),Un=r,this},t.globalTime=function(n){for(var r=this,s=arguments.length?n:r.rawTime();r;)s=r._start+s/(Math.abs(r._ts)||1),r=r._dp;return!this.parent&&this._sat?this._sat.globalTime(n):s},t.repeat=function(n){return arguments.length?(this._repeat=n===1/0?-2:n,ag(this)):this._repeat===-2?1/0:this._repeat},t.repeatDelay=function(n){if(arguments.length){var r=this._time;return this._rDelay=n,ag(this),r?this.time(r):this}return this._rDelay},t.yoyo=function(n){return arguments.length?(this._yoyo=n,this):this._yoyo},t.seek=function(n,r){return this.totalTime(Qi(this,n),bi(r))},t.restart=function(n,r){return this.play().totalTime(n?-this._delay:0,bi(r)),this._dur||(this._zTime=-qe),this},t.play=function(n,r){return n!=null&&this.seek(n,r),this.reversed(!1).paused(!1)},t.reverse=function(n,r){return n!=null&&this.seek(n||this.totalDuration(),r),this.reversed(!0).paused(!1)},t.pause=function(n,r){return n!=null&&this.seek(n,r),this.paused(!0)},t.resume=function(){return this.paused(!1)},t.reversed=function(n){return arguments.length?(!!n!==this.reversed()&&this.timeScale(-this._rts||(n?-qe:0)),this):this._rts<0},t.invalidate=function(){return this._initted=this._act=0,this._zTime=-qe,this},t.isActive=function(){var n=this.parent||this._dp,r=this._start,s;return!!(!n||this._ts&&this._initted&&n.isActive()&&(s=n.rawTime(!0))>=r&&s<this.endTime(!0)-qe)},t.eventCallback=function(n,r,s){var o=this.vars;return arguments.length>1?(r?(o[n]=r,s&&(o[n+"Params"]=s),n==="onUpdate"&&(this._onUpdate=r)):delete o[n],this):o[n]},t.then=function(n){var r=this,s=r._prom;return new Promise(function(o){var a=fn(n)?n:yg,l=function(){var u=r.then;r.then=null,s&&s(),fn(a)&&(a=a(r))&&(a.then||a===r)&&(r.then=u),o(a),r.then=u};r._initted&&r.totalProgress()===1&&r._ts>=0||!r._tTime&&r._ts<0?l():r._prom=l})},t.kill=function(){ol(this)},i})();Ni(ml.prototype,{_time:0,_start:0,_end:0,_tTime:0,_tDur:0,_dirty:0,_repeat:0,_yoyo:!1,parent:null,_initted:!1,_rDelay:0,_ts:1,_dp:0,ratio:0,_zTime:-qe,_prom:0,_ps:!1,_rts:1});var Vn=(function(i){hg(t,i);function t(n,r){var s;return n===void 0&&(n={}),s=i.call(this,n)||this,s.labels={},s.smoothChildTiming=!!n.smoothChildTiming,s.autoRemoveChildren=!!n.autoRemoveChildren,s._sort=bi(n.sortChildren),an&&Ar(n.parent||an,Zr(s),r),n.reversed&&s.reverse(),n.paused&&s.paused(!0),n.scrollTrigger&&bg(Zr(s),n.scrollTrigger),s}var e=t.prototype;return e.to=function(r,s,o){return cl(0,arguments,this),this},e.from=function(r,s,o){return cl(1,arguments,this),this},e.fromTo=function(r,s,o,a){return cl(2,arguments,this),this},e.set=function(r,s,o){return s.duration=0,s.parent=this,ll(s).repeatDelay||(s.repeat=0),s.immediateRender=!!s.immediateRender,new xn(r,s,Qi(this,o),1),this},e.call=function(r,s,o){return Ar(this,xn.delayedCall(0,r,s),o)},e.staggerTo=function(r,s,o,a,l,c,u){return o.duration=s,o.stagger=o.stagger||a,o.onComplete=c,o.onCompleteParams=u,o.parent=this,new xn(r,o,Qi(this,l)),this},e.staggerFrom=function(r,s,o,a,l,c,u){return o.runBackwards=1,ll(o).immediateRender=bi(o.immediateRender),this.staggerTo(r,s,o,a,l,c,u)},e.staggerFromTo=function(r,s,o,a,l,c,u,d){return a.startAt=o,ll(a).immediateRender=bi(a.immediateRender),this.staggerTo(r,s,a,l,c,u,d)},e.render=function(r,s,o){var a=this._time,l=this._dirty?this.totalDuration():this._tDur,c=this._dur,u=r<=0?0:on(r),d=this._zTime<0!=r<0&&(this._initted||!c),h,f,p,x,g,_,S,w,v,y,b,m;if(this!==an&&u>l&&r>=0&&(u=l),u!==this._tTime||o||d){if(a!==this._time&&c&&(u+=this._time-a,r+=this._time-a),h=u,v=this._start,w=this._ts,_=!w,d&&(c||(a=this._zTime),(r||!s)&&(this._zTime=r)),this._repeat){if(b=this._yoyo,g=c+this._rDelay,this._repeat<-1&&r<0)return this.totalTime(g*100+r,s,o);if(h=on(u%g),u===l?(x=this._repeat,h=c):(y=on(u/g),x=~~y,x&&x===y&&(h=c,x--),h>c&&(h=c)),y=$o(this._tTime,g),!a&&this._tTime&&y!==x&&this._tTime-y*g-this._dur<=0&&(y=x),b&&x&1&&(h=c-h,m=1),x!==y&&!this._lock){var M=b&&y&1,A=M===(b&&x&1);if(x<y&&(M=!M),a=M?0:u%c?c:u,this._lock=1,this.render(a||(m?0:on(x*g)),s,!c)._lock=0,this._tTime=u,!s&&this.parent&&Li(this,"onRepeat"),this.vars.repeatRefresh&&!m&&(this.invalidate()._lock=1,y=x),a&&a!==this._time||_!==!this._ts||this.vars.onRepeat&&!this.parent&&!this._act)return this;if(c=this._dur,l=this._tDur,A&&(this._lock=2,a=M?c:-1e-4,this.render(a,!0),this.vars.repeatRefresh&&!m&&this.invalidate()),this._lock=0,!this._ts&&!_)return this}}if(this._hasPause&&!this._forcing&&this._lock<2&&(S=bM(this,on(a),on(h)),S&&(u-=h-(h=S._start))),this._tTime=u,this._time=h,this._act=!!w,this._initted||(this._onUpdate=this.vars.onUpdate,this._initted=1,this._zTime=r,a=0),!a&&u&&c&&!s&&!y&&(Li(this,"onStart"),this._tTime!==u))return this;if(h>=a&&r>=0)for(f=this._first;f;){if(p=f._next,(f._act||h>=f._start)&&f._ts&&S!==f){if(f.parent!==this)return this.render(r,s,o);if(f.render(f._ts>0?(h-f._start)*f._ts:(f._dirty?f.totalDuration():f._tDur)+(h-f._start)*f._ts,s,o),h!==this._time||!this._ts&&!_){S=0,p&&(u+=this._zTime=-qe);break}}f=p}else{f=this._last;for(var T=r<0?r:h;f;){if(p=f._prev,(f._act||T<=f._end)&&f._ts&&S!==f){if(f.parent!==this)return this.render(r,s,o);if(f.render(f._ts>0?(T-f._start)*f._ts:(f._dirty?f.totalDuration():f._tDur)+(T-f._start)*f._ts,s,o||Un&&jd(f)),h!==this._time||!this._ts&&!_){S=0,p&&(u+=this._zTime=T?-qe:qe);break}}f=p}}if(S&&!s&&(this.pause(),S.render(h>=a?0:-qe)._zTime=h>=a?1:-1,this._ts))return this._start=v,uu(this),this.render(r,s,o);this._onUpdate&&!s&&Li(this,"onUpdate",!0),(u===l&&this._tTime>=this.totalDuration()||!u&&a)&&(v===this._start||Math.abs(w)!==Math.abs(this._ts))&&(this._lock||((r||!c)&&(u===l&&this._ts>0||!u&&this._ts<0)&&As(this,1),!s&&!(r<0&&!a)&&(u||a||!l)&&(Li(this,u===l&&r>=0?"onComplete":"onReverseComplete",!0),this._prom&&!(u<l&&this.timeScale()>0)&&this._prom())))}return this},e.add=function(r,s){var o=this;if(Kr(s)||(s=Qi(this,s,r)),!(r instanceof ml)){if(Hn(r))return r.forEach(function(a){return o.add(a,s)}),this;if(Tn(r))return this.addLabel(r,s);if(fn(r))r=xn.delayedCall(0,r);else return this}return this!==r?Ar(this,r,s):this},e.getChildren=function(r,s,o,a){r===void 0&&(r=!0),s===void 0&&(s=!0),o===void 0&&(o=!0),a===void 0&&(a=-tr);for(var l=[],c=this._first;c;)c._start>=a&&(c instanceof xn?s&&l.push(c):(o&&l.push(c),r&&l.push.apply(l,c.getChildren(!0,s,o)))),c=c._next;return l},e.getById=function(r){for(var s=this.getChildren(1,1,1),o=s.length;o--;)if(s[o].vars.id===r)return s[o]},e.remove=function(r){return Tn(r)?this.removeLabel(r):fn(r)?this.killTweensOf(r):(r.parent===this&&cu(this,r),r===this._recent&&(this._recent=this._last),lo(this))},e.totalTime=function(r,s){return arguments.length?(this._forcing=1,!this._dp&&this._ts&&(this._start=on(Si.time-(this._ts>0?r/this._ts:(this.totalDuration()-r)/-this._ts))),i.prototype.totalTime.call(this,r,s),this._forcing=0,this):this._tTime},e.addLabel=function(r,s){return this.labels[r]=Qi(this,s),this},e.removeLabel=function(r){return delete this.labels[r],this},e.addPause=function(r,s,o){var a=xn.delayedCall(0,s||dl,o);return a.data="isPause",this._hasPause=1,Ar(this,a,Qi(this,r))},e.removePause=function(r){var s=this._first;for(r=Qi(this,r);s;)s._start===r&&s.data==="isPause"&&As(s),s=s._next},e.killTweensOf=function(r,s,o){for(var a=this.getTweensOf(r,o),l=a.length;l--;)ws!==a[l]&&a[l].kill(r,s);return this},e.getTweensOf=function(r,s){for(var o=[],a=er(r),l=this._first,c=Kr(s),u;l;)l instanceof xn?gM(l._targets,a)&&(c?(!ws||l._initted&&l._ts)&&l.globalTime(0)<=s&&l.globalTime(l.totalDuration())>s:!s||l.isActive())&&o.push(l):(u=l.getTweensOf(a,s)).length&&o.push.apply(o,u),l=l._next;return o},e.tweenTo=function(r,s){s=s||{};var o=this,a=Qi(o,r),l=s,c=l.startAt,u=l.onStart,d=l.onStartParams,h=l.immediateRender,f,p=xn.to(o,Ni({ease:s.ease||"none",lazy:!1,immediateRender:!1,time:a,overwrite:"auto",duration:s.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale())||qe,onStart:function(){if(o.pause(),!f){var g=s.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale());p._dur!==g&&Zo(p,g,0,1).render(p._time,!0,!0),f=1}u&&u.apply(p,d||[])}},s));return h?p.render(0):p},e.tweenFromTo=function(r,s,o){return this.tweenTo(s,Ni({startAt:{time:Qi(this,r)}},o))},e.recent=function(){return this._recent},e.nextLabel=function(r){return r===void 0&&(r=this._time),lg(this,Qi(this,r))},e.previousLabel=function(r){return r===void 0&&(r=this._time),lg(this,Qi(this,r),1)},e.currentLabel=function(r){return arguments.length?this.seek(r,!0):this.previousLabel(this._time+qe)},e.shiftChildren=function(r,s,o){o===void 0&&(o=0);var a=this._first,l=this.labels,c;for(r=on(r);a;)a._start>=o&&(a._start+=r,a._end+=r),a=a._next;if(s)for(c in l)l[c]>=o&&(l[c]+=r);return lo(this)},e.invalidate=function(r){var s=this._first;for(this._lock=0;s;)s.invalidate(r),s=s._next;return i.prototype.invalidate.call(this,r)},e.clear=function(r){r===void 0&&(r=!0);for(var s=this._first,o;s;)o=s._next,this.remove(s),s=o;return this._dp&&(this._time=this._tTime=this._pTime=0),r&&(this.labels={}),lo(this)},e.totalDuration=function(r){var s=0,o=this,a=o._last,l=tr,c,u,d;if(arguments.length)return o.timeScale((o._repeat<0?o.duration():o.totalDuration())/(o.reversed()?-r:r));if(o._dirty){for(d=o.parent;a;)c=a._prev,a._dirty&&a.totalDuration(),u=a._start,u>l&&o._sort&&a._ts&&!o._lock?(o._lock=1,Ar(o,a,u-a._delay,1)._lock=0):l=u,u<0&&a._ts&&(s-=u,(!d&&!o._dp||d&&d.smoothChildTiming)&&(o._start+=on(u/o._ts),o._time-=u,o._tTime-=u),o.shiftChildren(-u,!1,-1/0),l=0),a._end>s&&a._ts&&(s=a._end),a=c;Zo(o,o===an&&o._time>s?o._time:s,1,1),o._dirty=0}return o._tDur},t.updateRoot=function(r){if(an._ts&&(xg(an,iu(r,an)),_g=Si.frame),Si.frame>=rg){rg+=wi.autoSleep||120;var s=an._first;if((!s||!s._ts)&&wi.autoSleep&&Si._listeners.length<2){for(;s&&!s._ts;)s=s._next;s||Si.sleep()}}},t})(ml);Ni(Vn.prototype,{_lock:0,_hasPause:0,_forcing:0});var zM=function(t,e,n,r,s,o,a){var l=new si(this._pt,t,e,0,1,sp,null,s),c=0,u=0,d,h,f,p,x,g,_,S;for(l.b=n,l.e=r,n+="",r+="",(_=~r.indexOf("random("))&&(r=Ko(r)),o&&(S=[n,r],o(S,t,e),n=S[0],r=S[1]),h=n.match(Cd)||[];d=Cd.exec(r);)p=d[0],x=r.substring(c,d.index),f?f=(f+1)%5:x.substr(-5)==="rgba("&&(f=1),p!==h[u++]&&(g=parseFloat(h[u-1])||0,l._pt={_next:l._pt,p:x||u===1?x:",",s:g,c:p.charAt(1)==="="?fo(g,p)-g:parseFloat(p)-g,m:f&&f<4?Math.round:0},c=Cd.lastIndex);return l.c=c<r.length?r.substring(c,r.length):"",l.fp=a,(qd.test(r)||_)&&(l.e=0),this._pt=l,l},ep=function(t,e,n,r,s,o,a,l,c,u){fn(r)&&(r=r(s||0,t,o));var d=t[e],h=n!=="get"?n:fn(d)?c?t[e.indexOf("set")||!fn(t["get"+e.substr(3)])?e:"get"+e.substr(3)](c):t[e]():d,f=fn(d)?c?XM:Bg:rp,p;if(Tn(r)&&(~r.indexOf("random(")&&(r=Ko(r)),r.charAt(1)==="="&&(p=fo(h,r)+(Bn(h)||0),(p||p===0)&&(r=p))),!u||h!==r||Vd)return!isNaN(h*r)&&r!==""?(p=new si(this._pt,t,e,+h||0,r-(h||0),typeof d=="boolean"?YM:kg,0,f),c&&(p.fp=c),a&&p.modifier(a,this,t),this._pt=p):(!d&&!(e in t)&&lu(e,r),zM.call(this,t,e,h,r,f,l||wi.stringFilter,c))},GM=function(t,e,n,r,s){if(fn(t)&&(t=ul(t,s,e,n,r)),!Cr(t)||t.style&&t.nodeType||Hn(t)||dg(t))return Tn(t)?ul(t,s,e,n,r):t;var o={},a;for(a in t)o[a]=ul(t[a],s,e,n,r);return o},np=function(t,e,n,r,s,o){var a,l,c,u;if(Mi[t]&&(a=new Mi[t]).init(s,a.rawVars?e[t]:GM(e[t],r,s,o,n),n,r,o)!==!1&&(n._pt=l=new si(n._pt,s,t,0,1,a.render,a,0,a.priority),n!==qo))for(c=n._ptLookup[n._targets.indexOf(s)],u=a._props.length;u--;)c[a._props[u]]=l;return a},ws,Vd,ip=function i(t,e,n){var r=t.vars,s=r.ease,o=r.startAt,a=r.immediateRender,l=r.lazy,c=r.onUpdate,u=r.runBackwards,d=r.yoyoEase,h=r.keyframes,f=r.autoRevert,p=t._dur,x=t._startAt,g=t._targets,_=t.parent,S=_&&_.data==="nested"?_.vars.targets:g,w=t._overwrite==="auto"&&!Hd,v=t.timeline,y=r.easeReverse||d,b,m,M,A,T,L,O,Y,F,H,W,z,et;if(v&&(!h||!s)&&(s="none"),t._ease=co(s,hl.ease),t._rEase=y&&(co(y)||t._ease),t._from=!v&&!!r.runBackwards,t._from&&(t.ratio=1),!v||h&&!r.stagger){if(Y=g[0]?Es(g[0]).harness:0,z=Y&&r[Y.prop],b=nu(r,$d),x&&(x._zTime<0&&x.progress(1),e<0&&u&&a&&!f?x.render(-1,!0):x.revert(u&&p?Kc:pM),x._lazy=0),o){if(As(t._startAt=xn.set(g,Ni({data:"isStart",overwrite:!1,parent:_,immediateRender:!0,lazy:!x&&bi(l),startAt:null,delay:0,onUpdate:c&&function(){return Li(t,"onUpdate")},stagger:0},o))),t._startAt._dp=0,t._startAt._sat=t,e<0&&(Un||!a&&!f)&&t._startAt.revert(Kc),a&&p&&e<=0&&n<=0){e&&(t._zTime=e);return}}else if(u&&p&&!x){if(e&&(a=!1),M=Ni({overwrite:!1,data:"isFromStart",lazy:a&&!x&&bi(l),immediateRender:a,stagger:0,parent:_},b),z&&(M[Y.prop]=z),As(t._startAt=xn.set(g,M)),t._startAt._dp=0,t._startAt._sat=t,e<0&&(Un?t._startAt.revert(Kc):t._startAt.render(-1,!0)),t._zTime=e,!a)i(t._startAt,qe,qe);else if(!e)return}for(t._pt=t._ptCache=0,l=p&&bi(l)||l&&!p,m=0;m<g.length;m++){if(T=g[m],O=T._gsap||Jd(g)[m]._gsap,t._ptLookup[m]=H={},Ud[O.id]&&Ts.length&&eu(),W=S===g?m:S.indexOf(T),Y&&(F=new Y).init(T,z||b,t,W,S)!==!1&&(t._pt=A=new si(t._pt,T,F.name,0,1,F.render,F,0,F.priority),F._props.forEach(function(J){H[J]=A}),F.priority&&(L=1)),!Y||z)for(M in b)Mi[M]&&(F=np(M,b,t,W,T,S))?F.priority&&(L=1):H[M]=A=ep.call(t,T,M,"get",b[M],W,S,0,r.stringFilter);t._op&&t._op[m]&&t.kill(T,t._op[m]),w&&t._pt&&(ws=t,an.killTweensOf(T,H,t.globalTime(e)),et=!t.parent,ws=0),t._pt&&l&&(Ud[O.id]=1)}L&&ap(t),t._onInit&&t._onInit(t)}t._onUpdate=c,t._initted=(!t._op||t._pt)&&!et,h&&e<=0&&v.render(tr,!0,!0)},VM=function(t,e,n,r,s,o,a,l){var c=(t._pt&&t._ptCache||(t._ptCache={}))[e],u,d,h,f;if(!c)for(c=t._ptCache[e]=[],h=t._ptLookup,f=t._targets.length;f--;){if(u=h[f][e],u&&u.d&&u.d._pt)for(u=u.d._pt;u&&u.p!==e&&u.fp!==e;)u=u._next;if(!u)return Vd=1,t.vars[e]="+=0",ip(t,a),Vd=0,l?fl(e+" not eligible for reset. Try splitting into individual properties"):1;c.push(u)}for(f=c.length;f--;)d=c[f],u=d._pt||d,u.s=(r||r===0)&&!s?r:u.s+(r||0)+o*u.c,u.c=n-u.s,d.e&&(d.e=dn(n)+Bn(d.e)),d.b&&(d.b=u.s+Bn(d.b))},HM=function(t,e){var n=t[0]?Es(t[0]).harness:0,r=n&&n.aliases,s,o,a,l;if(!r)return e;s=Yo({},e);for(o in r)if(o in s)for(l=r[o].split(","),a=l.length;a--;)s[l[a]]=s[o];return s},WM=function(t,e,n,r){var s=e.ease||r||"power1.inOut",o,a;if(Hn(e))a=n[t]||(n[t]=[]),e.forEach(function(l,c){return a.push({t:c/(e.length-1)*100,v:l,e:s})});else for(o in e)a=n[o]||(n[o]=[]),o==="ease"||a.push({t:parseFloat(t),v:e[o],e:s})},ul=function(t,e,n,r,s){return fn(t)?t.call(e,n,r,s):Tn(t)&&~t.indexOf("random(")?Ko(t):t},su=Zd+"repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert",Ug={};ri(su+",id,stagger,delay,duration,paused,scrollTrigger",function(i){return Ug[i]=1});su=su.split(",");var xn=(function(i){hg(t,i);function t(n,r,s,o){var a;typeof r=="number"&&(s.duration=r,r=s,s=null),a=i.call(this,o?r:ll(r))||this;var l=a.vars,c=l.duration,u=l.delay,d=l.immediateRender,h=l.stagger,f=l.overwrite,p=l.keyframes,x=l.defaults,g=l.scrollTrigger,_=r.parent||an,S=(Hn(n)||dg(n)?Kr(n[0]):"length"in r)?[n]:er(n),w,v,y,b,m,M,A,T;if(a._targets=S.length?Jd(S):fl("GSAP target "+n+" not found. https://gsap.com",!wi.nullTargetWarn)||[],a._ptLookup=[],a._overwrite=f,p||h||Jc(c)||Jc(u)){r=a.vars;var L=r.easeReverse||r.yoyoEase;if(w=a.timeline=new Vn({data:"nested",defaults:x||{},targets:_&&_.data==="nested"?_.vars.targets:S}),w.kill(),w.parent=w._dp=Zr(a),w._start=0,h||Jc(c)||Jc(u)){if(b=S.length,A=h&&Ag(h),Cr(h))for(m in h)~su.indexOf(m)&&(T||(T={}),T[m]=h[m]);for(v=0;v<b;v++)y=nu(r,Ug),y.stagger=0,L&&(y.easeReverse=L),T&&Yo(y,T),M=S[v],y.duration=+ul(c,Zr(a),v,M,S),y.delay=(+ul(u,Zr(a),v,M,S)||0)-a._delay,!h&&b===1&&y.delay&&(a._delay=u=y.delay,a._start+=u,y.delay=0),w.to(M,y,A?A(v,M,S):0),w._ease=Ne.none;w.duration()?c=u=0:a.timeline=0}else if(p){ll(Ni(w.vars.defaults,{ease:"none"})),w._ease=co(p.ease||r.ease||"none");var O=0,Y,F,H;if(Hn(p))p.forEach(function(W){return w.to(S,W,">")}),w.duration();else{y={};for(m in p)m==="ease"||m==="easeEach"||WM(m,p[m],y,p.easeEach);for(m in y)for(Y=y[m].sort(function(W,z){return W.t-z.t}),O=0,v=0;v<Y.length;v++)F=Y[v],H={ease:F.e,duration:(F.t-(v?Y[v-1].t:0))/100*c},H[m]=F.v,w.to(S,H,O),O+=H.duration;w.duration()<c&&w.to({},{duration:c-w.duration()})}}c||a.duration(c=w.duration())}else a.timeline=0;return f===!0&&!Hd&&(ws=Zr(a),an.killTweensOf(S),ws=0),Ar(_,Zr(a),s),r.reversed&&a.reverse(),r.paused&&a.paused(!0),(d||!c&&!p&&a._start===on(_._time)&&bi(d)&&yM(Zr(a))&&_.data!=="nested")&&(a._tTime=-qe,a.render(Math.max(0,-u)||0)),g&&bg(Zr(a),g),a}var e=t.prototype;return e.render=function(r,s,o){var a=this._time,l=this._tDur,c=this._dur,u=r<0,d=r>l-qe&&!u?l:r<qe?0:r,h,f,p,x,g,_,S,w;if(!c)SM(this,r,s,o);else if(d!==this._tTime||!r||o||!this._initted&&this._tTime||this._startAt&&this._zTime<0!==u||this._lazy){if(h=d,w=this.timeline,this._repeat){if(x=c+this._rDelay,this._repeat<-1&&u)return this.totalTime(x*100+r,s,o);if(h=on(d%x),d===l?(p=this._repeat,h=c):(g=on(d/x),p=~~g,p&&p===g?(h=c,p--):h>c&&(h=c)),_=this._yoyo&&p&1,_&&(h=c-h),g=$o(this._tTime,x),h===a&&!o&&this._initted&&p===g)return this._tTime=d,this;p!==g&&this.vars.repeatRefresh&&!_&&!this._lock&&h!==x&&this._initted&&(this._lock=o=1,this.render(on(x*p),!0).invalidate()._lock=0)}if(!this._initted){if(wg(this,u?r:h,o,s,d))return this._tTime=0,this;if(a!==this._time&&!(o&&this.vars.repeatRefresh&&p!==g))return this;if(c!==this._dur)return this.render(r,s,o)}if(this._rEase){var v=h<a;if(v!==this._inv){var y=v?a:c-a;this._inv=v,this._from&&(this.ratio=1-this.ratio),this._invRatio=this.ratio,this._invTime=a,this._invRecip=y?(v?-1:1)/y:0,this._invScale=v?-this.ratio:1-this.ratio,this._invEase=v?this._rEase:this._ease}this.ratio=S=this._invRatio+this._invScale*this._invEase((h-this._invTime)*this._invRecip)}else this.ratio=S=this._ease(h/c);if(this._from&&(this.ratio=S=1-S),this._tTime=d,this._time=h,!this._act&&this._ts&&(this._act=1,this._lazy=0),!a&&d&&!s&&!g&&(Li(this,"onStart"),this._tTime!==d))return this;for(f=this._pt;f;)f.r(S,f.d),f=f._next;w&&w.render(r<0?r:w._dur*w._ease(h/this._dur),s,o)||this._startAt&&(this._zTime=r),this._onUpdate&&!s&&(u&&Bd(this,r,s,o),Li(this,"onUpdate")),this._repeat&&p!==g&&this.vars.onRepeat&&!s&&this.parent&&Li(this,"onRepeat"),(d===this._tDur||!d)&&this._tTime===d&&(u&&!this._onUpdate&&Bd(this,r,!0,!0),(r||!c)&&(d===this._tDur&&this._ts>0||!d&&this._ts<0)&&As(this,1),!s&&!(u&&!a)&&(d||a||_)&&(Li(this,d===l?"onComplete":"onReverseComplete",!0),this._prom&&!(d<l&&this.timeScale()>0)&&this._prom()))}return this},e.targets=function(){return this._targets},e.invalidate=function(r){return(!r||!this.vars.runBackwards)&&(this._startAt=0),this._pt=this._op=this._onUpdate=this._lazy=this.ratio=0,this._ptLookup=[],this.timeline&&this.timeline.invalidate(r),i.prototype.invalidate.call(this,r)},e.resetTo=function(r,s,o,a,l){pl||Si.wake(),this._ts||this.play();var c=Math.min(this._dur,(this._dp._time-this._start)*this._ts),u;return this._initted||ip(this,c),u=this._ease(c/this._dur),VM(this,r,s,o,a,u,c,l)?this.resetTo(r,s,o,a,1):(hu(this,0),this.parent||Mg(this._dp,this,"_first","_last",this._dp._sort?"_start":0),this.render(0))},e.kill=function(r,s){if(s===void 0&&(s="all"),!r&&(!s||s==="all"))return this._lazy=this._pt=0,this.parent?ol(this):this.scrollTrigger&&this.scrollTrigger.kill(!!Un),this;if(this.timeline){var o=this.timeline.totalDuration();return this.timeline.killTweensOf(r,s,ws&&ws.vars.overwrite!==!0)._first||ol(this),this.parent&&o!==this.timeline.totalDuration()&&Zo(this,this._dur*this.timeline._tDur/o,0,1),this}var a=this._targets,l=r?er(r):a,c=this._ptLookup,u=this._pt,d,h,f,p,x,g,_;if((!s||s==="all")&&xM(a,l))return s==="all"&&(this._pt=0),ol(this);for(d=this._op=this._op||[],s!=="all"&&(Tn(s)&&(x={},ri(s,function(S){return x[S]=1}),s=x),s=HM(a,s)),_=a.length;_--;)if(~l.indexOf(a[_])){h=c[_],s==="all"?(d[_]=s,p=h,f={}):(f=d[_]=d[_]||{},p=s);for(x in p)g=h&&h[x],g&&((!("kill"in g.d)||g.d.kill(x)===!0)&&cu(this,g,"_pt"),delete h[x]),f!=="all"&&(f[x]=1)}return this._initted&&!this._pt&&u&&ol(this),this},t.to=function(r,s){return new t(r,s,arguments[2])},t.from=function(r,s){return cl(1,arguments)},t.delayedCall=function(r,s,o,a){return new t(s,0,{immediateRender:!1,lazy:!1,overwrite:!1,delay:r,onComplete:s,onReverseComplete:s,onCompleteParams:o,onReverseCompleteParams:o,callbackScope:a})},t.fromTo=function(r,s,o){return cl(2,arguments)},t.set=function(r,s){return s.duration=0,s.repeatDelay||(s.repeat=0),new t(r,s)},t.killTweensOf=function(r,s,o){return an.killTweensOf(r,s,o)},t})(ml);Ni(xn.prototype,{_targets:[],_lazy:0,_startAt:0,_op:0,_onInit:0});ri("staggerTo,staggerFrom,staggerFromTo",function(i){xn[i]=function(){var t=new Vn,e=kd.call(arguments,0);return e.splice(i==="staggerFromTo"?5:4,0,0),t[i].apply(t,e)}});var rp=function(t,e,n){return t[e]=n},Bg=function(t,e,n){return t[e](n)},XM=function(t,e,n,r){return t[e](r.fp,n)},qM=function(t,e,n){return t.setAttribute(e,n)},fu=function(t,e){return fn(t[e])?Bg:au(t[e])&&t.setAttribute?qM:rp},kg=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e6)/1e6,e)},YM=function(t,e){return e.set(e.t,e.p,!!(e.s+e.c*t),e)},sp=function(t,e){var n=e._pt,r="";if(!t&&e.b)r=e.b;else if(t===1&&e.e)r=e.e;else{for(;n;)r=n.p+(n.m?n.m(n.s+n.c*t):Math.round((n.s+n.c*t)*1e4)/1e4)+r,n=n._next;r+=e.c}e.set(e.t,e.p,r,e)},op=function(t,e){for(var n=e._pt;n;)n.r(t,n.d),n=n._next},$M=function(t,e,n,r){for(var s=this._pt,o;s;)o=s._next,s.p===r&&s.modifier(t,e,n),s=o},ZM=function(t){for(var e=this._pt,n,r;e;)r=e._next,e.p===t&&!e.op||e.op===t?cu(this,e,"_pt"):e.dep||(n=1),e=r;return!n},JM=function(t,e,n,r){r.mSet(t,e,r.m.call(r.tween,n,r.mt),r)},ap=function(t){for(var e=t._pt,n,r,s,o;e;){for(n=e._next,r=s;r&&r.pr>e.pr;)r=r._next;(e._prev=r?r._prev:o)?e._prev._next=e:s=e,(e._next=r)?r._prev=e:o=e,e=n}t._pt=s},si=(function(){function i(e,n,r,s,o,a,l,c,u){this.t=n,this.s=s,this.c=o,this.p=r,this.r=a||kg,this.d=l||this,this.set=c||rp,this.pr=u||0,this._next=e,e&&(e._prev=this)}var t=i.prototype;return t.modifier=function(n,r,s){this.mSet=this.mSet||this.set,this.set=JM,this.m=n,this.mt=s,this.tween=r},i})();ri(Zd+"parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse",function(i){return $d[i]=1});Di.TweenMax=Di.TweenLite=xn;Di.TimelineLite=Di.TimelineMax=Vn;an=new Vn({sortChildren:!1,defaults:hl,autoRemoveChildren:!0,id:"root",smoothChildTiming:!0});wi.stringFilter=Qd;var uo=[],Qc={},KM=[],ug=0,jM=0,Dd=function(t){return(Qc[t]||KM).map(function(e){return e()})},gl=function(){var t=Date.now(),e=[];t-ug>2&&(Dd("matchMediaInit"),uo.forEach(function(n){var r=n.queries,s=n.conditions,o,a,l,c;for(a in r)o=Er.matchMedia(r[a]).matches,o&&(l=1),o!==s[a]&&(s[a]=o,c=1);c&&(n.revert(),l&&e.push(n))}),Dd("matchMediaRevert"),e.forEach(function(n){return n.onMatch(n,function(r){return n.add(null,r)})}),ug=t,Dd("matchMedia"))},zg=(function(){function i(e,n){this.selector=n&&zd(n),this.data=[],this._r=[],this.isReverted=!1,this.id=jM++,e&&this.add(e)}var t=i.prototype;return t.add=function(n,r,s){fn(n)&&(s=r,r=n,n=fn);var o=this,a=function(){var c=sn,u=o.selector,d;return c&&c!==o&&c.data.push(o),s&&(o.selector=zd(s)),sn=o,d=r.apply(o,arguments),fn(d)&&o._r.push(d),sn=c,o.selector=u,o.isReverted=!1,d};return o.last=a,n===fn?a(o,function(l){return o.add(null,l)}):n?o[n]=a:a},t.ignore=function(n){var r=sn;sn=null,n(this),sn=r},t.getTweens=function(){var n=[];return this.data.forEach(function(r){return r instanceof i?n.push.apply(n,r.getTweens()):r instanceof xn&&!(r.parent&&r.parent.data==="nested")&&n.push(r)}),n},t.clear=function(){this._r.length=this.data.length=0},t.kill=function(n,r){var s=this;if(n?(function(){for(var a=s.getTweens(),l=s.data.length,c;l--;)c=s.data[l],c.data==="isFlip"&&(c.revert(),c.getChildren(!0,!0,!1).forEach(function(u){return a.splice(a.indexOf(u),1)}));for(a.map(function(u){return{g:u._dur||u._delay||u._sat&&!u._sat.vars.immediateRender?u.globalTime(0):-1/0,t:u}}).sort(function(u,d){return d.g-u.g||-1/0}).forEach(function(u){return u.t.revert(n)}),l=s.data.length;l--;)c=s.data[l],c instanceof Vn?c.data!=="nested"&&(c.scrollTrigger&&c.scrollTrigger.revert(),c.kill()):!(c instanceof xn)&&c.revert&&c.revert(n);s._r.forEach(function(u){return u(n,s)}),s.isReverted=!0})():this.data.forEach(function(a){return a.kill&&a.kill()}),this.clear(),r){for(var o=uo.length;o--;)uo[o].id===this.id&&uo.splice(o,1);this._mqs&&this._mqs.forEach(function(a){return a.removeListener?a.removeListener(gl):a.removeEventListener("change",gl)}),this._mqs=null}},t.revert=function(n){this.kill(n||{})},i})(),QM=(function(){function i(e){this.contexts=[],this.scope=e,sn&&sn.data.push(this)}var t=i.prototype;return t.add=function(n,r,s){Cr(n)||(n={matches:n});var o=new zg(0,s||this.scope),a=o.conditions={},l,c,u;sn&&!o.selector&&(o.selector=sn.selector),this.contexts.push(o),r=o.add("onMatch",r),o.queries=n;for(c in n)c==="all"?u=1:(l=Er.matchMedia(n[c]),l&&(uo.indexOf(o)<0&&uo.push(o),(a[c]=l.matches)&&(u=1),l.addListener?l.addListener(gl):l.addEventListener("change",gl),(o._mqs||(o._mqs=[])).push(l)));return u&&r(o,function(d){return o.add(null,d)}),this},t.revert=function(n){this.kill(n||{})},t.kill=function(n){this.contexts.forEach(function(r){return r.kill(n,!0)})},i})(),ou={registerPlugin:function(){for(var t=arguments.length,e=new Array(t),n=0;n<t;n++)e[n]=arguments[n];e.forEach(function(r){return Dg(r)})},timeline:function(t){return new Vn(t)},getTweensOf:function(t,e){return an.getTweensOf(t,e)},getProperty:function(t,e,n,r){Tn(t)&&(t=er(t)[0]);var s=Es(t||{}).get,o=n?yg:vg;return n==="native"&&(n=""),t&&(e?o((Mi[e]&&Mi[e].get||s)(t,e,n,r)):function(a,l,c){return o((Mi[a]&&Mi[a].get||s)(t,a,l,c))})},quickSetter:function(t,e,n){if(t=er(t),t.length>1){var r=t.map(function(u){return Wn.quickSetter(u,e,n)}),s=r.length;return function(u){for(var d=s;d--;)r[d](u)}}t=t[0]||{};var o=Mi[e],a=Es(t),l=a.harness&&(a.harness.aliases||{})[e]||e,c=o?function(u){var d=new o;qo._pt=0,d.init(t,n?u+n:u,qo,0,[t]),d.render(1,d),qo._pt&&op(1,qo)}:a.set(t,l);return o?c:function(u){return c(t,l,n?u+n:u,a,1)}},quickTo:function(t,e,n){var r,s=Wn.to(t,Ni((r={},r[e]="+=0.1",r.paused=!0,r.stagger=0,r),n||{})),o=function(l,c,u){return s.resetTo(e,l,c,u)};return o.tween=s,o},isTweening:function(t){return an.getTweensOf(t,!0).length>0},defaults:function(t){return t&&t.ease&&(t.ease=co(t.ease,hl.ease)),sg(hl,t||{})},config:function(t){return sg(wi,t||{})},registerEffect:function(t){var e=t.name,n=t.effect,r=t.plugins,s=t.defaults,o=t.extendTimeline;(r||"").split(",").forEach(function(a){return a&&!Mi[a]&&!Di[a]&&fl(e+" effect requires "+a+" plugin.")}),Rd[e]=function(a,l,c){return n(er(a),Ni(l||{},s),c)},o&&(Vn.prototype[e]=function(a,l,c){return this.add(Rd[e](a,Cr(l)?l:(c=l)&&{},this),c)})},registerEase:function(t,e){Ne[t]=co(e)},parseEase:function(t,e){return arguments.length?co(t,e):Ne},getById:function(t){return an.getById(t)},exportRoot:function(t,e){t===void 0&&(t={});var n=new Vn(t),r,s;for(n.smoothChildTiming=bi(t.smoothChildTiming),an.remove(n),n._dp=0,n._time=n._tTime=an._time,r=an._first;r;)s=r._next,(e||!(!r._dur&&r instanceof xn&&r.vars.onComplete===r._targets[0]))&&Ar(n,r,r._start-r._delay),r=s;return Ar(an,n,0),n},context:function(t,e){return t?new zg(t,e):sn},matchMedia:function(t){return new QM(t)},matchMediaRefresh:function(){return uo.forEach(function(t){var e=t.conditions,n,r;for(r in e)e[r]&&(e[r]=!1,n=1);n&&t.revert()})||gl()},addEventListener:function(t,e){var n=Qc[t]||(Qc[t]=[]);~n.indexOf(e)||n.push(e)},removeEventListener:function(t,e){var n=Qc[t],r=n&&n.indexOf(e);r>=0&&n.splice(r,1)},utils:{wrap:PM,wrapYoyo:IM,distribute:Ag,random:Rg,snap:Cg,normalize:RM,getUnit:Bn,clamp:TM,splitColor:Ng,toArray:er,selector:zd,mapRange:Ig,pipe:AM,unitize:CM,interpolate:LM,shuffle:Eg},install:mg,effects:Rd,ticker:Si,updateRoot:Vn.updateRoot,plugins:Mi,globalTimeline:an,core:{PropTween:si,globals:gg,Tween:xn,Timeline:Vn,Animation:ml,getCache:Es,_removeLinkedListItem:cu,reverting:function(){return Un},context:function(t){return t&&sn&&(sn.data.push(t),t._ctx=sn),sn},suppressOverwrites:function(t){return Hd=t}}};ri("to,from,fromTo,delayedCall,set,killTweensOf",function(i){return ou[i]=xn[i]});Si.add(Vn.updateRoot);qo=ou.to({},{duration:0});var tS=function(t,e){for(var n=t._pt;n&&n.p!==e&&n.op!==e&&n.fp!==e;)n=n._next;return n},eS=function(t,e){var n=t._targets,r,s,o;for(r in e)for(s=n.length;s--;)o=t._ptLookup[s][r],o&&(o=o.d)&&(o._pt&&(o=tS(o,r)),o&&o.modifier&&o.modifier(e[r],t,n[s],r))},Nd=function(t,e){return{name:t,headless:1,rawVars:1,init:function(r,s,o){o._onInit=function(a){var l,c;if(Tn(s)&&(l={},ri(s,function(u){return l[u]=1}),s=l),e){l={};for(c in s)l[c]=e(s[c]);s=l}eS(a,s)}}}},Wn=ou.registerPlugin({name:"attr",init:function(t,e,n,r,s){var o,a,l;this.tween=n;for(o in e)l=t.getAttribute(o)||"",a=this.add(t,"setAttribute",(l||0)+"",e[o],r,s,0,0,o),a.op=o,a.b=l,this._props.push(o)},render:function(t,e){for(var n=e._pt;n;)Un?n.set(n.t,n.p,n.b,n):n.r(t,n.d),n=n._next}},{name:"endArray",headless:1,init:function(t,e){for(var n=e.length;n--;)this.add(t,n,t[n]||0,e[n],0,0,0,0,0,1)}},Nd("roundProps",Gd),Nd("modifiers"),Nd("snap",Cg))||ou;xn.version=Vn.version=Wn.version="3.15.1";pg=1;Wd()&&Jo();var nS=Ne.Power0,iS=Ne.Power1,rS=Ne.Power2,sS=Ne.Power3,oS=Ne.Power4,aS=Ne.Linear,lS=Ne.Quad,cS=Ne.Cubic,uS=Ne.Quart,hS=Ne.Quint,fS=Ne.Strong,dS=Ne.Elastic,pS=Ne.Back,mS=Ne.SteppedEase,gS=Ne.Bounce,_S=Ne.Sine,xS=Ne.Expo,vS=Ne.Circ;var Gg,Rs,Qo,dp,xo,yS,Vg,pp,MS=function(){return typeof window<"u"},Qr={},_o=180/Math.PI,ta=Math.PI/180,jo=Math.atan2,Hg=1e8,mp=/([A-Z])/g,SS=/(left|right|width|margin|padding|x)/i,bS=/[\s,\(]\S/,Rr={autoAlpha:"opacity,visibility",scale:"scaleX,scaleY",alpha:"opacity"},cp=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},wS=function(t,e){return e.set(e.t,e.p,t===1?e.e:Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},TS=function(t,e){return e.set(e.t,e.p,t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},ES=function(t,e){return e.set(e.t,e.p,t===1?e.e:t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},AS=function(t,e){var n=e.s+e.c*t;e.set(e.t,e.p,~~(n+(n<0?-.5:.5))+e.u,e)},Kg=function(t,e){return e.set(e.t,e.p,t?e.e:e.b,e)},jg=function(t,e){return e.set(e.t,e.p,t!==1?e.b:e.e,e)},CS=function(t,e,n){return t.style[e]=n},RS=function(t,e,n){return t.style.setProperty(e,n)},PS=function(t,e,n){return t._gsap[e]=n},IS=function(t,e,n){return t._gsap.scaleX=t._gsap.scaleY=n},LS=function(t,e,n,r,s){var o=t._gsap;o.scaleX=o.scaleY=n,o.renderTransform(s,o)},DS=function(t,e,n,r,s){var o=t._gsap;o[e]=n,o.renderTransform(s,o)},ln="transform",Ti=ln+"Origin",NS=function i(t,e){var n=this,r=this.target,s=r.style,o=r._gsap;if(t in Qr&&s){if(this.tfm=this.tfm||{},t!=="transform")t=Rr[t]||t,~t.indexOf(",")?t.split(",").forEach(function(a){return n.tfm[a]=jr(r,a)}):this.tfm[t]=o.x?o[t]:jr(r,t),t===Ti&&(this.tfm.zOrigin=o.zOrigin);else return Rr.transform.split(",").forEach(function(a){return i.call(n,a,e)});if(this.props.indexOf(ln)>=0)return;o.svg&&(this.svgo=r.getAttribute("data-svg-origin"),this.props.push(Ti,e,"")),t=ln}(s||e)&&this.props.push(t,e,s[t])},Qg=function(t){t.translate&&(t.removeProperty("translate"),t.removeProperty("scale"),t.removeProperty("rotate"))},FS=function(){var t=this.props,e=this.target,n=e.style,r=e._gsap,s,o;for(s=0;s<t.length;s+=3)t[s+1]?t[s+1]===2?e[t[s]](t[s+2]):e[t[s]]=t[s+2]:t[s+2]?n[t[s]]=t[s+2]:n.removeProperty(t[s].substr(0,2)==="--"?t[s]:t[s].replace(mp,"-$1").toLowerCase());if(this.tfm){for(o in this.tfm)r[o]=this.tfm[o];r.svg&&(r.renderTransform(),e.setAttribute("data-svg-origin",this.svgo||"")),s=pp(),(!s||!s.isStart)&&!n[ln]&&(Qg(n),r.zOrigin&&n[Ti]&&(n[Ti]+=" "+r.zOrigin+"px",r.zOrigin=0,r.renderTransform()),r.uncache=1)}},t_=function(t,e){var n={target:t,props:[],revert:FS,save:NS};return t._gsap||Wn.core.getCache(t),e&&t.style&&t.nodeType&&e.split(",").forEach(function(r){return n.save(r)}),n},e_,up=function(t,e){var n=Rs.createElementNS?Rs.createElementNS((e||"http://www.w3.org/1999/xhtml").replace(/^https/,"http"),t):Rs.createElement(t);return n&&n.style?n:Rs.createElement(t)},Fi=function i(t,e,n){var r=getComputedStyle(t);return r[e]||r.getPropertyValue(e.replace(mp,"-$1").toLowerCase())||r.getPropertyValue(e)||!n&&i(t,ea(e)||e,1)||""},Wg="O,Moz,ms,Ms,Webkit".split(","),ea=function(t,e,n){var r=e||xo,s=r.style,o=5;if(t in s&&!n)return t;for(t=t.charAt(0).toUpperCase()+t.substr(1);o--&&!(Wg[o]+t in s););return o<0?null:(o===3?"ms":o>=0?Wg[o]:"")+t},hp=function(){MS()&&window.document&&(Gg=window,Rs=Gg.document,Qo=Rs.documentElement,xo=up("div")||{style:{}},yS=up("div"),ln=ea(ln),Ti=ln+"Origin",xo.style.cssText="border-width:0;line-height:0;position:absolute;padding:0",e_=!!ea("perspective"),pp=Wn.core.reverting,dp=1)},Xg=function(t){var e=t.ownerSVGElement,n=up("svg",e&&e.getAttribute("xmlns")||"http://www.w3.org/2000/svg"),r=t.cloneNode(!0),s;r.style.display="block",n.appendChild(r),Qo.appendChild(n);try{s=r.getBBox()}catch{}return n.removeChild(r),Qo.removeChild(n),s},qg=function(t,e){for(var n=e.length;n--;)if(t.hasAttribute(e[n]))return t.getAttribute(e[n])},n_=function(t){var e,n;try{e=t.getBBox()}catch{e=Xg(t),n=1}return e&&(e.width||e.height)||n||(e=Xg(t)),e&&!e.width&&!e.x&&!e.y?{x:+qg(t,["x","cx","x1"])||0,y:+qg(t,["y","cy","y1"])||0,width:0,height:0}:e},i_=function(t){return!!(t.getCTM&&(!t.parentNode||t.ownerSVGElement)&&n_(t))},Is=function(t,e){if(e){var n=t.style,r;e in Qr&&e!==Ti&&(e=ln),n.removeProperty?(r=e.substr(0,2),(r==="ms"||e.substr(0,6)==="webkit")&&(e="-"+e),n.removeProperty(r==="--"?e:e.replace(mp,"-$1").toLowerCase())):n.removeAttribute(e)}},Ps=function(t,e,n,r,s,o){var a=new si(t._pt,e,n,0,1,o?jg:Kg);return t._pt=a,a.b=r,a.e=s,t._props.push(n),a},Yg={deg:1,rad:1,turn:1},OS={grid:1,flex:1},Ls=function i(t,e,n,r){var s=parseFloat(n)||0,o=(n+"").trim().substr((s+"").length)||"px",a=xo.style,l=SS.test(e),c=t.tagName.toLowerCase()==="svg",u=(c?"client":"offset")+(l?"Width":"Height"),d=100,h=r==="px",f=r==="%",p,x,g,_;if(r===o||!s||Yg[r]||Yg[o])return s;if(o!=="px"&&!h&&(s=i(t,e,n,"px")),_=t.getCTM&&i_(t),(f||o==="%")&&(Qr[e]||~e.indexOf("adius")))return p=_?t.getBBox()[l?"width":"height"]:t[u],dn(f?s/p*d:s/100*p);if(a[l?"width":"height"]=d+(h?o:r),x=r!=="rem"&&~e.indexOf("adius")||r==="em"&&t.appendChild&&!c?t:t.parentNode,_&&(x=(t.ownerSVGElement||{}).parentNode),(!x||x===Rs||!x.appendChild)&&(x=Rs.body),g=x._gsap,g&&f&&g.width&&l&&g.time===Si.time&&!g.uncache)return dn(s/g.width*d);if(f&&(e==="height"||e==="width")){var S=t.style[e];t.style[e]=d+r,p=t[u],S?t.style[e]=S:Is(t,e)}else(f||o==="%")&&!OS[Fi(x,"display")]&&(a.position=Fi(t,"position")),x===t&&(a.position="static"),x.appendChild(xo),p=xo[u],x.removeChild(xo),a.position="absolute";return l&&f&&(g=Es(x),g.time=Si.time,g.width=x[u]),dn(h?p*s/d:p&&s?d/p*s:0)},jr=function(t,e,n,r){var s;return dp||hp(),e in Rr&&e!=="transform"&&(e=Rr[e],~e.indexOf(",")&&(e=e.split(",")[0])),Qr[e]&&e!=="transform"?(s=yl(t,r),s=e!=="transformOrigin"?s[e]:s.svg?s.origin:pu(Fi(t,Ti))+" "+s.zOrigin+"px"):(s=t.style[e],(!s||s==="auto"||r||~(s+"").indexOf("calc("))&&(s=du[e]&&du[e](t,e,n)||Fi(t,e)||Kd(t,e)||(e==="opacity"?1:0))),n&&!~(s+"").trim().indexOf(" ")?Ls(t,e,s,n)+n:s},US=function(t,e,n,r){if(!n||n==="none"){var s=ea(e,t,1),o=s&&Fi(t,s,1);o&&o!==n?(e=s,n=o):e==="borderColor"&&(n=Fi(t,"borderTopColor"))}var a=new si(this._pt,t.style,e,0,1,sp),l=0,c=0,u,d,h,f,p,x,g,_,S,w,v,y;if(a.b=n,a.e=r,n+="",r+="",r.substring(0,6)==="var(--"&&(r=Fi(t,r.substring(4,r.indexOf(")")))),r==="auto"&&(x=t.style[e],t.style[e]=r,r=Fi(t,e)||r,x?t.style[e]=x:Is(t,e)),u=[n,r],Qd(u),n=u[0],r=u[1],h=n.match(ho)||[],y=r.match(ho)||[],y.length){for(;d=ho.exec(r);)g=d[0],S=r.substring(l,d.index),p?p=(p+1)%5:(S.substr(-5)==="rgba("||S.substr(-5)==="hsla(")&&(p=1),g!==(x=h[c++]||"")&&(f=parseFloat(x)||0,v=x.substr((f+"").length),g.charAt(1)==="="&&(g=fo(f,g)+v),_=parseFloat(g),w=g.substr((_+"").length),l=ho.lastIndex-w.length,w||(w=w||wi.units[e]||v,l===r.length&&(r+=w,a.e+=w)),v!==w&&(f=Ls(t,e,x,w)||0),a._pt={_next:a._pt,p:S||c===1?S:",",s:f,c:_-f,m:p&&p<4||e==="zIndex"?Math.round:0});a.c=l<r.length?r.substring(l,r.length):""}else a.r=e==="display"&&r==="none"?jg:Kg;return qd.test(r)&&(a.e=0),this._pt=a,a},$g={top:"0%",bottom:"100%",left:"0%",right:"100%",center:"50%"},BS=function(t){var e=t.split(" "),n=e[0],r=e[1]||"50%";return(n==="top"||n==="bottom"||r==="left"||r==="right")&&(t=n,n=r,r=t),e[0]=$g[n]||n,e[1]=$g[r]||r,e.join(" ")},kS=function(t,e){if(e.tween&&e.tween._time===e.tween._dur){var n=e.t,r=n.style,s=e.u,o=n._gsap,a,l,c;if(s==="all"||s===!0)r.cssText="",l=1;else for(s=s.split(","),c=s.length;--c>-1;)a=s[c],Qr[a]&&(l=1,a=a==="transformOrigin"?Ti:ln),Is(n,a);l&&(Is(n,ln),o&&(o.svg&&n.removeAttribute("transform"),r.scale=r.rotate=r.translate="none",yl(n,1),o.uncache=1,Qg(r)))}},du={clearProps:function(t,e,n,r,s){if(s.data!=="isFromStart"){var o=t._pt=new si(t._pt,e,n,0,0,kS);return o.u=r,o.pr=-10,o.tween=s,t._props.push(n),1}}},vl=[1,0,0,1,0,0],r_={},s_=function(t){return t==="matrix(1, 0, 0, 1, 0, 0)"||t==="none"||!t},Zg=function(t){var e=Fi(t,ln);return s_(e)?vl:e.substr(7).match(Xd).map(dn)},gp=function(t,e){var n=t._gsap||Es(t),r=t.style,s=Zg(t),o,a,l,c;return n.svg&&t.getAttribute("transform")?(l=t.transform.baseVal.consolidate().matrix,s=[l.a,l.b,l.c,l.d,l.e,l.f],s.join(",")==="1,0,0,1,0,0"?vl:s):(s===vl&&!t.offsetParent&&t!==Qo&&!n.svg&&(l=r.display,r.display="block",o=t.parentNode,(!o||!t.offsetParent&&!t.getBoundingClientRect().width)&&(c=1,a=t.nextElementSibling,Qo.appendChild(t)),s=Zg(t),l?r.display=l:Is(t,"display"),c&&(a?o.insertBefore(t,a):o?o.appendChild(t):Qo.removeChild(t))),e&&s.length>6?[s[0],s[1],s[4],s[5],s[12],s[13]]:s)},fp=function(t,e,n,r,s,o){var a=t._gsap,l=s||gp(t,!0),c=a.xOrigin||0,u=a.yOrigin||0,d=a.xOffset||0,h=a.yOffset||0,f=l[0],p=l[1],x=l[2],g=l[3],_=l[4],S=l[5],w=e.split(" "),v=parseFloat(w[0])||0,y=parseFloat(w[1])||0,b,m,M,A;n?l!==vl&&(m=f*g-p*x)&&(M=v*(g/m)+y*(-x/m)+(x*S-g*_)/m,A=v*(-p/m)+y*(f/m)-(f*S-p*_)/m,v=M,y=A):(b=n_(t),v=b.x+(~w[0].indexOf("%")?v/100*b.width:v),y=b.y+(~(w[1]||w[0]).indexOf("%")?y/100*b.height:y)),r||r!==!1&&a.smooth?(_=v-c,S=y-u,a.xOffset=d+(_*f+S*x)-_,a.yOffset=h+(_*p+S*g)-S):a.xOffset=a.yOffset=0,a.xOrigin=v,a.yOrigin=y,a.smooth=!!r,a.origin=e,a.originIsAbsolute=!!n,t.style[Ti]="0px 0px",o&&(Ps(o,a,"xOrigin",c,v),Ps(o,a,"yOrigin",u,y),Ps(o,a,"xOffset",d,a.xOffset),Ps(o,a,"yOffset",h,a.yOffset)),t.setAttribute("data-svg-origin",v+" "+y)},yl=function(t,e){var n=t._gsap||new tp(t);if("x"in n&&!e&&!n.uncache)return n;var r=t.style,s=n.scaleX<0,o="px",a="deg",l=getComputedStyle(t),c=Fi(t,Ti)||"0",u,d,h,f,p,x,g,_,S,w,v,y,b,m,M,A,T,L,O,Y,F,H,W,z,et,J,D,rt,it,ft,G,xt;return u=d=h=x=g=_=S=w=v=0,f=p=1,n.svg=!!(t.getCTM&&i_(t)),l.translate&&((l.translate!=="none"||l.scale!=="none"||l.rotate!=="none")&&(r[ln]=(l.translate!=="none"?"translate3d("+(l.translate+" 0 0").split(" ").slice(0,3).join(", ")+") ":"")+(l.rotate!=="none"?"rotate("+l.rotate+") ":"")+(l.scale!=="none"?"scale("+l.scale.split(" ").join(",")+") ":"")+(l[ln]!=="none"?l[ln]:"")),r.scale=r.rotate=r.translate="none"),m=gp(t,n.svg),n.svg&&(n.uncache?(et=t.getBBox(),c=n.xOrigin-et.x+"px "+(n.yOrigin-et.y)+"px",z=""):z=!e&&t.getAttribute("data-svg-origin"),fp(t,z||c,!!z||n.originIsAbsolute,n.smooth!==!1,m)),y=n.xOrigin||0,b=n.yOrigin||0,m!==vl&&(L=m[0],O=m[1],Y=m[2],F=m[3],u=H=m[4],d=W=m[5],m.length===6?(f=Math.sqrt(L*L+O*O),p=Math.sqrt(F*F+Y*Y),x=L||O?jo(O,L)*_o:0,S=Y||F?jo(Y,F)*_o+x:0,S&&(p*=Math.abs(Math.cos(S*ta))),n.svg&&(u-=y-(y*L+b*Y),d-=b-(y*O+b*F))):(xt=m[6],ft=m[7],D=m[8],rt=m[9],it=m[10],G=m[11],u=m[12],d=m[13],h=m[14],M=jo(xt,it),g=M*_o,M&&(A=Math.cos(-M),T=Math.sin(-M),z=H*A+D*T,et=W*A+rt*T,J=xt*A+it*T,D=H*-T+D*A,rt=W*-T+rt*A,it=xt*-T+it*A,G=ft*-T+G*A,H=z,W=et,xt=J),M=jo(-Y,it),_=M*_o,M&&(A=Math.cos(-M),T=Math.sin(-M),z=L*A-D*T,et=O*A-rt*T,J=Y*A-it*T,G=F*T+G*A,L=z,O=et,Y=J),M=jo(O,L),x=M*_o,M&&(A=Math.cos(M),T=Math.sin(M),z=L*A+O*T,et=H*A+W*T,O=O*A-L*T,W=W*A-H*T,L=z,H=et),g&&Math.abs(g)+Math.abs(x)>359.9&&(g=x=0,_=180-_),f=dn(Math.sqrt(L*L+O*O+Y*Y)),p=dn(Math.sqrt(W*W+xt*xt)),M=jo(H,W),S=Math.abs(M)>2e-4?M*_o:0,v=G?1/(G<0?-G:G):0),n.svg&&(z=t.getAttribute("transform"),n.forceCSS=t.setAttribute("transform","")||!s_(Fi(t,ln)),z&&t.setAttribute("transform",z))),Math.abs(S)>90&&Math.abs(S)<270&&(s?(f*=-1,S+=x<=0?180:-180,x+=x<=0?180:-180):(p*=-1,S+=S<=0?180:-180)),e=e||n.uncache,n.x=u-((n.xPercent=u&&(!e&&n.xPercent||(Math.round(t.offsetWidth/2)===Math.round(-u)?-50:0)))?t.offsetWidth*n.xPercent/100:0)+o,n.y=d-((n.yPercent=d&&(!e&&n.yPercent||(Math.round(t.offsetHeight/2)===Math.round(-d)?-50:0)))?t.offsetHeight*n.yPercent/100:0)+o,n.z=h+o,n.scaleX=dn(f),n.scaleY=dn(p),n.rotation=dn(x)+a,n.rotationX=dn(g)+a,n.rotationY=dn(_)+a,n.skewX=S+a,n.skewY=w+a,n.transformPerspective=v+o,(n.zOrigin=parseFloat(c.split(" ")[2])||!e&&n.zOrigin||0)&&(r[Ti]=pu(c)),n.xOffset=n.yOffset=0,n.force3D=wi.force3D,n.renderTransform=n.svg?GS:e_?o_:zS,n.uncache=0,n},pu=function(t){return(t=t.split(" "))[0]+" "+t[1]},lp=function(t,e,n){var r=Bn(e);return dn(parseFloat(e)+parseFloat(Ls(t,"x",n+"px",r)))+r},zS=function(t,e){e.z="0px",e.rotationY=e.rotationX="0deg",e.force3D=0,o_(t,e)},mo="0deg",xl="0px",go=") ",o_=function(t,e){var n=e||this,r=n.xPercent,s=n.yPercent,o=n.x,a=n.y,l=n.z,c=n.rotation,u=n.rotationY,d=n.rotationX,h=n.skewX,f=n.skewY,p=n.scaleX,x=n.scaleY,g=n.transformPerspective,_=n.force3D,S=n.target,w=n.zOrigin,v="",y=_==="auto"&&t&&t!==1||_===!0;if(w&&(d!==mo||u!==mo)){var b=parseFloat(u)*ta,m=Math.sin(b),M=Math.cos(b),A;b=parseFloat(d)*ta,A=Math.cos(b),o=lp(S,o,m*A*-w),a=lp(S,a,-Math.sin(b)*-w),l=lp(S,l,M*A*-w+w)}g!==xl&&(v+="perspective("+g+go),(r||s)&&(v+="translate("+r+"%, "+s+"%) "),(y||o!==xl||a!==xl||l!==xl)&&(v+=l!==xl||y?"translate3d("+o+", "+a+", "+l+") ":"translate("+o+", "+a+go),c!==mo&&(v+="rotate("+c+go),u!==mo&&(v+="rotateY("+u+go),d!==mo&&(v+="rotateX("+d+go),(h!==mo||f!==mo)&&(v+="skew("+h+", "+f+go),(p!==1||x!==1)&&(v+="scale("+p+", "+x+go),S.style[ln]=v||"translate(0, 0)"},GS=function(t,e){var n=e||this,r=n.xPercent,s=n.yPercent,o=n.x,a=n.y,l=n.rotation,c=n.skewX,u=n.skewY,d=n.scaleX,h=n.scaleY,f=n.target,p=n.xOrigin,x=n.yOrigin,g=n.xOffset,_=n.yOffset,S=n.forceCSS,w=parseFloat(o),v=parseFloat(a),y,b,m,M,A;l=parseFloat(l),c=parseFloat(c),u=parseFloat(u),u&&(u=parseFloat(u),c+=u,l+=u),l||c?(l*=ta,c*=ta,y=Math.cos(l)*d,b=Math.sin(l)*d,m=Math.sin(l-c)*-h,M=Math.cos(l-c)*h,c&&(u*=ta,A=Math.tan(c-u),A=Math.sqrt(1+A*A),m*=A,M*=A,u&&(A=Math.tan(u),A=Math.sqrt(1+A*A),y*=A,b*=A)),y=dn(y),b=dn(b),m=dn(m),M=dn(M)):(y=d,M=h,b=m=0),(w&&!~(o+"").indexOf("px")||v&&!~(a+"").indexOf("px"))&&(w=Ls(f,"x",o,"px"),v=Ls(f,"y",a,"px")),(p||x||g||_)&&(w=dn(w+p-(p*y+x*m)+g),v=dn(v+x-(p*b+x*M)+_)),(r||s)&&(A=f.getBBox(),w=dn(w+r/100*A.width),v=dn(v+s/100*A.height)),A="matrix("+y+","+b+","+m+","+M+","+w+","+v+")",f.setAttribute("transform",A),S&&(f.style[ln]=A)},VS=function(t,e,n,r,s){var o=360,a=Tn(s),l=parseFloat(s)*(a&&~s.indexOf("rad")?_o:1),c=l-r,u=r+c+"deg",d,h;return a&&(d=s.split("_")[1],d==="short"&&(c%=o,c!==c%(o/2)&&(c+=c<0?o:-o)),d==="cw"&&c<0?c=(c+o*Hg)%o-~~(c/o)*o:d==="ccw"&&c>0&&(c=(c-o*Hg)%o-~~(c/o)*o)),t._pt=h=new si(t._pt,e,n,r,c,wS),h.e=u,h.u="deg",t._props.push(n),h},Jg=function(t,e){for(var n in e)t[n]=e[n];return t},HS=function(t,e,n){var r=Jg({},n._gsap),s="perspective,force3D,transformOrigin,svgOrigin",o=n.style,a,l,c,u,d,h,f,p;r.svg?(c=n.getAttribute("transform"),n.setAttribute("transform",""),o[ln]=e,a=yl(n,1),Is(n,ln),n.setAttribute("transform",c)):(c=getComputedStyle(n)[ln],o[ln]=e,a=yl(n,1),o[ln]=c);for(l in Qr)c=r[l],u=a[l],c!==u&&s.indexOf(l)<0&&(f=Bn(c),p=Bn(u),d=f!==p?Ls(n,l,c,p):parseFloat(c),h=parseFloat(u),t._pt=new si(t._pt,a,l,d,h-d,cp),t._pt.u=p||0,t._props.push(l));Jg(a,r)};ri("padding,margin,Width,Radius",function(i,t){var e="Top",n="Right",r="Bottom",s="Left",o=(t<3?[e,n,r,s]:[e+s,e+n,r+n,r+s]).map(function(a){return t<2?i+a:"border"+a+i});du[t>1?"border"+i:i]=function(a,l,c,u,d){var h,f;if(arguments.length<4)return h=o.map(function(p){return jr(a,p,c)}),f=h.join(" "),f.split(h[0]).length===5?h[0]:f;h=(u+"").split(" "),f={},o.forEach(function(p,x){return f[p]=h[x]=h[x]||h[(x-1)/2|0]}),a.init(l,f,d)}});var _p={name:"css",register:hp,targetTest:function(t){return t.style&&t.nodeType},init:function(t,e,n,r,s){var o=this._props,a=t.style,l=n.vars.startAt,c,u,d,h,f,p,x,g,_,S,w,v,y,b,m,M,A;dp||hp(),this.styles=this.styles||t_(t),M=this.styles.props,this.tween=n;for(x in e)if(x!=="autoRound"&&(u=e[x],!(Mi[x]&&np(x,e,n,r,t,s)))){if(f=typeof u,p=du[x],f==="function"&&(u=u.call(n,r,t,s),f=typeof u),f==="string"&&~u.indexOf("random(")&&(u=Ko(u)),p)p(this,t,x,u,n)&&(m=1);else if(x.substr(0,2)==="--")c=(getComputedStyle(t).getPropertyValue(x)+"").trim(),u+="",Jr.lastIndex=0,Jr.test(c)||(g=Bn(c),_=Bn(u),_?g!==_&&(c=Ls(t,x,c,_)+_):g&&(u+=g)),this.add(a,"setProperty",c,u,r,s,0,0,x),o.push(x),M.push(x,0,a[x]);else if(f!=="undefined"){if(l&&x in l?(c=typeof l[x]=="function"?l[x].call(n,r,t,s):l[x],Tn(c)&&~c.indexOf("random(")&&(c=Ko(c)),Bn(c+"")||c==="auto"||(c+=wi.units[x]||Bn(jr(t,x))||""),(c+"").charAt(1)==="="&&(c=jr(t,x))):c=jr(t,x),h=parseFloat(c),S=f==="string"&&u.charAt(1)==="="&&u.substr(0,2),S&&(u=u.substr(2)),d=parseFloat(u),x in Rr&&(x==="autoAlpha"&&(h===1&&jr(t,"visibility")==="hidden"&&d&&(h=0),M.push("visibility",0,a.visibility),Ps(this,a,"visibility",h?"inherit":"hidden",d?"inherit":"hidden",!d)),x!=="scale"&&x!=="transform"&&(x=Rr[x],~x.indexOf(",")&&(x=x.split(",")[0]))),w=x in Qr,w){if(this.styles.save(x),A=u,f==="string"&&u.substring(0,6)==="var(--"){if(u=Fi(t,u.substring(4,u.indexOf(")"))),u.substring(0,5)==="calc("){var T=t.style.perspective;t.style.perspective=u,u=Fi(t,"perspective"),T?t.style.perspective=T:Is(t,"perspective")}d=parseFloat(u)}if(v||(y=t._gsap,y.renderTransform&&!e.parseTransform||yl(t,e.parseTransform),b=e.smoothOrigin!==!1&&y.smooth,v=this._pt=new si(this._pt,a,ln,0,1,y.renderTransform,y,0,-1),v.dep=1),x==="scale")this._pt=new si(this._pt,y,"scaleY",y.scaleY,(S?fo(y.scaleY,S+d):d)-y.scaleY||0,cp),this._pt.u=0,o.push("scaleY",x),x+="X";else if(x==="transformOrigin"){M.push(Ti,0,a[Ti]),u=BS(u),y.svg?fp(t,u,0,b,0,this):(_=parseFloat(u.split(" ")[2])||0,_!==y.zOrigin&&Ps(this,y,"zOrigin",y.zOrigin,_),Ps(this,a,x,pu(c),pu(u)));continue}else if(x==="svgOrigin"){fp(t,u,1,b,0,this);continue}else if(x in r_){VS(this,y,x,h,S?fo(h,S+u):u);continue}else if(x==="smoothOrigin"){Ps(this,y,"smooth",y.smooth,u);continue}else if(x==="force3D"){y[x]=u;continue}else if(x==="transform"){HS(this,u,t);continue}}else x in a||(x=ea(x)||x);if(w||(d||d===0)&&(h||h===0)&&!bS.test(u)&&x in a)g=(c+"").substr((h+"").length),d||(d=0),_=Bn(u)||(x in wi.units?wi.units[x]:g),g!==_&&(h=Ls(t,x,c,_)),this._pt=new si(this._pt,w?y:a,x,h,(S?fo(h,S+d):d)-h,!w&&(_==="px"||x==="zIndex")&&e.autoRound!==!1?AS:cp),this._pt.u=_||0,w&&A!==u?(this._pt.b=c,this._pt.e=A,this._pt.r=ES):g!==_&&_!=="%"&&(this._pt.b=c,this._pt.r=TS);else if(x in a)US.call(this,t,x,c,S?S+u:u);else if(x in t)this.add(t,x,c||t[x],S?S+u:u,r,s);else if(x!=="parseTransform"){lu(x,u);continue}w||(x in a?M.push(x,0,a[x]):typeof t[x]=="function"?M.push(x,2,t[x]()):M.push(x,1,c||t[x])),o.push(x)}}m&&ap(this)},render:function(t,e){if(e.tween._time||!pp())for(var n=e._pt;n;)n.r(t,n.d),n=n._next;else e.styles.revert()},get:jr,aliases:Rr,getSetter:function(t,e,n){var r=Rr[e];return r&&r.indexOf(",")<0&&(e=r),e in Qr&&e!==Ti&&(t._gsap.x||jr(t,"x"))?n&&Vg===n?e==="scale"?IS:PS:(Vg=n||{})&&(e==="scale"?LS:DS):t.style&&!au(t.style[e])?CS:~e.indexOf("-")?RS:fu(t,e)},core:{_removeProperty:Is,_getMatrix:gp}};Wn.utils.checkPrefix=ea;Wn.core.getStyleSaver=t_;(function(i,t,e,n){var r=ri(i+","+t+","+e,function(s){Qr[s]=1});ri(t,function(s){wi.units[s]="deg",r_[s]=1}),Rr[r[13]]=i+","+t,ri(n,function(s){var o=s.split(":");Rr[o[1]]=r[o[0]]})})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent","rotation,rotationX,rotationY,skewX,skewY","transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective","0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");ri("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective",function(i){wi.units[i]="px"});Wn.registerPlugin(_p);var ee=Wn.registerPlugin(_p)||Wn,KR=ee.core.Tween;function a_(i,t){for(var e=0;e<t.length;e++){var n=t[e];n.enumerable=n.enumerable||!1,n.configurable=!0,"value"in n&&(n.writable=!0),Object.defineProperty(i,n.key,n)}}function WS(i,t,e){return t&&a_(i.prototype,t),e&&a_(i,e),i}var kn,_u,XS,Ei,Ds,Ns,ia,c_,vo,ra,u_,ts,fr,h_,f_=function(){return kn||typeof window<"u"&&(kn=window.gsap)&&kn.registerPlugin&&kn},d_=1,na=[],_e=[],dr=[],Sl=Date.now,xp=function(t,e){return e},qS=function(){var t=ra.core,e=t.bridge||{},n=t._scrollers,r=t._proxies;n.push.apply(n,_e),r.push.apply(r,dr),_e=n,dr=r,xp=function(o,a){return e[o](a)}},ns=function(t,e){return~dr.indexOf(t)&&dr[dr.indexOf(t)+1][e]},bl=function(t){return!!~u_.indexOf(t)},ai=function(t,e,n,r,s){return t.addEventListener(e,n,{passive:r!==!1,capture:!!s})},oi=function(t,e,n,r){return t.removeEventListener(e,n,!!r)},mu="scrollLeft",gu="scrollTop",vp=function(){return ts&&ts.isPressed||_e.cache++},xu=function(t,e){var n=function r(s){if(s||s===0){d_&&Ei.history.scrollRestoration!=="manual"&&(Ei.history.scrollRestoration="manual");var o=ts&&ts.isPressed;s=r.v=Math.round(s)||(ts&&ts.iOS?1:0),t(s),r.cacheID=_e.cache,o&&xp("ss",s)}else(e||_e.cache!==r.cacheID||xp("ref"))&&(r.cacheID=_e.cache,r.v=t());return r.v+r.offset};return n.offset=0,t&&n},Xn={s:mu,p:"left",p2:"Left",os:"right",os2:"Right",d:"width",d2:"Width",a:"x",sc:xu(function(i){return arguments.length?Ei.scrollTo(i,Mn.sc()):Ei.pageXOffset||Ds[mu]||Ns[mu]||ia[mu]||0})},Mn={s:gu,p:"top",p2:"Top",os:"bottom",os2:"Bottom",d:"height",d2:"Height",a:"y",op:Xn,sc:xu(function(i){return arguments.length?Ei.scrollTo(Xn.sc(),i):Ei.pageYOffset||Ds[gu]||Ns[gu]||ia[gu]||0})},li=function(t,e){return(e&&e._ctx&&e._ctx.selector||kn.utils.toArray)(t)[0]||(typeof t=="string"&&kn.config().nullTargetWarn!==!1?console.warn("Element not found:",t):null)},YS=function(t,e){for(var n=e.length;n--;)if(e[n]===t||e[n].contains(t))return!0;return!1},es=function(t,e){var n=e.s,r=e.sc;bl(t)&&(t=Ds.scrollingElement||Ns);var s=_e.indexOf(t),o=r===Mn.sc?1:2;!~s&&(s=_e.push(t)-1),_e[s+o]||ai(t,"scroll",vp);var a=_e[s+o],l=a||(_e[s+o]=xu(ns(t,n),!0)||(bl(t)?r:xu(function(c){return arguments.length?t[n]=c:t[n]})));return l.target=t,a||(l.smooth=kn.getProperty(t,"scrollBehavior")==="smooth"),l},vu=function(t,e,n){var r=t,s=t,o=Sl(),a=o,l=e||50,c=Math.max(500,l*3),u=function(p,x){var g=Sl();x||g-o>l?(s=r,r=p,a=o,o=g):n?r+=p:r=s+(p-s)/(g-a)*(o-a)},d=function(){s=r=n?0:r,a=o=0},h=function(p){var x=a,g=s,_=Sl();return(p||p===0)&&p!==r&&u(p),o===a||_-a>c?0:(r+(n?g:-g))/((n?_:o)-x)*1e3};return{update:u,reset:d,getVelocity:h}},Ml=function(t,e){return e&&!t._gsapAllow&&t.cancelable!==!1&&t.preventDefault(),t.changedTouches?t.changedTouches[0]:t},l_=function(t){var e=Math.max.apply(Math,t),n=Math.min.apply(Math,t);return Math.abs(e)>=Math.abs(n)?e:n},p_=function(){ra=kn.core.globals().ScrollTrigger,ra&&ra.core&&qS()},m_=function(t){return kn=t||f_(),!_u&&kn&&typeof document<"u"&&document.body&&(Ei=window,Ds=document,Ns=Ds.documentElement,ia=Ds.body,u_=[Ei,Ds,Ns,ia],XS=kn.utils.clamp,h_=kn.core.context||function(){},vo="onpointerenter"in ia?"pointer":"mouse",c_=pn.isTouch=Ei.matchMedia&&Ei.matchMedia("(hover: none), (pointer: coarse)").matches?1:"ontouchstart"in Ei||navigator.maxTouchPoints>0||navigator.msMaxTouchPoints>0?2:0,fr=pn.eventTypes=("ontouchstart"in Ns?"touchstart,touchmove,touchcancel,touchend":"onpointerdown"in Ns?"pointerdown,pointermove,pointercancel,pointerup":"mousedown,mousemove,mouseup,mouseup").split(","),setTimeout(function(){return d_=0},500),_u=1),ra||p_(),_u};Xn.op=Mn;_e.cache=0;var pn=(function(){function i(e){this.init(e)}var t=i.prototype;return t.init=function(n){_u||m_(kn)||console.warn("Please gsap.registerPlugin(Observer)"),ra||p_();var r=n.tolerance,s=n.dragMinimum,o=n.type,a=n.target,l=n.lineHeight,c=n.debounce,u=n.preventDefault,d=n.onStop,h=n.onStopDelay,f=n.ignore,p=n.wheelSpeed,x=n.event,g=n.onDragStart,_=n.onDragEnd,S=n.onDrag,w=n.onPress,v=n.onRelease,y=n.onRight,b=n.onLeft,m=n.onUp,M=n.onDown,A=n.onChangeX,T=n.onChangeY,L=n.onChange,O=n.onToggleX,Y=n.onToggleY,F=n.onHover,H=n.onHoverEnd,W=n.onMove,z=n.ignoreCheck,et=n.isNormalizer,J=n.onGestureStart,D=n.onGestureEnd,rt=n.onWheel,it=n.onEnable,ft=n.onDisable,G=n.onClick,xt=n.scrollSpeed,dt=n.capture,Nt=n.allowClicks,Rt=n.lockAxis,Gt=n.onLockAxis;this.target=a=li(a)||Ns,this.vars=n,f&&(f=kn.utils.toArray(f)),r=r||1e-9,s=s||0,p=p||1,xt=xt||1,o=o||"wheel,touch,pointer",c=c!==!1,l||(l=parseFloat(Ei.getComputedStyle(ia).lineHeight)||22);var $t,zt,E,R,$,lt,vt,B=this,ht=0,at=0,wt=n.passive||!u&&n.passive!==!1,gt=es(a,Xn),X=es(a,Mn),nt=gt(),U=X(),Ot=~o.indexOf("touch")&&!~o.indexOf("pointer")&&fr[0]==="pointerdown",tt=bl(a),Mt=a.ownerDocument||Ds,ct=[0,0,0],Yt=[0,0,0],Vt=0,Ht=function(){return Vt=Sl()},N=function(It,Ct){return(B.event=It)&&f&&YS(It.target,f)||Ct&&Ot&&It.pointerType!=="touch"||z&&z(It,Ct)},C=function(){B._vx.reset(),B._vy.reset(),zt.pause(),d&&d(B)},ot=function(){var It=B.deltaX=l_(ct),Ct=B.deltaY=l_(Yt),bt=Math.abs(It)>=r,Ft=Math.abs(Ct)>=r;L&&(bt||Ft)&&L(B,It,Ct,ct,Yt),bt&&(y&&B.deltaX>0&&y(B),b&&B.deltaX<0&&b(B),A&&A(B),O&&B.deltaX<0!=ht<0&&O(B),ht=B.deltaX,ct[0]=ct[1]=ct[2]=0),Ft&&(M&&B.deltaY>0&&M(B),m&&B.deltaY<0&&m(B),T&&T(B),Y&&B.deltaY<0!=at<0&&Y(B),at=B.deltaY,Yt[0]=Yt[1]=Yt[2]=0),(R||E)&&(W&&W(B),E&&(g&&E===1&&g(B),S&&S(B),E=0),R=!1),lt&&!(lt=!1)&&Gt&&Gt(B),$&&(rt(B),$=!1),$t=0},K=function(It,Ct,bt){ct[bt]+=It,Yt[bt]+=Ct,B._vx.update(It),B._vy.update(Ct),c?$t||($t=requestAnimationFrame(ot)):ot()},pt=function(It,Ct){Rt&&!vt&&(B.axis=vt=Math.abs(It)>Math.abs(Ct)?"x":"y",lt=!0),vt!=="y"&&(ct[2]+=It,B._vx.update(It,!0)),vt!=="x"&&(Yt[2]+=Ct,B._vy.update(Ct,!0)),c?$t||($t=requestAnimationFrame(ot)):ot()},Pt=function(It){if(!N(It,1)){It=Ml(It,u);var Ct=It.clientX,bt=It.clientY,Ft=Ct-B.x,_t=bt-B.y,Xt=B.isDragging;B.x=Ct,B.y=bt,(Xt||(Ft||_t)&&(Math.abs(B.startX-Ct)>=s||Math.abs(B.startY-bt)>=s))&&(E||(E=Xt?2:1),Xt||(B.isDragging=!0),pt(Ft,_t))}},Dt=B.onPress=function(mt){N(mt,1)||mt&&mt.button||(B.axis=vt=null,zt.pause(),B.isPressed=!0,mt=Ml(mt),ht=at=0,B.startX=B.x=mt.clientX,B.startY=B.y=mt.clientY,B._vx.reset(),B._vy.reset(),ai(et?a:Mt,fr[1],Pt,wt,!0),B.deltaX=B.deltaY=0,w&&w(B))},j=B.onRelease=function(mt){if(!N(mt,1)){oi(et?a:Mt,fr[1],Pt,!0);var It=!isNaN(B.y-B.startY),Ct=B.isDragging,bt=Ct&&(Math.abs(B.x-B.startX)>3||Math.abs(B.y-B.startY)>3),Ft=Ml(mt);!bt&&It&&(B._vx.reset(),B._vy.reset(),u&&Nt&&kn.delayedCall(.08,function(){if(Sl()-Vt>300&&!mt.defaultPrevented){if(mt.target.click)mt.target.click();else if(Mt.createEvent){var _t=Mt.createEvent("MouseEvents");_t.initMouseEvent("click",!0,!0,Ei,1,Ft.screenX,Ft.screenY,Ft.clientX,Ft.clientY,!1,!1,!1,!1,0,null),mt.target.dispatchEvent(_t)}}})),B.isDragging=B.isGesturing=B.isPressed=!1,d&&Ct&&!et&&zt.restart(!0),E&&ot(),_&&Ct&&_(B),v&&v(B,bt)}},St=function(It){return It.touches&&It.touches.length>1&&(B.isGesturing=!0)&&J(It,B.isDragging)},Bt=function(){return(B.isGesturing=!1)||D(B)},V=function(It){if(!N(It)){var Ct=gt(),bt=X();K((Ct-nt)*xt,(bt-U)*xt,1),nt=Ct,U=bt,d&&zt.restart(!0)}},k=function(It){if(!N(It)){It=Ml(It,u),rt&&($=!0);var Ct=(It.deltaMode===1?l:It.deltaMode===2?Ei.innerHeight:1)*p;K(It.deltaX*Ct,It.deltaY*Ct,0),d&&!et&&zt.restart(!0)}},q=function(It){if(!N(It)){var Ct=It.clientX,bt=It.clientY,Ft=Ct-B.x,_t=bt-B.y;B.x=Ct,B.y=bt,R=!0,d&&zt.restart(!0),(Ft||_t)&&pt(Ft,_t)}},st=function(It){B.event=It,F(B)},ut=function(It){B.event=It,H(B)},Tt=function(It){return N(It)||Ml(It,u)&&G(B)};zt=B._dc=kn.delayedCall(h||.25,C).pause(),B.deltaX=B.deltaY=0,B._vx=vu(0,50,!0),B._vy=vu(0,50,!0),B.scrollX=gt,B.scrollY=X,B.isDragging=B.isGesturing=B.isPressed=!1,h_(this),B.enable=function(mt){return B.isEnabled||(ai(tt?Mt:a,"scroll",vp),o.indexOf("scroll")>=0&&ai(tt?Mt:a,"scroll",V,wt,dt),o.indexOf("wheel")>=0&&ai(a,"wheel",k,wt,dt),(o.indexOf("touch")>=0&&c_||o.indexOf("pointer")>=0)&&(ai(a,fr[0],Dt,wt,dt),ai(Mt,fr[2],j),ai(Mt,fr[3],j),Nt&&ai(a,"click",Ht,!0,!0),G&&ai(a,"click",Tt),J&&ai(Mt,"gesturestart",St),D&&ai(Mt,"gestureend",Bt),F&&ai(a,vo+"enter",st),H&&ai(a,vo+"leave",ut),W&&ai(a,vo+"move",q)),B.isEnabled=!0,B.isDragging=B.isGesturing=B.isPressed=R=E=!1,B._vx.reset(),B._vy.reset(),nt=gt(),U=X(),mt&&mt.type&&Dt(mt),it&&it(B)),B},B.disable=function(){B.isEnabled&&(na.filter(function(mt){return mt!==B&&bl(mt.target)}).length||oi(tt?Mt:a,"scroll",vp),B.isPressed&&(B._vx.reset(),B._vy.reset(),oi(et?a:Mt,fr[1],Pt,!0)),oi(tt?Mt:a,"scroll",V,dt),oi(a,"wheel",k,dt),oi(a,fr[0],Dt,dt),oi(Mt,fr[2],j),oi(Mt,fr[3],j),oi(a,"click",Ht,!0),oi(a,"click",Tt),oi(Mt,"gesturestart",St),oi(Mt,"gestureend",Bt),oi(a,vo+"enter",st),oi(a,vo+"leave",ut),oi(a,vo+"move",q),B.isEnabled=B.isPressed=B.isDragging=!1,ft&&ft(B))},B.kill=B.revert=function(){B.disable();var mt=na.indexOf(B);mt>=0&&na.splice(mt,1),ts===B&&(ts=0)},na.push(B),et&&bl(a)&&(ts=B),B.enable(x)},WS(i,[{key:"velocityX",get:function(){return this._vx.getVelocity()}},{key:"velocityY",get:function(){return this._vy.getVelocity()}}]),i})();pn.version="3.15.1";pn.create=function(i){return new pn(i)};pn.register=m_;pn.getAll=function(){return na.slice()};pn.getById=function(i){return na.filter(function(t){return t.vars.id===i})[0]};f_()&&kn.registerPlugin(pn);var jt,la,Me,He,Bi,ze,Dp,Fu,Ol,Pl,Tl,yu,qn,Bu,Ep,ui,g_,__,ca,D_,yp,N_,ci,Ap,F_,O_,Fs,Cp,Np,ua,Fp,Os,Rp,Mp,Mu=1,Yn=Date.now,Sp=Yn(),rr=0,El=0,x_=function(t,e,n){var r=Ui(t)&&(t.substr(0,6)==="clamp("||t.indexOf("max")>-1);return n["_"+e+"Clamp"]=r,r?t.substr(6,t.length-7):t},v_=function(t,e){return e&&(!Ui(t)||t.substr(0,6)!=="clamp(")?"clamp("+t+")":t},$S=function i(){return El&&requestAnimationFrame(i)},y_=function(){return Bu=1},M_=function(){return Bu=0},Pr=function(t){return t},Al=function(t){return Math.round(t*1e5)/1e5||0},U_=function(){return typeof window<"u"},B_=function(){return jt||U_()&&(jt=window.gsap)&&jt.registerPlugin&&jt},To=function(t){return!!~Dp.indexOf(t)},k_=function(t){return(t==="Height"?Fp:Me["inner"+t])||Bi["client"+t]||ze["client"+t]},z_=function(t){return ns(t,"getBoundingClientRect")||(To(t)?function(){return Nu.width=Me.innerWidth,Nu.height=Fp,Nu}:function(){return is(t)})},ZS=function(t,e,n){var r=n.d,s=n.d2,o=n.a;return(o=ns(t,"getBoundingClientRect"))?function(){return o()[r]}:function(){return(e?k_(s):t["client"+s])||0}},JS=function(t,e){return!e||~dr.indexOf(t)?z_(t):function(){return Nu}},Ir=function(t,e){var n=e.s,r=e.d2,s=e.d,o=e.a;return Math.max(0,(n="scroll"+r)&&(o=ns(t,n))?o()-z_(t)()[s]:To(t)?(Bi[n]||ze[n])-k_(r):t[n]-t["offset"+r])},Su=function(t,e){for(var n=0;n<ca.length;n+=3)(!e||~e.indexOf(ca[n+1]))&&t(ca[n],ca[n+1],ca[n+2])},Ui=function(t){return typeof t=="string"},$n=function(t){return typeof t=="function"},Cl=function(t){return typeof t=="number"},yo=function(t){return typeof t=="object"},wl=function(t,e,n){return t&&t.progress(e?0:1)&&n&&t.pause()},sa=function(t,e,n){if(t.enabled){var r=t._ctx?t._ctx.add(function(){return e(t,n)}):e(t,n);r&&r.totalTime&&(t.callbackAnimation=r)}},oa=Math.abs,G_="left",V_="top",Op="right",Up="bottom",So="width",bo="height",Il="Right",Ll="Left",Dl="Top",Nl="Bottom",Sn="padding",nr="margin",fa="Width",Bp="Height",En="px",ir=function(t){return Me.getComputedStyle(t.nodeType===Node.DOCUMENT_NODE?t.scrollingElement:t)},KS=function(t){var e=ir(t).position;t.style.position=e==="absolute"||e==="fixed"?e:"relative"},S_=function(t,e){for(var n in e)n in t||(t[n]=e[n]);return t},is=function(t,e){var n=e&&ir(t)[Ep]!=="matrix(1, 0, 0, 1, 0, 0)"&&jt.to(t,{x:0,y:0,xPercent:0,yPercent:0,rotation:0,rotationX:0,rotationY:0,scale:1,skewX:0,skewY:0}).progress(1),r=t.getBoundingClientRect?t.getBoundingClientRect():t.scrollingElement.getBoundingClientRect();return n&&n.progress(0).kill(),r},Ou=function(t,e){var n=e.d2;return t["offset"+n]||t["client"+n]||0},H_=function(t){var e=[],n=t.labels,r=t.duration(),s;for(s in n)e.push(n[s]/r);return e},jS=function(t){return function(e){return jt.utils.snap(H_(t),e)}},kp=function(t){var e=jt.utils.snap(t),n=Array.isArray(t)&&t.slice(0).sort(function(r,s){return r-s});return n?function(r,s,o){o===void 0&&(o=.001);var a;if(!s)return e(r);if(s>0){for(r-=o,a=0;a<n.length;a++)if(n[a]>=r)return n[a];return n[a-1]}else for(a=n.length,r+=o;a--;)if(n[a]<=r)return n[a];return n[0]}:function(r,s,o){o===void 0&&(o=.001);var a=e(r);return!s||Math.abs(a-r)<o||a-r<0==s<0?a:e(s<0?r-t:r+t)}},QS=function(t){return function(e,n){return kp(H_(t))(e,n.direction)}},bu=function(t,e,n,r){return n.split(",").forEach(function(s){return t(e,s,r)})},Ln=function(t,e,n,r,s){return t.addEventListener(e,n,{passive:!r,capture:!!s})},In=function(t,e,n,r){return t.removeEventListener(e,n,!!r)},wu=function(t,e,n){n=n&&n.wheelHandler,n&&(t(e,"wheel",n),t(e,"touchmove",n))},b_={startColor:"green",endColor:"red",indent:0,fontSize:"16px",fontWeight:"normal"},Tu={toggleActions:"play",anticipatePin:0},Uu={top:0,left:0,center:.5,bottom:1,right:1},Pu=function(t,e){if(Ui(t)){var n=t.indexOf("="),r=~n?+(t.charAt(n-1)+1)*parseFloat(t.substr(n+1)):0;~n&&(t.indexOf("%")>n&&(r*=e/100),t=t.substr(0,n-1)),t=r+(t in Uu?Uu[t]*e:~t.indexOf("%")?parseFloat(t)*e/100:parseFloat(t)||0)}return t},Eu=function(t,e,n,r,s,o,a,l){var c=s.startColor,u=s.endColor,d=s.fontSize,h=s.indent,f=s.fontWeight,p=He.createElement("div"),x=To(n)||ns(n,"pinType")==="fixed",g=t.indexOf("scroller")!==-1,_=x?ze:n.tagName==="IFRAME"?n.contentDocument.body:n,S=t.indexOf("start")!==-1,w=S?c:u,v="border-color:"+w+";font-size:"+d+";color:"+w+";font-weight:"+f+";pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;";return v+="position:"+((g||l)&&x?"fixed;":"absolute;"),(g||l||!x)&&(v+=(r===Mn?Op:Up)+":"+(o+parseFloat(h))+"px;"),a&&(v+="box-sizing:border-box;text-align:left;width:"+a.offsetWidth+"px;"),p._isStart=S,p.setAttribute("class","gsap-marker-"+t+(e?" marker-"+e:"")),p.style.cssText=v,p.innerText=e||e===0?t+"-"+e:t,_.children[0]?_.insertBefore(p,_.children[0]):_.appendChild(p),p._offset=p["offset"+r.op.d2],Iu(p,0,r,S),p},Iu=function(t,e,n,r){var s={display:"block"},o=n[r?"os2":"p2"],a=n[r?"p2":"os2"];t._isFlipped=r,s[n.a+"Percent"]=r?-100:0,s[n.a]=r?"1px":0,s["border"+o+fa]=1,s["border"+a+fa]=0,s[n.p]=e+"px",jt.set(t,s)},ye=[],Pp={},Ul,w_=function(){return Yn()-rr>34&&(Ul||(Ul=requestAnimationFrame(rs)))},aa=function(){(!ci||!ci.isPressed||ci.startX>ze.clientWidth)&&(_e.cache++,ci?Ul||(Ul=requestAnimationFrame(rs)):rs(),rr||Ao("scrollStart"),rr=Yn())},bp=function(){O_=Me.innerWidth,F_=Me.innerHeight},Rl=function(t){_e.cache++,(t===!0||!qn&&!N_&&!He.fullscreenElement&&!He.webkitFullscreenElement&&(!Ap||O_!==Me.innerWidth||Math.abs(Me.innerHeight-F_)>Me.innerHeight*.25))&&Fu.restart(!0)},Eo={},tb=[],W_=function i(){return In(de,"scrollEnd",i)||Mo(!0)},Ao=function(t){return Eo[t]&&Eo[t].map(function(e){return e()})||tb},Oi=[],X_=function(t){for(var e=0;e<Oi.length;e+=5)(!t||Oi[e+4]&&Oi[e+4].query===t)&&(Oi[e].style.cssText=Oi[e+1],Oi[e].getBBox&&Oi[e].setAttribute("transform",Oi[e+2]||""),Oi[e+3].uncache=1)},q_=function(){_e.cache++,_e.forEach(function(t){return $n(t)&&(t.rec=t())})},zp=function(t,e){var n;for(ui=0;ui<ye.length;ui++)n=ye[ui],n&&(!e||n._ctx===e)&&(t?n.kill(1):n.revert(!0,!0));Os=!0,e&&X_(e),e||Ao("revert")},Y_=function(t,e){_e.cache++,(e||!hi)&&_e.forEach(function(n){return $n(n)&&n.cacheID++&&(n.rec=0)}),Ui(t)&&(Np=t,Me.history.scrollRestoration!==t&&(Me.history.scrollRestoration=t))},hi,wo=0,T_,eb=function(){if(T_!==wo){var t=T_=wo;requestAnimationFrame(function(){return t===wo&&Mo(!0)})}},$_=function(){ze.appendChild(ua),Fp=!ci&&ua.offsetHeight||Me.innerHeight,ze.removeChild(ua)},E_=function(t){return Ol(".gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end").forEach(function(e){return e.style.display=t?"none":"block"})},Mo=function(t,e){if(Bi=He.documentElement,ze=He.body,Dp=[Me,He,Bi,ze],rr&&!t&&!Os){Ln(de,"scrollEnd",W_);return}$_(),hi=de.isRefreshing=!0,Os||q_();var n=Ao("refreshInit");D_&&de.sort(),e||zp(),_e.forEach(function(r){$n(r)&&(r.smooth&&(r.target.style.scrollBehavior="auto"),r(0))}),ye.slice(0).forEach(function(r){return r.refresh()}),Os=!1,ye.forEach(function(r){if(r._subPinOffset&&r.pin){var s=r.vars.horizontal?"offsetWidth":"offsetHeight",o=r.pin[s];r.revert(!0,1),r.adjustPinSpacing(r.pin[s]-o),r.refresh()}}),Rp=1,E_(!0),ye.forEach(function(r){var s=Ir(r.scroller,r._dir),o=r.vars.end==="max"||r._endClamp&&r.end>s,a=r._startClamp&&r.start>=s;(o||a)&&r.setPositions(a?s-1:r.start,o?Math.max(a?s:r.start+1,s):r.end,!0)}),E_(!1),Rp=0,n.forEach(function(r){return r&&r.render&&r.render(-1)}),_e.forEach(function(r){$n(r)&&(r.smooth&&requestAnimationFrame(function(){return r.target.style.scrollBehavior="smooth"}),r.rec&&r(r.rec))}),Y_(Np,1),Fu.pause(),wo++,hi=2,rs(2),ye.forEach(function(r){return $n(r.vars.onRefresh)&&r.vars.onRefresh(r)}),hi=de.isRefreshing=!1,Ao("refresh")},Ip=0,Lu=1,Fl,rs=function(t){if(t===2||!hi&&!Os){de.isUpdating=!0,Fl&&Fl.update(0);var e=ye.length,n=Yn(),r=n-Sp>=50,s=e&&ye[0].scroll();if(Lu=Ip>s?-1:1,hi||(Ip=s),r&&(rr&&!Bu&&n-rr>200&&(rr=0,Ao("scrollEnd")),Tl=Sp,Sp=n),Lu<0){for(ui=e;ui-- >0;)ye[ui]&&ye[ui].update(0,r);Lu=1}else for(ui=0;ui<e;ui++)ye[ui]&&ye[ui].update(0,r);de.isUpdating=!1}Ul=0},Lp=[G_,V_,Up,Op,nr+Nl,nr+Il,nr+Dl,nr+Ll,"display","flexShrink","float","zIndex","gridColumnStart","gridColumnEnd","gridRowStart","gridRowEnd","gridArea","justifySelf","alignSelf","placeSelf","order"],Du=Lp.concat([So,bo,"boxSizing","max"+fa,"max"+Bp,"position",nr,Sn,Sn+Dl,Sn+Il,Sn+Nl,Sn+Ll]),nb=function(t,e,n){ha(n);var r=t._gsap;if(r.spacerIsNative)ha(r.spacerState);else if(t._gsap.swappedIn){var s=e.parentNode;s&&(s.insertBefore(t,e),s.removeChild(e))}t._gsap.swappedIn=!1},wp=function(t,e,n,r){if(!t._gsap.swappedIn){for(var s=Lp.length,o=e.style,a=t.style,l;s--;)l=Lp[s],o[l]=n[l];o.position=n.position==="absolute"?"absolute":"relative",n.display==="inline"&&(o.display="inline-block"),a[Up]=a[Op]="auto",o.flexBasis=n.flexBasis||"auto",o.overflow="visible",o.boxSizing="border-box",o[So]=Ou(t,Xn)+En,o[bo]=Ou(t,Mn)+En,o[Sn]=a[nr]=a[V_]=a[G_]="0",ha(r),a[So]=a["max"+fa]=n[So],a[bo]=a["max"+Bp]=n[bo],a[Sn]=n[Sn],t.parentNode!==e&&(t.parentNode.insertBefore(e,t),e.appendChild(t)),t._gsap.swappedIn=!0}},ib=/([A-Z])/g,ha=function(t){if(t){var e=t.t.style,n=t.length,r=0,s,o;for((t.t._gsap||jt.core.getCache(t.t)).uncache=1;r<n;r+=2)o=t[r+1],s=t[r],o?e[s]=o:e[s]&&e.removeProperty(s.replace(ib,"-$1").toLowerCase())}},Au=function(t){for(var e=Du.length,n=t.style,r=[],s=0;s<e;s++)r.push(Du[s],n[Du[s]]);return r.t=t,r},rb=function(t,e,n){for(var r=[],s=t.length,o=n?8:0,a;o<s;o+=2)a=t[o],r.push(a,a in e?e[a]:t[o+1]);return r.t=t.t,r},Nu={left:0,top:0},A_=function(t,e,n,r,s,o,a,l,c,u,d,h,f,p){$n(t)&&(t=t(l)),Ui(t)&&t.substr(0,3)==="max"&&(t=h+(t.charAt(4)==="="?Pu("0"+t.substr(3),n):0));var x=f?f.time():0,g,_,S;if(f&&f.seek(0),isNaN(t)||(t=+t),Cl(t))f&&(t=jt.utils.mapRange(f.scrollTrigger.start,f.scrollTrigger.end,0,h,t)),a&&Iu(a,n,r,!0);else{$n(e)&&(e=e(l));var w=(t||"0").split(" "),v,y,b,m;S=li(e,l)||ze,v=is(S)||{},(!v||!v.left&&!v.top)&&ir(S).display==="none"&&(m=S.style.display,S.style.display="block",v=is(S),m?S.style.display=m:S.style.removeProperty("display")),y=Pu(w[0],v[r.d]),b=Pu(w[1]||"0",n),t=v[r.p]-c[r.p]-u+y+s-b,a&&Iu(a,b,r,n-b<20||a._isStart&&b>20),n-=n-b}if(p&&(l[p]=t||-.001,t<0&&(t=0)),o){var M=t+n,A=o._isStart;g="scroll"+r.d2,Iu(o,M,r,A&&M>20||!A&&(d?Math.max(ze[g],Bi[g]):o.parentNode[g])<=M+1),d&&(c=is(a),d&&(o.style[r.op.p]=c[r.op.p]-r.op.m-o._offset+En))}return f&&S&&(g=is(S),f.seek(h),_=is(S),f._caScrollDist=g[r.p]-_[r.p],t=t/f._caScrollDist*h),f&&f.seek(x),f?t:Math.round(t)},sb=/(webkit|moz|length|cssText|inset)/i,C_=function(t,e,n,r){if(t.parentNode!==e){var s=t.style,o,a;if(e===ze){t._stOrig=s.cssText,a=ir(t);for(o in a)!+o&&!sb.test(o)&&a[o]&&typeof s[o]=="string"&&o!=="0"&&(s[o]=a[o]);s.top=n,s.left=r}else s.cssText=t._stOrig;jt.core.getCache(t).uncache=1,e.appendChild(t)}},Z_=function(t,e,n){var r=e,s=r;return function(o){var a=Math.round(t());return a!==r&&a!==s&&Math.abs(a-r)>3&&Math.abs(a-s)>3&&(o=a,n&&n()),s=r,r=Math.round(o),r}},Cu=function(t,e,n){var r={};r[e.p]="+="+n,jt.set(t,r)},R_=function(t,e){var n=es(t,e),r="_scroll"+e.p2,s=function o(a,l,c,u,d){var h=o.tween,f=l.onComplete,p={};c=c||n();var x=Z_(n,c,function(){h.kill(),o.tween=0});return d=u&&d||0,u=u||a-c,h&&h.kill(),l[r]=a,l.inherit=!1,l.modifiers=p,p[r]=function(){return x(c+u*h.ratio+d*h.ratio*h.ratio)},l.onUpdate=function(){_e.cache++,o.tween&&rs()},l.onComplete=function(){o.tween=0,f&&f.call(h)},h=o.tween=jt.to(t,l),h};return t[r]=n,n.wheelHandler=function(){return s.tween&&s.tween.kill()&&(s.tween=0)},Ln(t,"wheel",n.wheelHandler),de.isTouch&&Ln(t,"touchmove",n.wheelHandler),s},de=(function(){function i(e,n){la||i.register(jt)||console.warn("Please gsap.registerPlugin(ScrollTrigger)"),Cp(this),this.init(e,n)}var t=i.prototype;return t.init=function(n,r){if(this.progress=this.start=0,this.vars&&this.kill(!0,!0),!El){this.update=this.refresh=this.kill=Pr;return}n=S_(Ui(n)||Cl(n)||n.nodeType?{trigger:n}:n,Tu);var s=n,o=s.onUpdate,a=s.toggleClass,l=s.id,c=s.onToggle,u=s.onRefresh,d=s.scrub,h=s.trigger,f=s.pin,p=s.pinSpacing,x=s.invalidateOnRefresh,g=s.anticipatePin,_=s.onScrubComplete,S=s.onSnapComplete,w=s.once,v=s.snap,y=s.pinReparent,b=s.pinSpacer,m=s.containerAnimation,M=s.fastScrollEnd,A=s.preventOverlaps,T=n.horizontal||n.containerAnimation&&n.horizontal!==!1?Xn:Mn,L=!d&&d!==0,O=li(n.scroller||Me),Y=jt.core.getCache(O),F=To(O),H=("pinType"in n?n.pinType:ns(O,"pinType")||F&&"fixed")==="fixed",W=[n.onEnter,n.onLeave,n.onEnterBack,n.onLeaveBack],z=L&&n.toggleActions.split(" "),et="markers"in n?n.markers:Tu.markers,J=F?0:parseFloat(ir(O)["border"+T.p2+fa])||0,D=this,rt=n.onRefreshInit&&function(){return n.onRefreshInit(D)},it=ZS(O,F,T),ft=JS(O,F),G=0,xt=0,dt=0,Nt=es(O,T),Rt,Gt,$t,zt,E,R,$,lt,vt,B,ht,at,wt,gt,X,nt,U,Ot,tt,Mt,ct,Yt,Vt,Ht,N,C,ot,K,pt,Pt,Dt,j,St,Bt,V,k,q,st,ut;if(D._startClamp=D._endClamp=!1,D._dir=T,g*=45,D.scroller=O,D.scroll=m?m.time.bind(m):Nt,zt=Nt(),Os&&Nt.rec==null&&(Nt.rec=zt),D.vars=n,r=r||n.animation,"refreshPriority"in n&&(D_=1,n.refreshPriority===-9999&&(Fl=D)),Y.tweenScroll=Y.tweenScroll||{top:R_(O,Mn),left:R_(O,Xn)},D.tweenTo=Rt=Y.tweenScroll[T.p],D.scrubDuration=function(bt){St=Cl(bt)&&bt,St?j?j.duration(bt):j=jt.to(r,{ease:"expo",totalProgress:"+=0",inherit:!1,duration:St,paused:!0,onComplete:function(){return _&&_(D)}}):(j&&j.progress(1).kill(),j=0)},r&&(r.vars.lazy=!1,r._initted&&!D.isReverted||r.vars.immediateRender!==!1&&n.immediateRender!==!1&&r.duration()&&r.render(0,!0,!0),D.animation=r.pause(),r.scrollTrigger=D,D.scrubDuration(d),Pt=0,l||(l=r.vars.id)),v&&((!yo(v)||v.push)&&(v={snapTo:v}),"scrollBehavior"in ze.style&&jt.set(F?[ze,Bi]:O,{scrollBehavior:"auto"}),_e.forEach(function(bt){return $n(bt)&&bt.target===(F?He.scrollingElement||Bi:O)&&(bt.smooth=!1)}),$t=$n(v.snapTo)?v.snapTo:v.snapTo==="labels"?jS(r):v.snapTo==="labelsDirectional"?QS(r):v.directional!==!1?function(bt,Ft){return kp(v.snapTo)(bt,Yn()-xt<500?0:Ft.direction)}:jt.utils.snap(v.snapTo),Bt=v.duration||{min:.1,max:2},Bt=yo(Bt)?Pl(Bt.min,Bt.max):Pl(Bt,Bt),V=jt.delayedCall(v.delay||St/2||.1,function(){var bt=Nt(),Ft=Yn()-xt<500,_t=Rt.tween;if((Ft||Math.abs(D.getVelocity())<10)&&!_t&&!Bu&&G!==bt){var Xt=(bt-R)/gt,ae=r&&!L?r.totalProgress():Xt,ne=Ft?0:(ae-Dt)/(Yn()-Tl)*1e3||0,ge=jt.utils.clamp(-Xt,1-Xt,oa(ne/2)*ne/.185),ke=Xt+(v.inertia===!1?0:ge),Ce,Re,pe=v,nn=pe.onStart,De=pe.onInterrupt,mn=pe.onComplete;if(Ce=$t(ke,D),Cl(Ce)||(Ce=ke),Re=Math.max(0,Math.round(R+Ce*gt)),bt<=$&&bt>=R&&Re!==bt){if(_t&&!_t._initted&&_t.data<=oa(Re-bt))return;v.inertia===!1&&(ge=Ce-Xt),Rt(Re,{duration:Bt(oa(Math.max(oa(ke-ae),oa(Ce-ae))*.185/ne/.05||0)),ease:v.ease||"power3",data:oa(Re-bt),onInterrupt:function(){return V.restart(!0)&&De&&sa(D,De)},onComplete:function(){D.update(),G=Nt(),r&&!L&&(j?j.resetTo("totalProgress",Ce,r._tTime/r._tDur):r.progress(Ce)),Pt=Dt=r&&!L?r.totalProgress():D.progress,S&&S(D),mn&&sa(D,mn)}},bt,ge*gt,Re-bt-ge*gt),nn&&sa(D,nn,Rt.tween)}}else D.isActive&&G!==bt&&V.restart(!0)}).pause()),l&&(Pp[l]=D),h=D.trigger=li(h||f!==!0&&f),ut=h&&h._gsap&&h._gsap.stRevert,ut&&(ut=ut(D)),f=f===!0?h:li(f),Ui(a)&&(a={targets:h,className:a}),f&&(p===!1||p===nr||(p=!p&&f.parentNode&&f.parentNode.style&&ir(f.parentNode).display==="flex"?!1:Sn),D.pin=f,Gt=jt.core.getCache(f),Gt.spacer?X=Gt.pinState:(b&&(b=li(b),b&&!b.nodeType&&(b=b.current||b.nativeElement),Gt.spacerIsNative=!!b,b&&(Gt.spacerState=Au(b))),Gt.spacer=Ot=b||He.createElement("div"),Ot.classList.add("pin-spacer"),l&&Ot.classList.add("pin-spacer-"+l),Gt.pinState=X=Au(f)),n.force3D!==!1&&jt.set(f,{force3D:!0}),D.spacer=Ot=Gt.spacer,pt=ir(f),Ht=pt[p+T.os2],Mt=jt.getProperty(f),ct=jt.quickSetter(f,T.a,En),wp(f,Ot,pt),U=Au(f)),et){at=yo(et)?S_(et,b_):b_,B=Eu("scroller-start",l,O,T,at,0),ht=Eu("scroller-end",l,O,T,at,0,B),tt=B["offset"+T.op.d2];var Tt=li(ns(O,"content")||O);lt=this.markerStart=Eu("start",l,Tt,T,at,tt,0,m),vt=this.markerEnd=Eu("end",l,Tt,T,at,tt,0,m),m&&(st=jt.quickSetter([lt,vt],T.a,En)),!H&&!(dr.length&&ns(O,"fixedMarkers")===!0)&&(KS(F?ze:O),jt.set([B,ht],{force3D:!0}),C=jt.quickSetter(B,T.a,En),K=jt.quickSetter(ht,T.a,En))}if(m){var mt=m.vars.onUpdate,It=m.vars.onUpdateParams;m.eventCallback("onUpdate",function(){D.update(0,0,1),mt&&mt.apply(m,It||[])})}if(D.previous=function(){return ye[ye.indexOf(D)-1]},D.next=function(){return ye[ye.indexOf(D)+1]},D.revert=function(bt,Ft){if(!Ft)return D.kill(!0);var _t=bt!==!1||!D.enabled,Xt=qn;_t!==D.isReverted&&(_t&&(k=Math.max(Nt(),D.scroll.rec||0),dt=D.progress,q=r&&r.progress()),lt&&[lt,vt,B,ht].forEach(function(ae){return ae.style.display=_t?"none":"block"}),_t&&(qn=D,D.update(_t)),f&&(!y||!D.isActive)&&(_t?nb(f,Ot,X):wp(f,Ot,ir(f),N)),_t||D.update(_t),qn=Xt,D.isReverted=_t)},D.refresh=function(bt,Ft,_t,Xt){if(!((qn||!D.enabled)&&!Ft)){if(f&&bt&&rr){Ln(i,"scrollEnd",W_);return}!hi&&rt&&rt(D),qn=D,Rt.tween&&!_t&&(Rt.tween.kill(),Rt.tween=0),j&&j.pause(),x&&r&&(r.revert({kill:!1}).invalidate(),r.getChildren?r.getChildren(!0,!0,!1).forEach(function(I){return I.vars.immediateRender&&I.render(0,!0,!0)}):r.vars.immediateRender&&r.render(0,!0,!0)),D.isReverted||D.revert(!0,!0),D._subPinOffset=!1;var ae=it(),ne=ft(),ge=m?m.duration():Ir(O,T),ke=gt<=.01||!gt,Ce=0,Re=Xt||0,pe=yo(_t)?_t.end:n.end,nn=n.endTrigger||h,De=yo(_t)?_t.start:n.start||(n.start===0||!h?0:f?"0 0":"0 100%"),mn=D.pinnedContainer=n.pinnedContainer&&li(n.pinnedContainer,D),On=h&&Math.max(0,ye.indexOf(D))||0,Je=On,Ye,Ke,wn,qr,rn,$e,xi,ao,Xo,Pi,P,Q,Et;for(et&&yo(_t)&&(Q=jt.getProperty(B,T.p),Et=jt.getProperty(ht,T.p));Je-- >0;)$e=ye[Je],$e.end||$e.refresh(0,1)||(qn=D),xi=$e.pin,xi&&(xi===h||xi===f||xi===mn)&&!$e.isReverted&&(Pi||(Pi=[]),Pi.unshift($e),$e.revert(!0,!0)),$e!==ye[Je]&&(On--,Je--);for($n(De)&&(De=De(D)),De=x_(De,"start",D),R=A_(De,h,ae,T,Nt(),lt,B,D,ne,J,H,ge,m,D._startClamp&&"_startClamp")||(f?-.001:0),$n(pe)&&(pe=pe(D)),Ui(pe)&&!pe.indexOf("+=")&&(~pe.indexOf(" ")?pe=(Ui(De)?De.split(" ")[0]:"")+pe:(Ce=Pu(pe.substr(2),ae),pe=Ui(De)?De:(m?jt.utils.mapRange(0,m.duration(),m.scrollTrigger.start,m.scrollTrigger.end,R):R)+Ce,nn=h)),pe=x_(pe,"end",D),$=Math.max(R,A_(pe||(nn?"100% 0":ge),nn,ae,T,Nt()+Ce,vt,ht,D,ne,J,H,ge,m,D._endClamp&&"_endClamp"))||-.001,Ce=0,Je=On;Je--;)$e=ye[Je]||{},xi=$e.pin,xi&&$e.start-$e._pinPush<=R&&!m&&$e.end>0&&(Ye=$e.end-(D._startClamp?Math.max(0,$e.start):$e.start),(xi===h&&$e.start-$e._pinPush<R||xi===mn)&&isNaN(De)&&(Ce+=Ye*(1-$e.progress)),xi===f&&(Re+=Ye));if(R+=Ce,$+=Ce,D._startClamp&&(D._startClamp+=Ce),D._endClamp&&!hi&&(D._endClamp=$||-.001,$=Math.min($,Ir(O,T))),gt=$-R||(R-=.01)&&.001,ke&&(dt=jt.utils.clamp(0,1,jt.utils.normalize(R,$,k))),D._pinPush=Re,lt&&Ce&&(Ye={},Ye[T.a]="+="+Ce,mn&&(Ye[T.p]="-="+Nt()),jt.set([lt,vt],Ye)),f&&!(Rp&&D.end>=Ir(O,T)))Ye=ir(f),qr=T===Mn,wn=Nt(),Yt=parseFloat(Mt(T.a))+Re,!ge&&$>1&&(P=(F?He.scrollingElement||Bi:O).style,P={style:P,value:P["overflow"+T.a.toUpperCase()]},F&&ir(ze)["overflow"+T.a.toUpperCase()]!=="scroll"&&(P.style["overflow"+T.a.toUpperCase()]="scroll")),wp(f,Ot,Ye),U=Au(f),Ke=is(f,!0),ao=H&&es(O,qr?Xn:Mn)(),p?(N=[p+T.os2,gt+Re+En],N.t=Ot,Je=p===Sn?Ou(f,T)+gt+Re:0,Je&&(N.push(T.d,Je+En),Ot.style.flexBasis!=="auto"&&(Ot.style.flexBasis=Je+En)),ha(N),mn&&ye.forEach(function(I){I.pin===mn&&I.vars.pinSpacing!==!1&&(I._subPinOffset=!0)}),H&&Nt(k)):(Je=Ou(f,T),Je&&Ot.style.flexBasis!=="auto"&&(Ot.style.flexBasis=Je+En)),H&&(rn={top:Ke.top+(qr?wn-R:ao)+En,left:Ke.left+(qr?ao:wn-R)+En,boxSizing:"border-box",position:"fixed"},rn[So]=rn["max"+fa]=Math.ceil(Ke.width)+En,rn[bo]=rn["max"+Bp]=Math.ceil(Ke.height)+En,rn[nr]=rn[nr+Dl]=rn[nr+Il]=rn[nr+Nl]=rn[nr+Ll]="0",rn[Sn]=Ye[Sn],rn[Sn+Dl]=Ye[Sn+Dl],rn[Sn+Il]=Ye[Sn+Il],rn[Sn+Nl]=Ye[Sn+Nl],rn[Sn+Ll]=Ye[Sn+Ll],nt=rb(X,rn,y),hi&&Nt(0)),r?(Xo=r._initted,yp(1),r.render(r.duration(),!0,!0),Vt=Mt(T.a)-Yt+gt+Re,ot=Math.abs(gt-Vt)>1,H&&ot&&nt.splice(nt.length-2,2),r.render(0,!0,!0),Xo||r.invalidate(!0),r.parent||r.totalTime(r.totalTime()),yp(0)):Vt=gt,P&&(P.value?P.style["overflow"+T.a.toUpperCase()]=P.value:P.style.removeProperty("overflow-"+T.a));else if(h&&Nt()&&!m)for(Ke=h.parentNode;Ke&&Ke!==ze;)Ke._pinOffset&&(R-=Ke._pinOffset,$-=Ke._pinOffset),Ke=Ke.parentNode;Pi&&Pi.forEach(function(I){return I.revert(!1,!0)}),D.start=R,D.end=$,zt=E=hi?k:Nt(),!m&&!hi&&!Os&&(zt<k&&Nt(k),D.scroll.rec=0),D.revert(!1,!0),xt=Yn(),V&&(G=-1,V.restart(!0)),qn=0,r&&L&&(r._initted||q)&&r.progress()!==q&&r.progress(q||0,!0).render(r.time(),!0,!0),(ke||dt!==D.progress||m||x||r&&!r._initted)&&(r&&!L&&(r._initted||dt||r.vars.immediateRender!==!1)&&r.totalProgress(m&&R<-.001&&!dt?jt.utils.normalize(R,$,0):dt,!0),D.progress=ke||(zt-R)/gt===dt?0:dt),f&&p&&(Ot._pinOffset=Math.round(D.progress*Vt)),j&&j.invalidate(),isNaN(Q)||(Q-=jt.getProperty(B,T.p),Et-=jt.getProperty(ht,T.p),Cu(B,T,Q),Cu(lt,T,Q-(Xt||0)),Cu(ht,T,Et),Cu(vt,T,Et-(Xt||0))),ke&&!hi&&D.update(),u&&!hi&&!wt&&(wt=!0,u(D),wt=!1)}},D.getVelocity=function(){return(Nt()-E)/(Yn()-Tl)*1e3||0},D.endAnimation=function(){wl(D.callbackAnimation),r&&(j?j.progress(1):r.paused()?L||wl(r,D.direction<0,1):wl(r,r.reversed()))},D.labelToScroll=function(bt){return r&&r.labels&&(R||D.refresh()||R)+r.labels[bt]/r.duration()*gt||0},D.getTrailing=function(bt){var Ft=ye.indexOf(D),_t=D.direction>0?ye.slice(0,Ft).reverse():ye.slice(Ft+1);return(Ui(bt)?_t.filter(function(Xt){return Xt.vars.preventOverlaps===bt}):_t).filter(function(Xt){return D.direction>0?Xt.end<=R:Xt.start>=$})},D.update=function(bt,Ft,_t){if(!(m&&!_t&&!bt)){var Xt=hi===!0?k:D.scroll(),ae=bt?0:(Xt-R)/gt,ne=ae<0?0:ae>1?1:ae||0,ge=D.progress,ke,Ce,Re,pe,nn,De,mn,On;if(Ft&&(E=zt,zt=m?Nt():Xt,v&&(Dt=Pt,Pt=r&&!L?r.totalProgress():ne)),g&&f&&!qn&&!Mu&&rr&&(!ne&&R<Xt+(Xt-E)/(Yn()-Tl)*g?ne=1e-4:ne===1&&$>Xt+(Xt-E)/(Yn()-Tl)*g&&(ne=.9999)),ne!==ge&&D.enabled){if(ke=D.isActive=!!ne&&ne<1,Ce=!!ge&&ge<1,De=ke!==Ce,nn=De||!!ne!=!!ge,D.direction=ne>ge?1:-1,D.progress=ne,nn&&!qn&&(Re=ne&&!ge?0:ne===1?1:ge===1?2:3,L&&(pe=!De&&z[Re+1]!=="none"&&z[Re+1]||z[Re],On=r&&(pe==="complete"||pe==="reset"||pe in r))),A&&(De||On)&&(On||d||!r)&&($n(A)?A(D):D.getTrailing(A).forEach(function(wn){return wn.endAnimation()})),L||(j&&!qn&&!Mu?(j._dp._time-j._start!==j._time&&j.render(j._dp._time-j._start),j.resetTo?j.resetTo("totalProgress",ne,r._tTime/r._tDur):(j.vars.totalProgress=ne,j.invalidate().restart())):r&&r.totalProgress(ne,!!(qn&&(xt||bt)))),f){if(bt&&p&&(Ot.style[p+T.os2]=Ht),!H)ct(Al(Yt+Vt*ne));else if(nn){if(mn=!bt&&ne>ge&&$+1>Xt&&Xt+1>=Ir(O,T),y)if(!bt&&(ke||mn)){var Je=is(f,!0),Ye=Xt-R;C_(f,ze,Je.top+(T===Mn?Ye:0)+En,Je.left+(T===Mn?0:Ye)+En)}else C_(f,Ot);ha(ke||mn?nt:U),ot&&ne<1&&ke||ct(Yt+(ne===1&&!mn?Vt:0))}}v&&!Rt.tween&&!qn&&!Mu&&V.restart(!0),a&&(De||w&&ne&&(ne<1||!Mp))&&Ol(a.targets).forEach(function(wn){return wn.classList[ke||w?"add":"remove"](a.className)}),o&&!L&&!bt&&o(D),nn&&!qn?(L&&(On&&(pe==="complete"?r.pause().totalProgress(1):pe==="reset"?r.restart(!0).pause():pe==="restart"?r.restart(!0):r[pe]()),o&&o(D)),(De||!Mp)&&(c&&De&&sa(D,c),W[Re]&&sa(D,W[Re]),w&&(ne===1?D.kill(!1,1):W[Re]=0),De||(Re=ne===1?1:3,W[Re]&&sa(D,W[Re]))),M&&!ke&&Math.abs(D.getVelocity())>(Cl(M)?M:2500)&&(wl(D.callbackAnimation),j?j.progress(1):wl(r,pe==="reverse"?1:!ne,1))):L&&o&&!qn&&o(D)}if(K){var Ke=m?Xt/m.duration()*(m._caScrollDist||0):Xt;C(Ke+(B._isFlipped?1:0)),K(Ke)}st&&st(-Xt/m.duration()*(m._caScrollDist||0))}},D.enable=function(bt,Ft){D.enabled||(D.enabled=!0,Ln(O,"resize",Rl),F||Ln(O,"scroll",aa),rt&&Ln(i,"refreshInit",rt),bt!==!1&&(D.progress=dt=0,zt=E=G=Nt()),Ft!==!1&&D.refresh())},D.getTween=function(bt){return bt&&Rt?Rt.tween:j},D.setPositions=function(bt,Ft,_t,Xt){if(m){var ae=m.scrollTrigger,ne=m.duration(),ge=ae.end-ae.start;bt=ae.start+ge*bt/ne,Ft=ae.start+ge*Ft/ne}D.refresh(!1,!1,{start:v_(bt,_t&&!!D._startClamp),end:v_(Ft,_t&&!!D._endClamp)},Xt),D.update()},D.adjustPinSpacing=function(bt){if(N&&bt){var Ft=N.indexOf(T.d)+1;N[Ft]=parseFloat(N[Ft])+bt+En,N[1]=parseFloat(N[1])+bt+En,ha(N)}},D.disable=function(bt,Ft){if(bt!==!1&&D.revert(!0,!0),D.enabled&&(D.enabled=D.isActive=!1,Ft||j&&j.pause(),k=0,Gt&&(Gt.uncache=1),rt&&In(i,"refreshInit",rt),V&&(V.pause(),Rt.tween&&Rt.tween.kill()&&(Rt.tween=0)),!F)){for(var _t=ye.length;_t--;)if(ye[_t].scroller===O&&ye[_t]!==D)return;In(O,"resize",Rl),F||In(O,"scroll",aa)}},D.kill=function(bt,Ft){D.disable(bt,Ft),j&&!Ft&&j.kill(),l&&delete Pp[l];var _t=ye.indexOf(D);_t>=0&&ye.splice(_t,1),_t===ui&&Lu>0&&ui--,_t=0,ye.forEach(function(Xt){return Xt.scroller===D.scroller&&(_t=1)}),_t||hi||Os||(D.scroll.rec=0),r&&(r.scrollTrigger=null,bt&&r.revert({kill:!1}),Ft||r.kill()),lt&&[lt,vt,B,ht].forEach(function(Xt){return Xt.parentNode&&Xt.parentNode.removeChild(Xt)}),Fl===D&&(Fl=0),f&&(Gt&&(Gt.uncache=1),_t=0,ye.forEach(function(Xt){return Xt.pin===f&&_t++}),_t||(Gt.spacer=0)),n.onKill&&n.onKill(D)},ye.push(D),D.enable(!1,!1),ut&&ut(D),r&&r.add&&!gt){var Ct=D.update;D.update=function(){D.update=Ct,_e.cache++,R||$||D.refresh()},jt.delayedCall(.01,D.update),gt=.01,R=$=0}else D.refresh();f&&eb()},i.register=function(n){return la||(jt=n||B_(),U_()&&window.document&&i.enable(),la=El),la},i.defaults=function(n){if(n)for(var r in n)Tu[r]=n[r];return Tu},i.disable=function(n,r){El=0,ye.forEach(function(o){return o[r?"kill":"disable"](n)}),In(Me,"wheel",aa),In(He,"scroll",aa),clearInterval(yu),In(He,"touchcancel",Pr),In(ze,"touchstart",Pr),bu(In,He,"pointerdown,touchstart,mousedown",y_),bu(In,He,"pointerup,touchend,mouseup",M_),Fu.kill(),Su(In);for(var s=0;s<_e.length;s+=3)wu(In,_e[s],_e[s+1]),wu(In,_e[s],_e[s+2])},i.enable=function(){if(Me=window,He=document,Bi=He.documentElement,ze=He.body,jt){if(Ol=jt.utils.toArray,Pl=jt.utils.clamp,Cp=jt.core.context||Pr,yp=jt.core.suppressOverwrites||Pr,Np=Me.history.scrollRestoration||"auto",Ip=Me.pageYOffset||0,jt.core.globals("ScrollTrigger",i),ze){El=1,ua=document.createElement("div"),ua.style.height="100vh",ua.style.position="absolute",$_(),$S(),pn.register(jt),i.isTouch=pn.isTouch,Fs=pn.isTouch&&/(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent),Ap=pn.isTouch===1,Ln(Me,"wheel",aa),Dp=[Me,He,Bi,ze],jt.matchMedia?(i.matchMedia=function(u){var d=jt.matchMedia(),h;for(h in u)d.add(h,u[h]);return d},jt.addEventListener("matchMediaInit",function(){q_(),zp()}),jt.addEventListener("matchMediaRevert",function(){return X_()}),jt.addEventListener("matchMedia",function(){Mo(0,1),Ao("matchMedia")}),jt.matchMedia().add("(orientation: portrait)",function(){return bp(),bp})):console.warn("Requires GSAP 3.11.0 or later"),bp(),Ln(He,"scroll",aa);var n=ze.hasAttribute("style"),r=ze.style,s=r.borderTopStyle,o=jt.core.Animation.prototype,a,l;for(o.revert||Object.defineProperty(o,"revert",{value:function(){return this.time(-.01,!0)}}),r.borderTopStyle="solid",a=is(ze),Mn.m=Math.round(a.top+Mn.sc())||0,Xn.m=Math.round(a.left+Xn.sc())||0,s?r.borderTopStyle=s:r.removeProperty("border-top-style"),n||(ze.setAttribute("style",""),ze.removeAttribute("style")),yu=setInterval(w_,250),jt.delayedCall(.5,function(){return Mu=0}),Ln(He,"touchcancel",Pr),Ln(ze,"touchstart",Pr),bu(Ln,He,"pointerdown,touchstart,mousedown",y_),bu(Ln,He,"pointerup,touchend,mouseup",M_),Ep=jt.utils.checkPrefix("transform"),Du.push(Ep),la=Yn(),Fu=jt.delayedCall(.2,Mo).pause(),ca=[He,"visibilitychange",function(){var u=Me.innerWidth,d=Me.innerHeight;He.hidden?(g_=u,__=d):(g_!==u||__!==d)&&Rl()},He,"DOMContentLoaded",Mo,Me,"load",Mo,Me,"resize",Rl],Su(Ln),ye.forEach(function(u){return u.enable(0,1)}),l=0;l<_e.length;l+=3)wu(In,_e[l],_e[l+1]),wu(In,_e[l],_e[l+2])}else if(He){var c=function u(){i.enable(),He.removeEventListener("DOMContentLoaded",u)};He.addEventListener("DOMContentLoaded",c)}}},i.config=function(n){"limitCallbacks"in n&&(Mp=!!n.limitCallbacks);var r=n.syncInterval;r&&clearInterval(yu)||(yu=r)&&setInterval(w_,r),"ignoreMobileResize"in n&&(Ap=i.isTouch===1&&n.ignoreMobileResize),"autoRefreshEvents"in n&&(Su(In)||Su(Ln,n.autoRefreshEvents||"none"),N_=(n.autoRefreshEvents+"").indexOf("resize")===-1)},i.scrollerProxy=function(n,r){var s=li(n),o=_e.indexOf(s),a=To(s);~o&&_e.splice(o,a?6:2),r&&(a?dr.unshift(Me,r,ze,r,Bi,r):dr.unshift(s,r))},i.clearMatchMedia=function(n){ye.forEach(function(r){return r._ctx&&r._ctx.query===n&&r._ctx.kill(!0,!0)})},i.isInViewport=function(n,r,s){var o=(Ui(n)?li(n):n).getBoundingClientRect(),a=o[s?So:bo]*r||0;return s?o.right-a>0&&o.left+a<Me.innerWidth:o.bottom-a>0&&o.top+a<Me.innerHeight},i.positionInViewport=function(n,r,s){Ui(n)&&(n=li(n));var o=n.getBoundingClientRect(),a=o[s?So:bo],l=r==null?a/2:r in Uu?Uu[r]*a:~r.indexOf("%")?parseFloat(r)*a/100:parseFloat(r)||0;return s?(o.left+l)/Me.innerWidth:(o.top+l)/Me.innerHeight},i.killAll=function(n){if(ye.slice(0).forEach(function(s){return s.vars.id!=="ScrollSmoother"&&s.kill()}),n!==!0){var r=Eo.killAll||[];Eo={},r.forEach(function(s){return s()})}},i})();de.version="3.15.1";de.saveStyles=function(i){return i?Ol(i).forEach(function(t){if(t&&t.style){var e=Oi.indexOf(t);e>=0&&Oi.splice(e,5),Oi.push(t,t.style.cssText,t.getBBox&&t.getAttribute("transform"),jt.core.getCache(t),Cp())}}):Oi};de.revert=function(i,t){return zp(!i,t)};de.create=function(i,t){return new de(i,t)};de.refresh=function(i){return i?Rl(!0):(la||de.register())&&Mo(!0)};de.update=function(i){return++_e.cache&&rs(i===!0?2:0)};de.clearScrollMemory=Y_;de.maxScroll=function(i,t){return Ir(i,t?Xn:Mn)};de.getScrollFunc=function(i,t){return es(li(i),t?Xn:Mn)};de.getById=function(i){return Pp[i]};de.getAll=function(){return ye.filter(function(i){return i.vars.id!=="ScrollSmoother"})};de.isScrolling=function(){return!!rr};de.snapDirectional=kp;de.addEventListener=function(i,t){var e=Eo[i]||(Eo[i]=[]);~e.indexOf(t)||e.push(t)};de.removeEventListener=function(i,t){var e=Eo[i],n=e&&e.indexOf(t);n>=0&&e.splice(n,1)};de.batch=function(i,t){var e=[],n={},r=t.interval||.016,s=t.batchMax||1e9,o=function(c,u){var d=[],h=[],f=jt.delayedCall(r,function(){u(d,h),d=[],h=[]}).pause();return function(p){d.length||f.restart(!0),d.push(p.trigger),h.push(p),s<=d.length&&f.progress(1)}},a;for(a in t)n[a]=a.substr(0,2)==="on"&&$n(t[a])&&a!=="onRefreshInit"?o(a,t[a]):t[a];return $n(s)&&(s=s(),Ln(de,"refresh",function(){return s=t.batchMax()})),Ol(i).forEach(function(l){var c={};for(a in n)c[a]=n[a];c.trigger=l,e.push(de.create(c))}),e};var P_=function(t,e,n,r){return e>r?t(r):e<0&&t(0),n>r?(r-e)/(n-e):n<0?e/(e-n):1},Tp=function i(t,e){e===!0?t.style.removeProperty("touch-action"):t.style.touchAction=e===!0?"auto":e?"pan-"+e+(pn.isTouch?" pinch-zoom":""):"none",t===Bi&&i(ze,e)},Ru={auto:1,scroll:1},ob=function(t){var e=t.event,n=t.target,r=t.axis,s=(e.changedTouches?e.changedTouches[0]:e).target,o=s._gsap||jt.core.getCache(s),a=Yn(),l;if(!o._isScrollT||a-o._isScrollT>2e3){for(;s&&s!==ze&&(s.scrollHeight<=s.clientHeight&&s.scrollWidth<=s.clientWidth||!(Ru[(l=ir(s)).overflowY]||Ru[l.overflowX]));)s=s.parentNode;o._isScroll=s&&s!==n&&!To(s)&&(Ru[(l=ir(s)).overflowY]||Ru[l.overflowX]),o._isScrollT=a}(o._isScroll||r==="x")&&(e.stopPropagation(),e._gsapAllow=!0)},J_=function(t,e,n,r){return pn.create({target:t,capture:!0,debounce:!1,lockAxis:!0,type:e,onWheel:r=r&&ob,onPress:r,onDrag:r,onScroll:r,onEnable:function(){return n&&Ln(He,pn.eventTypes[0],L_,!1,!0)},onDisable:function(){return In(He,pn.eventTypes[0],L_,!0)}})},ab=/(input|label|select|textarea)/i,I_,L_=function(t){var e=ab.test(t.target.tagName);(e||I_)&&(t._gsapAllow=!0,I_=e)},lb=function(t){yo(t)||(t={}),t.preventDefault=t.isNormalizer=t.allowClicks=!0,t.type||(t.type="wheel,touch"),t.debounce=!!t.debounce,t.id=t.id||"normalizer";var e=t,n=e.normalizeScrollX,r=e.momentum,s=e.allowNestedScroll,o=e.onRelease,a,l,c=li(t.target)||Bi,u=jt.core.globals().ScrollSmoother,d=u&&u.get(),h=Fs&&(t.content&&li(t.content)||d&&t.content!==!1&&!d.smooth()&&d.content()),f=es(c,Mn),p=es(c,Xn),x=1,g=(pn.isTouch&&Me.visualViewport?Me.visualViewport.scale*Me.visualViewport.width:Me.outerWidth)/Me.innerWidth,_=0,S=$n(r)?function(){return r(a)}:function(){return r||2.8},w,v,y=J_(c,t.type,!0,s),b=function(){return v=!1},m=Pr,M=Pr,A=function(){l=Ir(c,Mn),M=Pl(Fs?1:0,l),n&&(m=Pl(0,Ir(c,Xn))),w=wo},T=function(){h._gsap.y=Al(parseFloat(h._gsap.y)+f.offset)+"px",h.style.transform="matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, "+parseFloat(h._gsap.y)+", 0, 1)",f.offset=f.cacheID=0},L=function(){if(v){requestAnimationFrame(b);var et=Al(a.deltaY/2),J=M(f.v-et);if(h&&J!==f.v+f.offset){f.offset=J-f.v;var D=Al((parseFloat(h&&h._gsap.y)||0)-f.offset);h.style.transform="matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, "+D+", 0, 1)",h._gsap.y=D+"px",f.cacheID=_e.cache,rs()}return!0}f.offset&&T(),v=!0},O,Y,F,H,W=function(){A(),O.isActive()&&O.vars.scrollY>l&&(f()>l?O.progress(1)&&f(l):O.resetTo("scrollY",l))};return h&&jt.set(h,{y:"+=0"}),t.ignoreCheck=function(z){return Fs&&z.type==="touchmove"&&L(z)||x>1.05&&z.type!=="touchstart"||a.isGesturing||z.touches&&z.touches.length>1},t.onPress=function(){v=!1;var z=x;x=Al((Me.visualViewport&&Me.visualViewport.scale||1)/g),O.pause(),z!==x&&Tp(c,x>1.01?!0:n?!1:"x"),Y=p(),F=f(),A(),w=wo},t.onRelease=t.onGestureStart=function(z,et){if(f.offset&&T(),!et)H.restart(!0);else{_e.cache++;var J=S(),D,rt;n&&(D=p(),rt=D+J*.05*-z.velocityX/.227,J*=P_(p,D,rt,Ir(c,Xn)),O.vars.scrollX=m(rt)),D=f(),rt=D+J*.05*-z.velocityY/.227,J*=P_(f,D,rt,Ir(c,Mn)),O.vars.scrollY=M(rt),O.invalidate().duration(J).play(.01),(Fs&&O.vars.scrollY>=l||D>=l-1)&&jt.to({},{onUpdate:W,duration:J})}o&&o(z)},t.onWheel=function(){O._ts&&O.pause(),Yn()-_>1e3&&(w=0,_=Yn())},t.onChange=function(z,et,J,D,rt){if(wo!==w&&A(),et&&n&&p(m(D[2]===et?Y+(z.startX-z.x):p()+et-D[1])),J){f.offset&&T();var it=rt[2]===J,ft=it?F+z.startY-z.y:f()+J-rt[1],G=M(ft);it&&ft!==G&&(F+=G-ft),f(G)}(J||et)&&rs()},t.onEnable=function(){Tp(c,n?!1:"x"),de.addEventListener("refresh",W),Ln(Me,"resize",W),f.smooth&&(f.target.style.scrollBehavior="auto",f.smooth=p.smooth=!1),y.enable()},t.onDisable=function(){Tp(c,!0),In(Me,"resize",W),de.removeEventListener("refresh",W),y.kill()},t.lockAxis=t.lockAxis!==!1,a=new pn(t),a.iOS=Fs,Fs&&!f()&&f(1),Fs&&jt.ticker.add(Pr),H=a._dc,O=jt.to(a,{ease:"power4",paused:!0,inherit:!1,scrollX:n?"+=0.1":"+=0",scrollY:"+=0.1",modifiers:{scrollY:Z_(f,f(),function(){return O.pause()})},onUpdate:rs,onComplete:H.vars.onComplete}),a};de.sort=function(i){if($n(i))return ye.sort(i);var t=Me.pageYOffset||0;return de.getAll().forEach(function(e){return e._sortY=e.trigger?t+e.trigger.getBoundingClientRect().top:e.start+Me.innerHeight}),ye.sort(i||function(e,n){return(e.vars.refreshPriority||0)*-1e6+(e.vars.containerAnimation?1e6:e._sortY)-((n.vars.containerAnimation?1e6:n._sortY)+(n.vars.refreshPriority||0)*-1e6)})};de.observe=function(i){return new pn(i)};de.normalizeScroll=function(i){if(typeof i>"u")return ci;if(i===!0&&ci)return ci.enable();if(i===!1){ci&&ci.kill(),ci=i;return}var t=i instanceof pn?i:lb(i);return ci&&ci.target===t.target&&ci.kill(),To(t.target)&&(ci=t),t};de.core={_getVelocityProp:vu,_inputObserver:J_,_scrollers:_e,_proxies:dr,bridge:{ss:function(){rr||Ao("scrollStart"),rr=Yn()},ref:function(){return qn}}};B_()&&jt.registerPlugin(de);var Bl,kl,K_=typeof Symbol=="function"?Symbol():"_split",Vp,cb=()=>Vp||Gl.register(window.gsap),j_=typeof Intl<"u"&&"Segmenter"in Intl?new Intl.Segmenter:0,zl=i=>i?typeof i=="string"?zl(document.querySelectorAll(i)):"length"in i?Array.from(i).reduce((t,e)=>(typeof e=="string"?t.push(...zl(e)):t.push(e),t),[]):[i]:[],Q_=i=>zl(i).filter(t=>t&&t.nodeType===1),ku=[],Gp=function(){},ub={add:i=>i()},hb=/\s+/g,tx=new RegExp("\\p{RI}\\p{RI}|\\p{Emoji}(\\p{EMod}|\\u{FE0F}\\u{20E3}?|[\\u{E0020}-\\u{E007E}]+\\u{E007F})?(\\u{200D}\\p{Emoji}(\\p{EMod}|\\u{FE0F}\\u{20E3}?|[\\u{E0020}-\\u{E007E}]+\\u{E007F})?)*|.","gu"),zu={left:0,top:0,width:0,height:0},fb=(i,t)=>{for(;++t<i.length&&i[t]===zu;);return i[t]||zu},ex=({element:i,html:t,ariaL:e,ariaH:n})=>{i.innerHTML=t,e?i.setAttribute("aria-label",e):i.removeAttribute("aria-label"),n?i.setAttribute("aria-hidden",n):i.removeAttribute("aria-hidden")},nx=(i,t)=>{if(t){let e=new Set(i.join("").match(t)||ku),n=i.length,r,s,o,a;if(e.size)for(;--n>-1;){s=i[n];for(o of e)if(o.startsWith(s)&&o.length>s.length){for(r=0,a=s;o.startsWith(a+=i[n+ ++r])&&a.length<o.length;);if(r&&a.length===o.length){i[n]=o,i.splice(n+1,r);break}}}}return i},ix=i=>window.getComputedStyle(i).display==="inline"&&(i.style.display="inline-block"),da=(i,t,e)=>t.insertBefore(typeof i=="string"?document.createTextNode(i):i,e),Hp=(i,t,e)=>{let n=t[i+"sClass"]||"",{tag:r="div",aria:s="auto",propIndex:o=!1}=t,a=i==="line"?"block":"inline-block",l=n.indexOf("++")>-1,c=u=>{let d=document.createElement(r),h=e.length+1;return n&&(d.className=n+(l?" "+n+h:"")),o&&d.style.setProperty("--"+i,h+""),s!=="none"&&d.setAttribute("aria-hidden","true"),r!=="span"&&(d.style.position="relative",d.style.display=a),d.textContent=u,e.push(d),d};return l&&(n=n.replace("++","")),c.collection=e,c},db=(i,t,e,n)=>{let r=Hp("line",e,n),s=window.getComputedStyle(i).textAlign||"left";return(o,a)=>{let l=r("");for(l.style.textAlign=s,i.insertBefore(l,t[o]);o<a;o++)l.appendChild(t[o]);l.normalize()}},rx=(i,t,e,n,r,s,o,a,l,c)=>{var u;let d=Array.from(i.childNodes),h=0,{wordDelimiter:f,reduceWhiteSpace:p=!0,prepareText:x}=t,g=i.getBoundingClientRect(),_=g,S=!p&&window.getComputedStyle(i).whiteSpace.substring(0,3)==="pre",w=s&&c&&window.getComputedStyle(i).direction==="rtl",v=0,y=e.collection,b,m,M,A,T,L,O,Y,F,H,W,z,et,J,D,rt,it,ft;for(typeof f=="object"?(M=f.delimiter||f,m=f.replaceWith||""):m=f===""?"":f||" ",b=m!==" ";h<d.length;h++)if(A=d[h],A.nodeType===3){for(D=A.textContent||"",p?D=D.replace(hb," "):S&&(D=D.replace(/\n/g,m+`
`)),x&&(D=x(D,i)),A.textContent=D,T=m||M?D.split(M||m):D.match(a)||ku,it=T[T.length-1],Y=b?it.slice(-1)===" ":!it,it||T.pop(),_=g,O=b?T[0].charAt(0)===" ":!T[0],O&&da(" ",i,A),T[0]||T.shift(),nx(T,l),s&&c||(A.textContent=""),F=1;F<=T.length;F++)if(rt=T[F-1],!p&&S&&rt.charAt(0)===`
`&&((u=A.previousSibling)==null||u.remove(),da(document.createElement("br"),i,A),rt=rt.slice(1)),!p&&rt==="")da(m,i,A);else if(rt===" ")i.insertBefore(document.createTextNode(" "),A);else{if(b&&rt.charAt(0)===" "&&da(" ",i,A),v&&F===1&&!O&&y.indexOf(v.parentNode)>-1?(L=y[y.length-1],L.appendChild(document.createTextNode(n?"":rt))):(L=e(n?"":rt),da(L,i,A),v&&F===1&&!O&&L.insertBefore(v,L.firstChild)),n){if(W=j_?nx([...j_.segment(rt)].map(G=>G.segment),l):rt.match(a)||ku,l){let G=rt.match(l);G&&G.some(xt=>W.indexOf(xt)<0)&&(W=rt.match(a)||ku)}for(ft=0;ft<W.length;ft++)L.appendChild(W[ft]===" "?document.createTextNode(" "):n(W[ft]))}if(s&&c){if(D=A.textContent=D.substring(rt.length+1,D.length),H=L.getBoundingClientRect(),H.top>_.top&&(w?H.left>=_.left:H.left<=_.left)){for(z=i.cloneNode(),et=i.childNodes[0];et&&et!==L;)J=et,et=et.nextSibling,z.appendChild(J);i.parentNode.insertBefore(z,i),r&&ix(z)}_=H}(F<T.length||Y)&&da(F>=T.length?" ":b&&rt.slice(-1)===" "?" "+m:m,i,A)}i.removeChild(A),v=0}else A.nodeType===1&&(o&&o.indexOf(A)>-1?(y.indexOf(A.previousSibling)>-1&&y[y.length-1].appendChild(A),v=A):(rx(A,t,e,n,r,s,o,a,l,!0),v=0),r&&ix(A))},sx=class ox{constructor(t,e){this.isSplit=!1,cb(),this.elements=Q_(t),this.chars=[],this.words=[],this.lines=[],this.masks=[],this.vars=e,this.elements.forEach(s=>{var o;e.overwrite!==!1&&((o=s[K_])==null||o._data.orig.filter(({element:a})=>a===s).forEach(ex)),s[K_]=this}),this._split=()=>this.isSplit&&this.split(this.vars);let n=[],r=()=>{let s=n.length,o;for(;s--;){o=n[s];let a=o.element.offsetWidth;if(a!==o.width){o.width=a,this._split();return}}};this._data={orig:n,obs:typeof ResizeObserver<"u"&&new ResizeObserver(()=>{clearTimeout(this._data.t),this._data.t=setTimeout(r,200)})},Gp(this),this.split(e)}split(t){return(this._ctx||ub).add(()=>{this.isSplit&&this.revert(),this.vars=t=t||this.vars||{};let{type:e="chars,words,lines",aria:n="auto",deepSlice:r=!0,smartWrap:s,onSplit:o,autoSplit:a=!1,specialChars:l,mask:c}=this.vars,u=e.indexOf("lines")>-1,d=e.indexOf("chars")>-1,h=e.indexOf("words")>-1,f=d&&!h&&!u,p=l&&("push"in l?new RegExp("(?:"+l.join("|")+")","gu"):l),x=p?new RegExp(p.source+"|"+tx.source,"gu"):tx,g=!!t.ignore&&Q_(t.ignore),{orig:_,animTime:S,obs:w}=this._data,v;(d||h||u)&&(this.elements.forEach((y,b)=>{_[b]={element:y,html:y.innerHTML,ariaL:y.getAttribute("aria-label"),ariaH:y.getAttribute("aria-hidden")},n==="auto"?y.setAttribute("aria-label",(y.textContent||"").trim()):n==="hidden"&&y.setAttribute("aria-hidden","true");let m=[],M=[],A=[],T=d?Hp("char",t,m):null,L=Hp("word",t,M),O,Y,F,H;if(rx(y,t,L,T,f,r&&(u||f),g,x,p,!1),u){let W=zl(y.childNodes),z=db(y,W,t,A),et,J=[],D=0,rt=window.getComputedStyle(y).direction==="rtl",it=W.map(xt=>xt.nodeType===1?xt.getBoundingClientRect():zu),ft=zu,G;for(O=0;O<W.length;O++)et=W[O],et.nodeType===1&&(et.nodeName==="BR"?((!O||W[O-1].nodeName!=="BR")&&(J.push(et),z(D,O+1)),D=O+1,ft=fb(it,O)):(G=it[O],O&&G.top>ft.top&&(rt?G.left+G.width>ft.left+1:G.left<ft.left+ft.width-1)&&(z(D,O),D=O),ft=G));D<O&&z(D,O),J.forEach(xt=>{var dt;return(dt=xt.parentNode)==null?void 0:dt.removeChild(xt)})}if(!h){for(O=0;O<M.length;O++)if(Y=M[O],d||!Y.nextSibling||Y.nextSibling.nodeType!==3)if(s&&!u){for(F=document.createElement("span"),F.style.whiteSpace="nowrap";Y.firstChild;)F.appendChild(Y.firstChild);Y.replaceWith(F)}else Y.replaceWith(...Y.childNodes);else H=Y.nextSibling,H&&H.nodeType===3&&(H.textContent=(Y.textContent||"")+(H.textContent||""),Y.remove());M.length=0,y.normalize()}this.lines.push(...A),this.words.push(...M),this.chars.push(...m)}),c&&this[c]&&this.masks.push(...this[c].map(y=>{let b=y.cloneNode();return y.replaceWith(b),b.appendChild(y),y.className&&(b.className=y.className.trim().split(" ").map(m=>m+"-mask").join(" ")),b.style.overflow="clip",b.style.verticalAlign="top",b}))),this.isSplit=!0,kl&&u&&a&&kl.addEventListener("loadingdone",this._split),(v=o&&o(this))&&v.totalTime&&(this._data.anim=S?v.totalTime(S):v),u&&a&&this.elements.forEach((y,b)=>{_[b].width=y.offsetWidth,w&&w.observe(y)})}),this}kill(){let{obs:t,t:e}=this._data;t&&t.disconnect(),clearTimeout(e),kl?.removeEventListener("loadingdone",this._split)}revert(){var t,e;if(this.isSplit){let{orig:n,anim:r}=this._data;this.kill(),n.forEach(ex),this.chars.length=this.words.length=this.lines.length=n.length=this.masks.length=0,this.isSplit=!1,r&&(this._data.animTime=r.totalTime(),r.revert()),(e=(t=this.vars).onRevert)==null||e.call(t,this)}return this}static create(t,e){return new ox(t,e)}static register(t){Bl=Bl||t||window.gsap,Bl&&(zl=Bl.utils.toArray,Gp=Bl.core.context||Gp),!Vp&&window.innerWidth>0&&(kl=document.fonts,Vp=!0)}};sx.version="3.15.1";var Gl=sx;ee.registerPlugin(de,Gl);var pb=i=>{let t=i.getBoundingClientRect();return t.bottom>0&&t.top<innerHeight},lx=scrollY;ee.ticker.add(()=>{lx=scrollY});var mb=i=>Math.abs(scrollY-lx)>innerHeight*.45||Math.abs(i.getVelocity())>2200,ax=new URLSearchParams(location.search).has("step"),Gu=(i,t)=>(ax&&(t.pause(0),(window.__held=window.__held||[]).push({name:i,tl:t})),ax),ma=new Set,cx=()=>ma.forEach(i=>{try{i()}catch{}});function Vu(){Pe.classList.remove("arm"),ma.forEach(i=>{try{i()}catch{}})}var pr=new Set,Wp=new Set,Hu=(i,t)=>{Wp.add(i);let e=()=>Wp.delete(i);return t.then(e,e),t},ux=()=>({current:[...Wp].join(" "),waiting:[]}),pa=i=>(i.els||[i.el]).some(pb);function Wu(i,t,e="clamp(top 88%)"){let n=new Map(t.map(s=>[s.el,s]));if(!t.length)return;let r=t.map(s=>s.el);i.add(()=>{let s=(a,l)=>{let c=mb(l[0]);a.forEach((u,d)=>{let h=n.get(u);!h||h.state!=="start"||pa(h)&&(c?h.final():h.play(d))})};de.batch(r,{start:e,end:"clamp(bottom 12%)",interval:.04,batchMax:8,onEnter:s,onEnterBack:s});let o=a=>a.forEach(l=>{let c=n.get(l);c&&c.state!=="start"&&!pa(c)&&c.reset()});de.batch(r,{start:"top bottom",end:"bottom top",interval:.04,batchMax:16,onLeave:o,onLeaveBack:o})})}var Xu=i=>i.forEach(t=>{pa(t)?t.final():t.reset()}),hx=[];function Xp(i){hx.push(i)}function fx(){let i=ee.matchMedia();return i.add({reduce:"(prefers-reduced-motion: reduce)",ok:"(prefers-reduced-motion: no-preference)"},t=>{let e=!!t.conditions.ok&&Pe.dataset.motion==="on",n=hx.map(r=>r({anim:e,ctx:t})).filter(Boolean);return()=>n.forEach(r=>r())}),Pe.addEventListener("piloo:motion",()=>ee.matchMediaRefresh()),i}var qu=i=>String(i).padStart(2,"0"),gb=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),mx=()=>{let i=gb.formatToParts(new Date),t=e=>+i.find(n=>n.type===e).value;return[t("hour")%24,t("minute")]},dx={rolling:!1,upd(){},roll(i){let t=kt("#clock");if(!t)return;let[e,n]=mx(),r=[Math.floor(e/10),e%10,Math.floor(n/10),n%10],s=Math.floor(i*10),o=[.42,.6,.78,.96],a=r.map((l,c)=>i>=o[c]?l:(Math.imul(s+3,2654435761)>>>c*5+3)%10);kt(".h",t).textContent=`${a[0]}${a[1]}`,kt(".m",t).textContent=`${a[2]}${a[3]}`}};function gx(){let i=kt("#clock");if(!i)return;i.innerHTML='<span class="h"></span><span class="c">:</span><span class="m"></span><span class="z"> WIB</span>';let t=kt(".h",i),e=kt(".m",i),n=()=>{let[r,s]=mx();dx.rolling||(t.textContent=qu(r),e.textContent=qu(s)),i.dateTime=`${qu(r)}:${qu(s)}`};n(),dx.upd=n,setInterval(n,1e3)}function _x(i){let t=kt("#motion"),e="Animations are off, set by your system. Cannot be turned on here.",n="Animations on/off",r=()=>{let s=yi.matches,o=Pe.dataset.motion==="on"&&!s;t.setAttribute("aria-checked",String(o)),t.setAttribute("aria-disabled",String(s)),t.title=s?e:n};t.addEventListener("click",()=>{if(yi.matches)return;let s=Pe.dataset.motion==="on"?"off":"on";Pe.dataset.motion=s;try{localStorage.setItem("piloo-motion",s)}catch{}r(),rl("piloo:motion",{on:s==="on"}),i&&i(s==="on")}),yi.addEventListener("change",()=>{yi.matches&&(Pe.dataset.motion="off"),r(),rl("piloo:motion",{on:!1}),i&&i(!1)}),r()}var _b=10,xb=23,px=1e3;function xx(){let i=kt(".nav");if(!i)return{set(){}};let t=i.closest(".isl-stage")||i,e=oe("a",i),n=document.createElement("i");n.className="nav-hl",n.setAttribute("aria-hidden","true"),n.style.width=`${px}px`,t.prepend(n);let r=e.flatMap(it=>oe(".n, .lab",it)),s=document.createElement("div");s.className="nav-ov",s.setAttribute("aria-hidden","true"),s.inert=!0;let o=i.cloneNode(!0);o.removeAttribute("id"),oe("[id]",o).forEach(it=>it.removeAttribute("id"));let a=oe("a",o);a.forEach(it=>{it.removeAttribute("href"),it.removeAttribute("aria-current"),it.removeAttribute("data-cursor"),it.tabIndex=-1});let l=a.flatMap(it=>oe(".n, .lab",it));s.append(o),t.append(s);let c=()=>r.forEach((it,ft)=>{l[ft].innerHTML!==it.innerHTML&&(l[ft].innerHTML=it.innerHTML)});if(c(),typeof MutationObserver<"u"){let it=new MutationObserver(c);r.forEach(ft=>it.observe(ft,{childList:!0,characterData:!0,subtree:!0}))}let u=()=>e.forEach((it,ft)=>a[ft].classList.toggle("fv",it.matches(":focus-visible")));i.addEventListener("focusin",u),i.addEventListener("focusout",()=>requestAnimationFrame(u));let d={l:0,r:0},h=null,f=0,p=0,x=()=>window.devicePixelRatio||1,g=it=>Math.round(it*x())/x();e.forEach(it=>{let ft=document.createElement("i");ft.className="nav-bl",ft.setAttribute("aria-hidden","true"),kt(".n",it).append(ft),it.__bl=ft});let _=document.createElement("canvas").getContext("2d"),S=(it,ft,G=1)=>{let xt=getComputedStyle(it);_.font=`${xt.fontStyle} ${xt.fontWeight} ${parseFloat(xt.fontSize)*G}px ${xt.fontFamily}`,"letterSpacing"in _&&(_.letterSpacing="0px");let dt=_.measureText(ft);return{lsb:-dt.actualBoundingBoxLeft/G,rsb:(dt.width-dt.actualBoundingBoxRight)/G,asc:dt.actualBoundingBoxAscent/G}},w=it=>it.classList.contains("lab")&&kt(".scr-out",it)||it,v=(it,ft=it.textContent)=>getComputedStyle(it).textTransform==="uppercase"?ft.toUpperCase():ft,y=new Map,b=()=>e.some(it=>{let ft=kt(".lab",it);return ft.__scr&&ft.__scr.running});function m(it){let ft=kt(".n",it),G=kt(".lab",it),xt=ft.getBoundingClientRect(),dt=G.getBoundingClientRect(),Nt=getComputedStyle(G),Rt=parseFloat(Nt.letterSpacing)||0;(!(G.__scr&&G.__scr.running)||!y.has(G))&&y.set(G,dt.width);let Gt=y.get(G),$t=v(ft),zt=v(G,G.__scr?G.__scr.text:G.textContent),E=S(ft,$t[0],8),R=S(G,zt[zt.length-1],8),$=lt=>Math.max(0,Math.min(2.5,lt||0));return{left:xt.left,right:dt.left+Gt-Rt,lsb:$(E.lsb),rsb:$(R.rsb),cap:S(ft,"H",8).asc}}function M(it){let ft=i.getBoundingClientRect(),G=t.getBoundingClientRect(),xt=m(it),dt=it.__bl.getBoundingClientRect().top-it.getBoundingClientRect().top,Nt=x(),Rt=(xt.left+xt.right)/2,Gt=(xt.right-xt.left+2*_b)*Nt,$t=0,zt=0,E=1e9;for(let ht=Math.round(Gt)-2;ht<=Math.round(Gt)+2;ht++){let at=Math.round(Rt*Nt-ht/2),wt=Math.abs(2*Rt*Nt-2*at-ht)+.12*Math.abs(ht-Gt);wt<E&&(E=wt,$t=ht,zt=at)}let R=zt/Nt,$=(zt+$t)/Nt,lt=g(ft.top+it.offsetTop+dt),vt=Math.round(xb*Nt),B=Math.round((lt-xt.cap/2)*Nt-vt/2);return p=vt/Nt,f=B/Nt-G.top,[R-G.left,$-G.left]}let A=()=>{let it=d.r-d.l,ft=it>.4,G=ft?"visible":"hidden";n.style.visibility!==G&&(n.style.visibility=G,s.style.visibility=G),n.style.transform=`translateX(${d.l}px) scaleX(${Math.max(0,it)/px})`,ft&&(s.style.clipPath=`inset(${f}px calc(100% - ${d.r}px) calc(100% - ${f+p}px) ${d.l}px)`)},T=(it,ft,G)=>{if(ee.killTweensOf(d),!re()||d.l===it&&d.r===ft){d.l=it,d.r=ft,n.classList.remove("is-run"),A();return}n.classList.add("is-run");let xt=(Nt,Rt,Gt,$t,zt)=>ee.to(d,{[Nt]:Rt,duration:$t,delay:zt,ease:Gt,onUpdate:A}),dt=()=>{n.classList.remove("is-run"),A()};G.grow?(d.l=it,d.r=it,A(),xt("r",ft,"expo.out",.45,0).eventCallback("onComplete",dt)):ft>=d.r||it>=d.l?(xt("r",ft,"expo.out",.32,0),xt("l",it,"power3.out",.36,.09).eventCallback("onComplete",dt)):(xt("l",it,"expo.out",.32,0),xt("r",ft,"power3.out",.36,.09).eventCallback("onComplete",dt))},L=()=>{i.style.setProperty("--ny","0px");let it=i.getBoundingClientRect(),ft=e[0],G=it.top+ft.offsetTop+(ft.__bl.getBoundingClientRect().top-ft.getBoundingClientRect().top);i.style.setProperty("--ny",`${(g(G)-G).toFixed(3)}px`),o.style.setProperty("--ny",i.style.getPropertyValue("--ny"))},O=it=>{L();let[ft,G]=M(it);return n.style.top=`${f}px`,n.style.height=`${p}px`,[ft,G]};function Y(it){if(it===h)return;let ft=h;if(h=it||null,e.forEach(dt=>{dt.classList.toggle("on",dt===h),dt===h?dt.setAttribute("aria-current","location"):dt.removeAttribute("aria-current")}),!h){if(ee.killTweensOf(d),!re()){d.r=d.l,A();return}n.classList.add("is-run"),ee.to(d,{r:d.l,duration:.4,ease:"power3.inOut",onUpdate:A,onComplete:()=>{n.classList.remove("is-run"),A()}});return}let[G,xt]=O(h);!ft||d.r-d.l<.4?T(G,xt,{grow:!0}):T(G,xt,{})}let F=()=>`${e.map(it=>[".n",".lab"].map(ft=>kt(ft,it).getBoundingClientRect().width.toFixed(2)).join(",")).join("|")}@${x()}x${innerWidth}`,H="",W=()=>{if(ee.killTweensOf(d),y.clear(),H=F(),h){let[it,ft]=O(h);d.l=it,d.r=ft}else O(e[0]),d.r=d.l;A()},z=()=>{b()||W()};if(addEventListener("resize",z),document.fonts.ready.then(z),document.fonts.addEventListener&&document.fonts.addEventListener("loadingdone",z),typeof ResizeObserver<"u"){let it=0,ft=new ResizeObserver(()=>{it||(it=requestAnimationFrame(()=>{it=0,!b()&&F()!==H&&W()}))});[i,t,...e,...r].forEach(G=>ft.observe(G))}let et=null,J=()=>{D(),z()},D=()=>{et&&et.removeEventListener("change",J),et=matchMedia(`(resolution: ${x()}dppx)`),et.addEventListener("change",J)};return D(),Pe.addEventListener("piloo:motion",()=>{re()||W()}),{set:Y,sync:W,room:()=>e.map(it=>{let[ft,G]=O(it),xt=t.getBoundingClientRect(),dt=i.getBoundingClientRect(),Nt=m(it);return{item:it.textContent.trim(),boxLeft:+(Nt.left-(xt.left+ft)).toFixed(2),boxRight:+(xt.left+G-Nt.right).toFixed(2),left:+(Nt.left+Nt.lsb-(xt.left+ft)).toFixed(2),right:+(xt.left+G-(Nt.right-Nt.rsb)).toFixed(2),blockTop:xt.top+f,blockH:p,cap:Nt.cap,dpr:x()}})}}var vx="01<>/_-=+*#%@[]{}$&:;",vb=()=>vx[Math.random()*vx.length|0];function Vl(i){if(i.__scr)return i.__scr;let t=(i.dataset.text||i.textContent).replace(/\s+/g," ").trim();i.textContent="";let e=document.createElement("span");e.className="sr-only",e.textContent=t;let n=document.createElement("span");return n.className="scr-out",n.setAttribute("aria-hidden","true"),n.textContent=t,i.append(e,n),i.__scr={text:t,out:n,sr:e,raf:0,running:!1},i.__scr}function qp(i,t){let e=Vl(i);e.text=t,e.sr.textContent=t,e.running||(e.out.textContent=t)}function Yp(i,{duration:t=620,to:e,force:n=!1}={}){let r=Vl(i);e!=null&&(r.text=e,r.sr.textContent=e);let s=r.text;if(Zc())return r.out.textContent=s,Promise.resolve();if(r.running&&!n)return Promise.resolve();r.raf&&cancelAnimationFrame(r.raf);let o=s.length,a=[],l=[];for(let d=0;d<o;d++)a[d]=Math.random()*t*.4,l[d]=a[d]+t*(.35+Math.random()*.25);let c=new Array(o).fill(null),u=performance.now();return r.running=!0,new Promise(d=>{let h=f=>{let p=f-u,x="",g=!0;for(let _=0;_<o;_++){let S=s[_],w;S===" "||p>=l[_]?w=S:(g=!1,w=p<a[_]?c[_]&&Math.random()<.7?c[_]:S===" "?" ":S:Math.random()<.4||!c[_]||c[_]===S?vb():c[_],c[_]=w),x+=w}if(r.out.textContent=x,g){r.out.textContent=r.text,r.running=!1,r.raf=0,d();return}r.raf=requestAnimationFrame(h)};r.raf=requestAnimationFrame(h)})}function yx(){oe(".sx").forEach(i=>{i.dataset.scr||(i.dataset.scr="hover")}),oe("[data-scr]").forEach(i=>{if(i.__scrWired)return;i.__scrWired=!0,Vl(i);let t=i.closest("a, button, [data-scr-host]")||i,e=()=>Yp(i,{duration:480});t.addEventListener("pointerenter",n=>{n.pointerType==="mouse"&&e()}),t.addEventListener("focus",()=>{t.matches(":focus-visible")&&e()})})}var Wx=0,Sm=1,Xx=2;var hc=1,qx=2,Ba=3,Zs=0,di=1,Or=2,Oo=0,ka=1,bm=2,wm=3,Tm=4,Jh=5;var ds=100,Yx=101,$x=102,Zx=103,Jx=104,Kx=200,fc=201,jx=202,Qx=203,Em=204,za=205,tv=206,ev=207,nv=208,iv=209,rv=210,sv=211,ov=212,av=213,lv=214,_h=0,xh=1,vh=2,Pa=3,yh=4,Mh=5,Sh=6,bh=7,Am=0,cv=1,uv=2,Ur=0,Cm=1,Rm=2,Pm=3,Im=4,Lm=5,Dm=6,Nm=7;var Fm=300,Uo=301,Ga=302,Kh=303,jh=304,wh=1e3,Dr=1001,Th=1002,Nn=1003,hv=1004;var dc=1005;var Cn=1006,Qh=1007;var ps=1008;var Yi=1009,Om=1010,Um=1011,Va=1012,tf=1013,yr=1014,Mr=1015,Sr=1016,ef=1017,nf=1018,Bo=1020,Bm=35902,km=35899,zm=1021,Gm=1022,br=1023,hs=1026,ms=1027,Vm=1028,rf=1029,Js=1030,sf=1031;var of=1033,pc=33776,mc=33777,gc=33778,_c=33779,af=35840,lf=35841,cf=35842,uf=35843,hf=36196,ff=37492,df=37496,pf=37488,mf=37489,xc=37490,gf=37491,_f=37808,xf=37809,vf=37810,yf=37811,Mf=37812,Sf=37813,bf=37814,wf=37815,Tf=37816,Ef=37817,Af=37818,Cf=37819,Rf=37820,Pf=37821,If=36492,Lf=36494,Df=36495,Nf=36283,Ff=36284,vc=36285,Of=36286;var $l=2300,Eh=2301,mh=2302,mm=2303,gm=2400,_m=2401,xm=2402;var fv=3200;var Hm=0,dv=1,gs="",Gi="srgb",Zl="srgb-linear",Jl="linear",Ge="srgb";var gh=7680;var pv=519,mv=512,gv=513,_v=514,Wm=515,xv=516,vv=517,Xm=518,qm=519,yv=35044,Ym=35048;var $m="300 es",or=2e3,Kl=2001;function yb(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Mb(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function jl(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Mv(){let i=jl("canvas");return i.style.display="block",i}var Mx={},Ia=null;function Zm(...i){let t="THREE."+i.shift();Ia?Ia("log",t,...i):console.log(t,...i)}function Sv(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function le(...i){i=Sv(i);let t="THREE."+i.shift();if(Ia)Ia("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ce(...i){i=Sv(i);let t="THREE."+i.shift();if(Ia)Ia("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Yl(...i){let t=i.join(" ");t in Mx||(Mx[t]=!0,le(...i))}function bv(i,t,e){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}var wv={[_h]:_h,[vh]:Sh,[yh]:yh,[Pa]:Mh,[xh]:xh,[Sh]:vh,[bh]:bh,[Mh]:Pa},Nr=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let r=n[t];if(r!==void 0){let s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,t);t.target=null}}},Zn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var $p=Math.PI/180,Ah=180/Math.PI;function yc(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Zn[i&255]+Zn[i>>8&255]+Zn[i>>16&255]+Zn[i>>24&255]+"-"+Zn[t&255]+Zn[t>>8&255]+"-"+Zn[t>>16&15|64]+Zn[t>>24&255]+"-"+Zn[e&63|128]+Zn[e>>8&255]+"-"+Zn[e>>16&255]+Zn[e>>24&255]+Zn[n&255]+Zn[n>>8&255]+Zn[n>>16&255]+Zn[n>>24&255]).toLowerCase()}function Fe(i,t,e){return Math.max(t,Math.min(e,i))}function Sb(i,t){return(i%t+t)%t}function Zp(i,t,e){return(1-e)*i+e*t}function Tv(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Jm(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function bb(i,t){if(t.constructor===Float32Array)return i;let e=Jm(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function wb(i,t){if(t.constructor===Float32Array)return i;let e=Jm(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var e0=class e0{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6],this.y=r[1]*e+r[4]*n+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Fe(this.x,t.x,e.x),this.y=Fe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Fe(this.x,t,e),this.y=Fe(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Fe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),r=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*r+t.x,this.y=s*r+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};e0.prototype.isVector2=!0;var Se=e0,Fr=class{constructor(t=0,e=0,n=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=r}static slerpFlat(t,e,n,r,s,o,a){let l=n[r+0],c=n[r+1],u=n[r+2],d=n[r+3],h=s[o+0],f=s[o+1],p=s[o+2],x=s[o+3];if(d!==x||l!==h||c!==f||u!==p){let g=l*h+c*f+u*p+d*x;g<0&&(h=-h,f=-f,p=-p,x=-x,g=-g);let _=1-a;if(g<.9995){let S=Math.acos(g),w=Math.sin(S);_=Math.sin(_*S)/w,a=Math.sin(a*S)/w,l=l*_+h*a,c=c*_+f*a,u=u*_+p*a,d=d*_+x*a}else{l=l*_+h*a,c=c*_+f*a,u=u*_+p*a,d=d*_+x*a;let S=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=S,c*=S,u*=S,d*=S}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,r,s,o){let a=n[r],l=n[r+1],c=n[r+2],u=n[r+3],d=s[o],h=s[o+1],f=s[o+2],p=s[o+3];return t[e]=a*p+u*d+l*f-c*h,t[e+1]=l*p+u*h+c*d-a*f,t[e+2]=c*p+u*f+a*h-l*d,t[e+3]=u*p-a*d-l*h-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,r){return this._x=t,this._y=e,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,r=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(r/2),d=a(s/2),h=l(n/2),f=l(r/2),p=l(s/2);switch(o){case"XYZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"YXZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"ZXY":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"ZYX":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"YZX":this._x=h*u*d+c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d-h*f*p;break;case"XZY":this._x=h*u*d-c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d+h*f*p;break;default:le("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,r=Math.sin(n);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],r=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],d=e[10],h=n+a+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(s-c)*f,this._z=(o-r)*f}else if(n>a&&n>d){let f=2*Math.sqrt(1+n-a-d);this._w=(u-l)/f,this._x=.25*f,this._y=(r+o)/f,this._z=(s+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-n-d);this._w=(s-c)/f,this._x=(r+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+d-n-a);this._w=(o-r)/f,this._x=(s+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Fe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let r=Math.min(1,e/n);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,r=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+o*a+r*c-s*l,this._y=r*u+o*l+s*a-n*c,this._z=s*u+o*c+n*l-r*a,this._w=o*u-n*a-r*l-s*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,r=t._y,s=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,r=-r,s=-s,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+r*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+r*e,this._z=this._z*l+s*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},n0=class n0{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sx.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sx.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*r,this.y=s[1]*e+s[4]*n+s[7]*r,this.z=s[2]*e+s[5]*n+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,r=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,r=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*r-a*n),u=2*(a*e-s*r),d=2*(s*n-o*e);return this.x=e+l*c+o*d-a*u,this.y=n+l*u+a*c-s*d,this.z=r+l*d+s*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*r,this.y=s[1]*e+s[5]*n+s[9]*r,this.z=s[2]*e+s[6]*n+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Fe(this.x,t.x,e.x),this.y=Fe(this.y,t.y,e.y),this.z=Fe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Fe(this.x,t,e),this.y=Fe(this.y,t,e),this.z=Fe(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,r=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=r*l-s*a,this.y=s*o-n*l,this.z=n*a-r*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Jp.copy(this).projectOnVector(t),this.sub(Jp)}reflect(t){return this.sub(Jp.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Fe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,r=this.z-t.z;return e*e+n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let r=Math.sin(e)*t;return this.x=r*Math.sin(n),this.y=Math.cos(e)*t,this.z=r*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};n0.prototype.isVector3=!0;var At=n0,Jp=new At,Sx=new Fr,i0=class i0{constructor(t,e,n,r,s,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,o,a,l,c)}set(t,e,n,r,s,o,a,l,c){let u=this.elements;return u[0]=t,u[1]=r,u[2]=a,u[3]=e,u[4]=s,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,r=e.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],d=n[7],h=n[2],f=n[5],p=n[8],x=r[0],g=r[3],_=r[6],S=r[1],w=r[4],v=r[7],y=r[2],b=r[5],m=r[8];return s[0]=o*x+a*S+l*y,s[3]=o*g+a*w+l*b,s[6]=o*_+a*v+l*m,s[1]=c*x+u*S+d*y,s[4]=c*g+u*w+d*b,s[7]=c*_+u*v+d*m,s[2]=h*x+f*S+p*y,s[5]=h*g+f*w+p*b,s[8]=h*_+f*v+p*m,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-n*s*u+n*a*l+r*s*c-r*o*l}invert(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],d=u*o-a*c,h=a*l-u*s,f=c*s-o*l,p=e*d+n*h+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=d*x,t[1]=(r*c-u*n)*x,t[2]=(a*n-r*o)*x,t[3]=h*x,t[4]=(u*e-r*l)*x,t[5]=(r*s-a*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-r*c,r*l,-r*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Yl("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Kp.makeScale(t,e)),this}rotate(t){return Yl("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Kp.makeRotation(-t)),this}translate(t,e){return Yl("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Kp.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let r=0;r<9;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};i0.prototype.isMatrix3=!0;var fe=i0,Kp=new fe,bx=new fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wx=new fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Tb(){let i={enabled:!0,workingColorSpace:Zl,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Ge&&(r.r=us(r.r),r.g=us(r.g),r.b=us(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ge&&(r.r=Ra(r.r),r.g=Ra(r.g),r.b=Ra(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===gs?Jl:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[o].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Zl]:{primaries:t,whitePoint:n,transfer:Jl,toXYZ:bx,fromXYZ:wx,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Gi},outputColorSpaceConfig:{drawingBufferColorSpace:Gi}},[Gi]:{primaries:t,whitePoint:n,transfer:Ge,toXYZ:bx,fromXYZ:wx,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Gi}}}),i}var Ie=Tb();function us(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ra(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ga,Ch=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ga===void 0&&(ga=jl("canvas")),ga.width=t.width,ga.height=t.height;let r=ga.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),n=ga}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=jl("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let r=n.getImageData(0,0,t.width,t.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=us(s[o]/255)*255;return n.putImageData(r,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(us(e[n]/255)*255):e[n]=us(e[n]);return{data:e,width:t.width,height:t.height}}else return le("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Eb=0,La=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Eb++}),this.uuid=yc(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(jp(r[o].image)):s.push(jp(r[o]))}else s=jp(r);n.url=s}return e||(t.images[this.uuid]=n),n}};function jp(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ch.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(le("Texture: Unable to serialize Texture."),{})}var Ab=0,Qp=new At,fi=class i extends Nr{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Dr,r=Dr,s=Cn,o=ps,a=br,l=Yi,c=i.DEFAULT_ANISOTROPY,u=gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ab++}),this.uuid=yc(),this.name="",this.source=new La(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Se(0,0),this.repeat=new Se(1,1),this.center=new Se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Qp).x}get height(){return this.source.getSize(Qp).y}get depth(){return this.source.getSize(Qp).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){le(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){le(`Texture.setValues(): property '${e}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fm)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case wh:t.x=t.x-Math.floor(t.x);break;case Dr:t.x=t.x<0?0:1;break;case Th:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case wh:t.y=t.y-Math.floor(t.y);break;case Dr:t.y=t.y<0?0:1;break;case Th:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};fi.DEFAULT_IMAGE=null;fi.DEFAULT_MAPPING=Fm;fi.DEFAULT_ANISOTROPY=1;var r0=class r0{constructor(t=0,e=0,n=0,r=1){this.x=t,this.y=e,this.z=n,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,r){return this.x=t,this.y=e,this.z=n,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,r=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*r+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,r,s,l=t.elements,c=l[0],u=l[4],d=l[8],h=l[1],f=l[5],p=l[9],x=l[2],g=l[6],_=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,v=(f+1)/2,y=(_+1)/2,b=(u+h)/4,m=(d+x)/4,M=(p+g)/4;return w>v&&w>y?w<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(w),r=b/n,s=m/n):v>y?v<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(v),n=b/r,s=M/r):y<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(y),n=m/s,r=M/s),this.set(n,r,s,e),this}let S=Math.sqrt((g-p)*(g-p)+(d-x)*(d-x)+(h-u)*(h-u));return Math.abs(S)<.001&&(S=1),this.x=(g-p)/S,this.y=(d-x)/S,this.z=(h-u)/S,this.w=Math.acos((c+f+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Fe(this.x,t.x,e.x),this.y=Fe(this.y,t.y,e.y),this.z=Fe(this.z,t.z,e.z),this.w=Fe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Fe(this.x,t,e),this.y=Fe(this.y,t,e),this.z=Fe(this.z,t,e),this.w=Fe(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};r0.prototype.isVector4=!0;var Be=r0,Rh=class extends Nr{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Be(0,0,t,e),this.scissorTest=!1,this.viewport=new Be(0,0,t,e),this.textures=[];let r=n.count;for(let s=0;s<r;s++)this.textures[s]=new fi({width:t,height:e,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Cn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let r=Object.assign({},t.textures[e].image);this.textures[e].source=new La(r)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hi=class extends Rh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ql=class extends fi{constructor(t=null,e=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=Dr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ph=class extends fi{constructor(t=null,e=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:r},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=Dr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Zh=class Zh{constructor(t,e,n,r,s,o,a,l,c,u,d,h,f,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,r,s,o,a,l,c,u,d,h,f,p,x,g)}set(t,e,n,r,s,o,a,l,c,u,d,h,f,p,x,g){let _=this.elements;return _[0]=t,_[4]=e,_[8]=n,_[12]=r,_[1]=s,_[5]=o,_[9]=a,_[13]=l,_[2]=c,_[6]=u,_[10]=d,_[14]=h,_[3]=f,_[7]=p,_[11]=x,_[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zh().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,r=1/_a.setFromMatrixColumn(t,0).length(),s=1/_a.setFromMatrixColumn(t,1).length(),o=1/_a.setFromMatrixColumn(t,2).length();return e[0]=n[0]*r,e[1]=n[1]*r,e[2]=n[2]*r,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,r=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),d=Math.sin(s);if(t.order==="XYZ"){let h=o*u,f=o*d,p=a*u,x=a*d;e[0]=l*u,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=h-x*c,e[9]=-a*l,e[2]=x-h*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){let h=l*u,f=l*d,p=c*u,x=c*d;e[0]=h+x*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*d,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=x+h*a,e[10]=o*l}else if(t.order==="ZXY"){let h=l*u,f=l*d,p=c*u,x=c*d;e[0]=h-x*a,e[4]=-o*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=x-h*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let h=o*u,f=o*d,p=a*u,x=a*d;e[0]=l*u,e[4]=p*c-f,e[8]=h*c+x,e[1]=l*d,e[5]=x*c+h,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let h=o*l,f=o*c,p=a*l,x=a*c;e[0]=l*u,e[4]=x-h*d,e[8]=p*d+f,e[1]=d,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=f*d+p,e[10]=h-x*d}else if(t.order==="XZY"){let h=o*l,f=o*c,p=a*l,x=a*c;e[0]=l*u,e[4]=-d,e[8]=c*u,e[1]=h*d+x,e[5]=o*u,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*u,e[10]=x*d+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Cb,t,Rb)}lookAt(t,e,n){let r=this.elements;return ki.subVectors(t,e),ki.lengthSq()===0&&(ki.z=1),ki.normalize(),Us.crossVectors(n,ki),Us.lengthSq()===0&&(Math.abs(n.z)===1?ki.x+=1e-4:ki.z+=1e-4,ki.normalize(),Us.crossVectors(n,ki)),Us.normalize(),Yu.crossVectors(ki,Us),r[0]=Us.x,r[4]=Yu.x,r[8]=ki.x,r[1]=Us.y,r[5]=Yu.y,r[9]=ki.y,r[2]=Us.z,r[6]=Yu.z,r[10]=ki.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,r=e.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],d=n[5],h=n[9],f=n[13],p=n[2],x=n[6],g=n[10],_=n[14],S=n[3],w=n[7],v=n[11],y=n[15],b=r[0],m=r[4],M=r[8],A=r[12],T=r[1],L=r[5],O=r[9],Y=r[13],F=r[2],H=r[6],W=r[10],z=r[14],et=r[3],J=r[7],D=r[11],rt=r[15];return s[0]=o*b+a*T+l*F+c*et,s[4]=o*m+a*L+l*H+c*J,s[8]=o*M+a*O+l*W+c*D,s[12]=o*A+a*Y+l*z+c*rt,s[1]=u*b+d*T+h*F+f*et,s[5]=u*m+d*L+h*H+f*J,s[9]=u*M+d*O+h*W+f*D,s[13]=u*A+d*Y+h*z+f*rt,s[2]=p*b+x*T+g*F+_*et,s[6]=p*m+x*L+g*H+_*J,s[10]=p*M+x*O+g*W+_*D,s[14]=p*A+x*Y+g*z+_*rt,s[3]=S*b+w*T+v*F+y*et,s[7]=S*m+w*L+v*H+y*J,s[11]=S*M+w*O+v*W+y*D,s[15]=S*A+w*Y+v*z+y*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],r=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],d=t[6],h=t[10],f=t[14],p=t[3],x=t[7],g=t[11],_=t[15],S=l*f-c*h,w=a*f-c*d,v=a*h-l*d,y=o*f-c*u,b=o*h-l*u,m=o*d-a*u;return e*(x*S-g*w+_*v)-n*(p*S-g*y+_*b)+r*(p*w-x*y+_*m)-s*(p*v-x*b+g*m)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],r=t[8],s=t[1],o=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(o*u-a*c)-n*(s*u-a*l)+r*(s*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],r=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],d=t[9],h=t[10],f=t[11],p=t[12],x=t[13],g=t[14],_=t[15],S=e*a-n*o,w=e*l-r*o,v=e*c-s*o,y=n*l-r*a,b=n*c-s*a,m=r*c-s*l,M=u*x-d*p,A=u*g-h*p,T=u*_-f*p,L=d*g-h*x,O=d*_-f*x,Y=h*_-f*g,F=S*Y-w*O+v*L+y*T-b*A+m*M;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/F;return t[0]=(a*Y-l*O+c*L)*H,t[1]=(r*O-n*Y-s*L)*H,t[2]=(x*m-g*b+_*y)*H,t[3]=(h*b-d*m-f*y)*H,t[4]=(l*T-o*Y-c*A)*H,t[5]=(e*Y-r*T+s*A)*H,t[6]=(g*v-p*m-_*w)*H,t[7]=(u*m-h*v+f*w)*H,t[8]=(o*O-a*T+c*M)*H,t[9]=(n*T-e*O-s*M)*H,t[10]=(p*b-x*v+_*S)*H,t[11]=(d*v-u*b-f*S)*H,t[12]=(a*A-o*L-l*M)*H,t[13]=(e*L-n*A+r*M)*H,t[14]=(x*w-p*y-g*S)*H,t[15]=(u*y-d*w+h*S)*H,this}scale(t){let e=this.elements,n=t.x,r=t.y,s=t.z;return e[0]*=n,e[4]*=r,e[8]*=s,e[1]*=n,e[5]*=r,e[9]*=s,e[2]*=n,e[6]*=r,e[10]*=s,e[3]*=n,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,r))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),r=Math.sin(e),s=1-n,o=t.x,a=t.y,l=t.z,c=s*o,u=s*a;return this.set(c*o+n,c*a-r*l,c*l+r*a,0,c*a+r*l,u*a+n,u*l-r*o,0,c*l-r*a,u*l+r*o,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,r,s,o){return this.set(1,n,s,0,t,1,o,0,e,r,1,0,0,0,0,1),this}compose(t,e,n){let r=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,u=o+o,d=a+a,h=s*c,f=s*u,p=s*d,x=o*u,g=o*d,_=a*d,S=l*c,w=l*u,v=l*d,y=n.x,b=n.y,m=n.z;return r[0]=(1-(x+_))*y,r[1]=(f+v)*y,r[2]=(p-w)*y,r[3]=0,r[4]=(f-v)*b,r[5]=(1-(h+_))*b,r[6]=(g+S)*b,r[7]=0,r[8]=(p+w)*m,r[9]=(g-S)*m,r[10]=(1-(h+x))*m,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,n){let r=this.elements;t.x=r[12],t.y=r[13],t.z=r[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),e.identity(),this;let o=_a.set(r[0],r[1],r[2]).length(),a=_a.set(r[4],r[5],r[6]).length(),l=_a.set(r[8],r[9],r[10]).length();s<0&&(o=-o),mr.copy(this);let c=1/o,u=1/a,d=1/l;return mr.elements[0]*=c,mr.elements[1]*=c,mr.elements[2]*=c,mr.elements[4]*=u,mr.elements[5]*=u,mr.elements[6]*=u,mr.elements[8]*=d,mr.elements[9]*=d,mr.elements[10]*=d,e.setFromRotationMatrix(mr),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,r,s,o,a=or,l=!1){let c=this.elements,u=2*s/(e-t),d=2*s/(n-r),h=(e+t)/(e-t),f=(n+r)/(n-r),p,x;if(l)p=s/(o-s),x=o*s/(o-s);else if(a===or)p=-(o+s)/(o-s),x=-2*o*s/(o-s);else if(a===Kl)p=-o/(o-s),x=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,r,s,o,a=or,l=!1){let c=this.elements,u=2/(e-t),d=2/(n-r),h=-(e+t)/(e-t),f=-(n+r)/(n-r),p,x;if(l)p=1/(o-s),x=o/(o-s);else if(a===or)p=-2/(o-s),x=-(o+s)/(o-s);else if(a===Kl)p=-1/(o-s),x=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let r=0;r<16;r++)if(e[r]!==n[r])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Zh.prototype.isMatrix4=!0;var cn=Zh,_a=new At,mr=new cn,Cb=new At(0,0,0),Rb=new At(1,1,1),Us=new At,Yu=new At,ki=new At,Tx=new cn,Ex=new Fr,Hs=class i{constructor(t=0,e=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,r=this._order){return this._x=t,this._y=e,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let r=t.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],u=r[9],d=r[2],h=r[6],f=r[10];switch(e){case"XYZ":this._y=Math.asin(Fe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Fe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Fe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Fe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Fe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Fe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-u,f),this._y=0);break;default:le("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Tx.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Tx,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ex.setFromEuler(this),this.setFromQuaternion(Ex,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Hs.DEFAULT_ORDER="XYZ";var tc=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Pb=0,Ax=new At,xa=new Fr,ss=new cn,$u=new At,Hl=new At,Ib=new At,Lb=new Fr,Cx=new At(1,0,0),Rx=new At(0,1,0),Px=new At(0,0,1),Ix={type:"added"},Db={type:"removed"},va={type:"childadded",child:null},tm={type:"childremoved",child:null},Wi=class i extends Nr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pb++}),this.uuid=yc(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new At,e=new Hs,n=new Fr,r=new At(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new cn},normalMatrix:{value:new fe}}),this.matrix=new cn,this.matrixWorld=new cn,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new tc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return xa.setFromAxisAngle(t,e),this.quaternion.multiply(xa),this}rotateOnWorldAxis(t,e){return xa.setFromAxisAngle(t,e),this.quaternion.premultiply(xa),this}rotateX(t){return this.rotateOnAxis(Cx,t)}rotateY(t){return this.rotateOnAxis(Rx,t)}rotateZ(t){return this.rotateOnAxis(Px,t)}translateOnAxis(t,e){return Ax.copy(t).applyQuaternion(this.quaternion),this.position.add(Ax.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Cx,t)}translateY(t){return this.translateOnAxis(Rx,t)}translateZ(t){return this.translateOnAxis(Px,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ss.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?$u.copy(t):$u.set(t,e,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Hl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ss.lookAt(Hl,$u,this.up):ss.lookAt($u,Hl,this.up),this.quaternion.setFromRotationMatrix(ss),r&&(ss.extractRotation(r.matrixWorld),xa.setFromRotationMatrix(ss),this.quaternion.premultiply(xa.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ce("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ix),va.child=t,this.dispatchEvent(va),va.child=null):ce("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Db),tm.child=t,this.dispatchEvent(tm),tm.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ss.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ss.multiply(t.parent.matrixWorld)),t.applyMatrix4(ss),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ix),va.child=t,this.dispatchEvent(va),va.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,r=this.children.length;n<r;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hl,t,Ib),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hl,Lb,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,r=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*n-s[8]*r,s[13]+=n-s[1]*e-s[5]*n-s[9]*r,s[14]+=r-s[2]*e-s[6]*n-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,r=e.length;n<r;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let r=this.parent;if(t===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(t),r.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];s(t.shapes,d)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));r.material=a}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),d=o(t.shapes),h=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=r,n;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let r=t.children[n];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Wi.DEFAULT_UP=new At(0,1,0);Wi.DEFAULT_MATRIX_AUTO_UPDATE=!0;Wi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Lo=class extends Wi{constructor(){super(),this.isGroup=!0,this.type="Group"}},Nb={type:"move"},Da=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Lo,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Lo,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new At,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new At),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Lo,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new At,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new At,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),_=this._getHandJoint(c,x);g!==null&&(_.matrix.fromArray(g.transform.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=g.radius),_.visible=g!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&h>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(r=e.getPose(t.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Nb)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Lo;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ev={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bs={h:0,s:0,l:0},Zu={h:0,s:0,l:0};function em(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ue=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Gi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,r=Ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ie.colorSpaceToWorking(this,r),this}setHSL(t,e,n,r=Ie.workingColorSpace){if(t=Sb(t,1),e=Fe(e,0,1),n=Fe(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=em(o,s,t+1/3),this.g=em(o,s,t),this.b=em(o,s,t-1/3)}return Ie.colorSpaceToWorking(this,r),this}setStyle(t,e=Gi){function n(s){s!==void 0&&parseFloat(s)<1&&le("Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:le("Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);le("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Gi){let n=Ev[t.toLowerCase()];return n!==void 0?this.setHex(n,e):le("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=us(t.r),this.g=us(t.g),this.b=us(t.b),this}copyLinearToSRGB(t){return this.r=Ra(t.r),this.g=Ra(t.g),this.b=Ra(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Gi){return Ie.workingToColorSpace(Jn.copy(this),t),Math.round(Fe(Jn.r*255,0,255))*65536+Math.round(Fe(Jn.g*255,0,255))*256+Math.round(Fe(Jn.b*255,0,255))}getHexString(t=Gi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ie.workingColorSpace){Ie.workingToColorSpace(Jn.copy(this),e);let n=Jn.r,r=Jn.g,s=Jn.b,o=Math.max(n,r,s),a=Math.min(n,r,s),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=u<=.5?d/(o+a):d/(2-o-a),o){case n:l=(r-s)/d+(r<s?6:0);break;case r:l=(s-n)/d+2;break;case s:l=(n-r)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Ie.workingColorSpace){return Ie.workingToColorSpace(Jn.copy(this),e),t.r=Jn.r,t.g=Jn.g,t.b=Jn.b,t}getStyle(t=Gi){Ie.workingToColorSpace(Jn.copy(this),t);let e=Jn.r,n=Jn.g,r=Jn.b;return t!==Gi?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(t,e,n){return this.getHSL(Bs),this.setHSL(Bs.h+t,Bs.s+e,Bs.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Bs),t.getHSL(Zu);let n=Zp(Bs.h,Zu.h,e),r=Zp(Bs.s,Zu.s,e),s=Zp(Bs.l,Zu.l,e);return this.setHSL(n,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*r,this.g=s[1]*e+s[4]*n+s[7]*r,this.b=s[2]*e+s[5]*n+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Jn=new Ue;Ue.NAMES=Ev;var ec=class extends Wi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Hs,this.environmentIntensity=1,this.environmentRotation=new Hs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},gr=new At,os=new At,nm=new At,as=new At,ya=new At,Ma=new At,Lx=new At,im=new At,rm=new At,sm=new At,om=new Be,am=new Be,lm=new Be,Vs=class i{constructor(t=new At,e=new At,n=new At){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,r){r.subVectors(n,e),gr.subVectors(t,e),r.cross(gr);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,n,r,s){gr.subVectors(r,e),os.subVectors(n,e),nm.subVectors(t,e);let o=gr.dot(gr),a=gr.dot(os),l=gr.dot(nm),c=os.dot(os),u=os.dot(nm),d=o*c-a*a;if(d===0)return s.set(0,0,0),null;let h=1/d,f=(c*l-a*u)*h,p=(o*u-a*l)*h;return s.set(1-f-p,p,f)}static containsPoint(t,e,n,r){return this.getBarycoord(t,e,n,r,as)===null?!1:as.x>=0&&as.y>=0&&as.x+as.y<=1}static getInterpolation(t,e,n,r,s,o,a,l){return this.getBarycoord(t,e,n,r,as)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,as.x),l.addScaledVector(o,as.y),l.addScaledVector(a,as.z),l)}static getInterpolatedAttribute(t,e,n,r,s,o){return om.setScalar(0),am.setScalar(0),lm.setScalar(0),om.fromBufferAttribute(t,e),am.fromBufferAttribute(t,n),lm.fromBufferAttribute(t,r),o.setScalar(0),o.addScaledVector(om,s.x),o.addScaledVector(am,s.y),o.addScaledVector(lm,s.z),o}static isFrontFacing(t,e,n,r){return gr.subVectors(n,e),os.subVectors(t,e),gr.cross(os).dot(r)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,r){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,n,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gr.subVectors(this.c,this.b),os.subVectors(this.a,this.b),gr.cross(os).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,r,s){return i.getInterpolation(t,this.a,this.b,this.c,e,n,r,s)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,r=this.b,s=this.c,o,a;ya.subVectors(r,n),Ma.subVectors(s,n),im.subVectors(t,n);let l=ya.dot(im),c=Ma.dot(im);if(l<=0&&c<=0)return e.copy(n);rm.subVectors(t,r);let u=ya.dot(rm),d=Ma.dot(rm);if(u>=0&&d<=u)return e.copy(r);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),e.copy(n).addScaledVector(ya,o);sm.subVectors(t,s);let f=ya.dot(sm),p=Ma.dot(sm);if(p>=0&&f<=p)return e.copy(s);let x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(Ma,a);let g=u*p-f*d;if(g<=0&&d-u>=0&&f-p>=0)return Lx.subVectors(s,r),a=(d-u)/(d-u+(f-p)),e.copy(r).addScaledVector(Lx,a);let _=1/(g+x+h);return o=x*_,a=h*_,e.copy(n).addScaledVector(ya,o).addScaledVector(Ma,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ws=class{constructor(t=new At(1/0,1/0,1/0),e=new At(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(_r.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(_r.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=_r.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,_r):_r.fromBufferAttribute(s,o),_r.applyMatrix4(t.matrixWorld),this.expandByPoint(_r);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ju.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ju.copy(n.boundingBox)),Ju.applyMatrix4(t.matrixWorld),this.union(Ju)}let r=t.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,_r),_r.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Wl),Ku.subVectors(this.max,Wl),Sa.subVectors(t.a,Wl),ba.subVectors(t.b,Wl),wa.subVectors(t.c,Wl),ks.subVectors(ba,Sa),zs.subVectors(wa,ba),Co.subVectors(Sa,wa);let e=[0,-ks.z,ks.y,0,-zs.z,zs.y,0,-Co.z,Co.y,ks.z,0,-ks.x,zs.z,0,-zs.x,Co.z,0,-Co.x,-ks.y,ks.x,0,-zs.y,zs.x,0,-Co.y,Co.x,0];return!cm(e,Sa,ba,wa,Ku)||(e=[1,0,0,0,1,0,0,0,1],!cm(e,Sa,ba,wa,Ku))?!1:(ju.crossVectors(ks,zs),e=[ju.x,ju.y,ju.z],cm(e,Sa,ba,wa,Ku))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,_r).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(_r).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ls[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ls[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ls[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ls[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ls[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ls[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ls[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ls[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ls),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ls=[new At,new At,new At,new At,new At,new At,new At,new At],_r=new At,Ju=new Ws,Sa=new At,ba=new At,wa=new At,ks=new At,zs=new At,Co=new At,Wl=new At,Ku=new At,ju=new At,Ro=new At;function cm(i,t,e,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){Ro.fromArray(i,s);let a=r.x*Math.abs(Ro.x)+r.y*Math.abs(Ro.y)+r.z*Math.abs(Ro.z),l=t.dot(Ro),c=e.dot(Ro),u=n.dot(Ro);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var bn=new At,Qu=new Se,Fb=0,An=class extends Nr{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Fb++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=yv,this.updateRanges=[],this.gpuType=Mr,this.version=0,this._normalizationScale=t!==void 0?Jm(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[n+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Qu.fromBufferAttribute(this,e),Qu.applyMatrix3(t),this.setXY(e,Qu.x,Qu.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)bn.fromBufferAttribute(this,e),bn.applyMatrix3(t),this.setXYZ(e,bn.x,bn.y,bn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)bn.fromBufferAttribute(this,e),bn.applyMatrix4(t),this.setXYZ(e,bn.x,bn.y,bn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)bn.fromBufferAttribute(this,e),bn.applyNormalMatrix(t),this.setXYZ(e,bn.x,bn.y,bn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)bn.fromBufferAttribute(this,e),bn.transformDirection(t),this.setXYZ(e,bn.x,bn.y,bn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this}setXYZW(t,e,n,r,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),r=this._normalize(r),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):bb(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):wb(t,this.array)}};var nc=class extends An{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ic=class extends An{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ar=class extends An{constructor(t,e,n){super(new Float32Array(t),e,n)}},Ob=new Ws,Xl=new At,um=new At,Do=class{constructor(t=new At,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Ob.setFromPoints(t).getCenter(n);let r=0;for(let s=0,o=t.length;s<o;s++)r=Math.max(r,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xl.subVectors(t,this.center);let e=Xl.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),r=(n-this.radius)*.5;this.center.addScaledVector(Xl,r/n),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(um.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xl.copy(t.center).add(um)),this.expandByPoint(Xl.copy(t.center).sub(um))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ub=0,sr=new cn,hm=new Wi,Ta=new At,zi=new Ws,ql=new Ws,Dn=new At,vr=class i extends Nr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ub++}),this.uuid=yc(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(yb(t)?ic:nc)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new fe().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return sr.makeRotationFromQuaternion(t),this.applyMatrix4(sr),this}rotateX(t){return sr.makeRotationX(t),this.applyMatrix4(sr),this}rotateY(t){return sr.makeRotationY(t),this.applyMatrix4(sr),this}rotateZ(t){return sr.makeRotationZ(t),this.applyMatrix4(sr),this}translate(t,e,n){return sr.makeTranslation(t,e,n),this.applyMatrix4(sr),this}scale(t,e,n){return sr.makeScale(t,e,n),this.applyMatrix4(sr),this}lookAt(t){return hm.lookAt(t),hm.updateMatrix(),this.applyMatrix4(hm.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ta).negate(),this.translate(Ta.x,Ta.y,Ta.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let r=0,s=t.length;r<s;r++){let o=t[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ar(n,3))}else{let n=Math.min(t.length,e.count);for(let r=0;r<n;r++){let s=t[r];e.setXYZ(r,s.x,s.y,s.z||0)}t.length>e.count&&le("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ws);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ce("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new At(-1/0,-1/0,-1/0),new At(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){let s=e[n];zi.setFromBufferAttribute(s),this.morphTargetsRelative?(Dn.addVectors(this.boundingBox.min,zi.min),this.boundingBox.expandByPoint(Dn),Dn.addVectors(this.boundingBox.max,zi.max),this.boundingBox.expandByPoint(Dn)):(this.boundingBox.expandByPoint(zi.min),this.boundingBox.expandByPoint(zi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ce('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Do);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ce("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new At,1/0);return}if(t){let n=this.boundingSphere.center;if(zi.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){let a=e[s];ql.setFromBufferAttribute(a),this.morphTargetsRelative?(Dn.addVectors(zi.min,ql.min),zi.expandByPoint(Dn),Dn.addVectors(zi.max,ql.max),zi.expandByPoint(Dn)):(zi.expandByPoint(ql.min),zi.expandByPoint(ql.max))}zi.getCenter(n);let r=0;for(let s=0,o=t.count;s<o;s++)Dn.fromBufferAttribute(t,s),r=Math.max(r,n.distanceToSquared(Dn));if(e)for(let s=0,o=e.length;s<o;s++){let a=e[s],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Dn.fromBufferAttribute(a,c),l&&(Ta.fromBufferAttribute(t,c),Dn.add(Ta)),r=Math.max(r,n.distanceToSquared(Dn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ce('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ce("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,r=e.normal,s=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new An(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let A=0;A<n.count;A++)a[A]=new At,l[A]=new At;let u=new At,d=new At,h=new At,f=new Se,p=new Se,x=new Se,g=new At,_=new At;function S(A,T,L){c[A]=c[T]=c[L]=1,u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,T),h.fromBufferAttribute(n,L),f.fromBufferAttribute(s,A),p.fromBufferAttribute(s,T),x.fromBufferAttribute(s,L),d.sub(u),h.sub(u),p.sub(f),x.sub(f);let O=1/(p.x*x.y-x.x*p.y);isFinite(O)&&(g.copy(d).multiplyScalar(x.y).addScaledVector(h,-p.y).multiplyScalar(O),_.copy(h).multiplyScalar(p.x).addScaledVector(d,-x.x).multiplyScalar(O),a[A].add(g),a[T].add(g),a[L].add(g),l[A].add(_),l[T].add(_),l[L].add(_))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let A=0,T=w.length;A<T;++A){let L=w[A],O=L.start,Y=L.count;for(let F=O,H=O+Y;F<H;F+=3)S(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let v=new At,y=new At,b=new At,m=new At;function M(A){b.fromBufferAttribute(r,A),m.copy(b);let T=a[A];v.copy(T),v.sub(b.multiplyScalar(b.dot(T))).normalize(),y.crossVectors(m,T);let O=y.dot(l[A])<0?-1:1;o.setXYZW(A,v.x,v.y,v.z,O)}for(let A=0,T=n.count;A<T;++A)c[A]&&M(A);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new An(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);let r=new At,s=new At,o=new At,a=new At,l=new At,c=new At,u=new At,d=new At;if(t)for(let h=0,f=t.count;h<f;h+=3){let p=t.getX(h+0),x=t.getX(h+1),g=t.getX(h+2);r.fromBufferAttribute(e,p),s.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),u.subVectors(o,s),d.subVectors(r,s),u.cross(d),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(u),l.add(u),c.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,f=e.count;h<f;h+=3)r.fromBufferAttribute(e,h+0),s.fromBufferAttribute(e,h+1),o.fromBufferAttribute(e,h+2),u.subVectors(o,s),d.subVectors(r,s),u.cross(d),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Dn.fromBufferAttribute(t,e),Dn.normalize(),t.setXYZ(e,Dn.x,Dn.y,Dn.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,d=a.normalized,h=new c.constructor(l.length*u),f=0,p=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?f=l[x]*a.data.stride+a.offset:f=l[x]*u;for(let _=0;_<u;_++)h[p++]=c[f++]}return new An(h,u,d)}if(this.index===null)return le("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=t(l,n);e.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=t(h,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(t.data))}u.length>0&&(r[l]=u,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let r=t.attributes;for(let c in r){let u=r[c];this.setAttribute(c,u.clone(e))}let s=t.morphAttributes;for(let c in s){let u=[],d=s[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var fm=new At,Bb=new At,kb=new fe,xr=class{constructor(t=new At(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,r){return this.normal.set(t,e,n),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let r=fm.subVectors(n,e).cross(Bb.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let r=t.delta(fm),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/s;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(r,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||kb.getNormalMatrix(t),r=this.coplanarPoint(fm).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},zb=0,Xs=class extends Nr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zb++}),this.uuid=yc(),this.name="",this.type="Material",this.blending=ka,this.side=Zs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Em,this.blendDst=za,this.blendEquation=ds,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ue(0,0,0),this.blendAlpha=0,this.depthFunc=Pa,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pv,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gh,this.stencilZFail=gh,this.stencilZPass=gh,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){le(`Material: parameter '${e}' has value of undefined.`);continue}let r=this[e];if(r===void 0){le(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(e){let s=r(t.textures),o=r(t.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ue().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new xr().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Se().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Se().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let r=e.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var cs=new At,dm=new At,th=new At,eh=new At,rc=class{constructor(t=new At,e=new At(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,cs)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=cs.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(cs.copy(this.origin).addScaledVector(this.direction,e),cs.distanceToSquared(t))}distanceSqToSegment(t,e,n,r){dm.copy(t).add(e).multiplyScalar(.5),th.copy(e).sub(t).normalize(),eh.copy(this.origin).sub(dm);let s=t.distanceTo(e)*.5,o=-this.direction.dot(th),a=eh.dot(this.direction),l=-eh.dot(th),c=eh.lengthSq(),u=Math.abs(1-o*o),d,h,f,p;if(u>0)if(d=o*l-a,h=o*a-l,p=s*u,d>=0)if(h>=-p)if(h<=p){let x=1/u;d*=x,h*=x,f=d*(d+o*h+2*a)+h*(o*d+h+2*l)+c}else h=s,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h=-s,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h<=-p?(d=Math.max(0,-(-o*s+a)),h=d>0?-s:Math.min(Math.max(-s,-l),s),f=-d*d+h*(h+2*l)+c):h<=p?(d=0,h=Math.min(Math.max(-s,-l),s),f=h*(h+2*l)+c):(d=Math.max(0,-(o*s+a)),h=d>0?s:Math.min(Math.max(-s,-l),s),f=-d*d+h*(h+2*l)+c);else h=o>0?-s:s,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),r&&r.copy(dm).addScaledVector(th,h),f}intersectSphere(t,e){if(t.radius<0)return null;cs.subVectors(t.center,this.origin);let n=cs.dot(this.direction),r=cs.dot(cs)-n*n,s=t.radius*t.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,r,s,o,a,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,r=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,r=(t.min.x-h.x)*c),u>=0?(s=(t.min.y-h.y)*u,o=(t.max.y-h.y)*u):(s=(t.max.y-h.y)*u,o=(t.min.y-h.y)*u),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),d>=0?(a=(t.min.z-h.z)*d,l=(t.max.z-h.z)*d):(a=(t.max.z-h.z)*d,l=(t.min.z-h.z)*d),n>l||a>r)||((a>n||n!==n)&&(n=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,e)}intersectsBox(t){return this.intersectBox(t,cs)!==null}intersectTriangle(t,e,n,r,s){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,d=t.x-o.x,h=t.y-o.y,f=t.z-o.z,p=e.x-o.x,x=e.y-o.y,g=e.z-o.z,_=n.x-o.x,S=n.y-o.y,w=n.z-o.z,v=Math.abs(l),y=Math.abs(c),b=Math.abs(u),m,M,A,T,L,O,Y,F,H,W,z,et;if(v>=y&&v>=b?(A=l,O=d,H=p,et=_,l>=0?(m=c,M=u,T=h,L=f,Y=x,F=g,W=S,z=w):(m=u,M=c,T=f,L=h,Y=g,F=x,W=w,z=S)):y>=b?(A=c,O=h,H=x,et=S,c>=0?(m=u,M=l,T=f,L=d,Y=g,F=p,W=w,z=_):(m=l,M=u,T=d,L=f,Y=p,F=g,W=_,z=w)):(A=u,O=f,H=g,et=w,u>=0?(m=l,M=c,T=d,L=h,Y=p,F=x,W=_,z=S):(m=c,M=l,T=h,L=d,Y=x,F=p,W=S,z=_)),A===0)return null;let J=m/A,D=M/A,rt=1/A,it=T-J*O,ft=L-D*O,G=Y-J*H,xt=F-D*H,dt=W-J*et,Nt=z-D*et,Rt=dt*xt-Nt*G,Gt=it*Nt-ft*dt,$t=G*ft-xt*it;if(r){if(Rt<0||Gt<0||$t<0)return null}else if((Rt<0||Gt<0||$t<0)&&(Rt>0||Gt>0||$t>0))return null;let zt=Rt+Gt+$t;if(zt===0)return null;let E=rt*(Rt*O+Gt*H+$t*et);return(zt>0?E<0:E>0)?null:this.at(E/zt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ih=class extends Xs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Hs,this.combine=Am,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Dx=new cn,Po=new rc,nh=new Do,Nx=new At,ih=new At,rh=new At,sh=new At,pm=new At,oh=new At,Fx=new At,ah=new At,lr=class extends Wi{constructor(t=new vr,e=new Ih){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(r,t);let a=this.morphTargetInfluences;if(s&&a){oh.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let u=a[l],d=s[l];u!==0&&(pm.fromBufferAttribute(d,t),o?oh.addScaledVector(pm,u):oh.addScaledVector(pm.sub(e),u))}e.add(oh)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),nh.copy(n.boundingSphere),nh.applyMatrix4(s),Po.copy(t.ray).recast(t.near),!(nh.containsPoint(Po.origin)===!1&&(Po.intersectSphere(nh,Nx)===null||Po.origin.distanceToSquared(Nx)>(t.far-t.near)**2))&&(Dx.copy(s).invert(),Po.copy(t.ray).applyMatrix4(Dx),!(n.boundingBox!==null&&Po.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Po)))}_computeIntersections(t,e,n){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,d=s.attributes.normal,h=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=h.length;p<x;p++){let g=h[p],_=o[g.materialIndex],S=Math.max(g.start,f.start),w=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let v=S,y=w;v<y;v+=3){let b=a.getX(v),m=a.getX(v+1),M=a.getX(v+2);r=lh(this,_,t,n,c,u,d,b,m,M),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let p=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let g=p,_=x;g<_;g+=3){let S=a.getX(g),w=a.getX(g+1),v=a.getX(g+2);r=lh(this,o,t,n,c,u,d,S,w,v),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=h.length;p<x;p++){let g=h[p],_=o[g.materialIndex],S=Math.max(g.start,f.start),w=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=S,y=w;v<y;v+=3){let b=v,m=v+1,M=v+2;r=lh(this,_,t,n,c,u,d,b,m,M),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{let p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,_=x;g<_;g+=3){let S=g,w=g+1,v=g+2;r=lh(this,o,t,n,c,u,d,S,w,v),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}}};function Gb(i,t,e,n,r,s,o,a){let l;if(t.side===di?l=n.intersectTriangle(o,s,r,!0,a):l=n.intersectTriangle(r,s,o,t.side===Zs,a),l===null)return null;ah.copy(a),ah.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ah);return c<e.near||c>e.far?null:{distance:c,point:ah.clone(),object:i}}function lh(i,t,e,n,r,s,o,a,l,c){i.getVertexPosition(a,ih),i.getVertexPosition(l,rh),i.getVertexPosition(c,sh);let u=Gb(i,t,e,n,ih,rh,sh,Fx);if(u){let d=new At;Vs.getBarycoord(Fx,ih,rh,sh,d),r&&(u.uv=Vs.getInterpolatedAttribute(r,a,l,c,d,new Se)),s&&(u.uv1=Vs.getInterpolatedAttribute(s,a,l,c,d,new Se)),o&&(u.normal=Vs.getInterpolatedAttribute(o,a,l,c,d,new At),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new At,materialIndex:0};Vs.getNormal(ih,rh,sh,h.normal),u.face=h,u.barycoord=d}return u}var Lh=class extends fi{constructor(t=null,e=1,n=1,r,s,o,a,l,c=Nn,u=Nn,d,h){super(null,o,a,l,c,u,r,s,d,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Io=new Do,Vb=new Se(.5,.5),ch=new At,No=class{constructor(t=new xr,e=new xr,n=new xr,r=new xr,s=new xr,o=new xr){this.planes=[t,e,n,r,s,o]}set(t,e,n,r,s,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=or,n=!1){let r=this.planes,s=t.elements,o=s[0],a=s[1],l=s[2],c=s[3],u=s[4],d=s[5],h=s[6],f=s[7],p=s[8],x=s[9],g=s[10],_=s[11],S=s[12],w=s[13],v=s[14],y=s[15];if(r[0].setComponents(c-o,f-u,_-p,y-S).normalize(),r[1].setComponents(c+o,f+u,_+p,y+S).normalize(),r[2].setComponents(c+a,f+d,_+x,y+w).normalize(),r[3].setComponents(c-a,f-d,_-x,y-w).normalize(),n)r[4].setComponents(l,h,g,v).normalize(),r[5].setComponents(c-l,f-h,_-g,y-v).normalize();else if(r[4].setComponents(c-l,f-h,_-g,y-v).normalize(),e===or)r[5].setComponents(c+l,f+h,_+g,y+v).normalize();else if(e===Kl)r[5].setComponents(l,h,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Io.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Io.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Io)}intersectsSprite(t){Io.center.set(0,0,0);let e=Vb.distanceTo(t.center);return Io.radius=.7071067811865476+e,Io.applyMatrix4(t.matrixWorld),this.intersectsSphere(Io)}intersectsSphere(t){let e=this.planes,n=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let r=e[n];if(ch.x=r.normal.x>0?t.max.x:t.min.x,ch.y=r.normal.y>0?t.max.y:t.min.y,ch.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(ch)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ox=new cn,Dh=class i{constructor(){this.coordinateSystem=or,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let r=0;r<e.length;r++){let s=e[r];Ox.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[r]===void 0&&(n[r]=new No),n[r].setFromProjectionMatrix(Ox,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let r=0;r<t._count;r++)e[r]===void 0&&(e[r]=new No),e[r].copy(n[r]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Nh=class extends Xs{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ux=new cn,vm=new rc,uh=new Do,hh=new At,sc=class extends Wi{constructor(t=new vr,e=new Nh){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),uh.copy(n.boundingSphere),uh.applyMatrix4(r),uh.radius+=s,t.ray.intersectsSphere(uh)===!1)return;Ux.copy(r).invert(),vm.copy(t.ray).applyMatrix4(Ux);let a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,d=n.attributes.position;if(c!==null){let h=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=h,x=f;p<x;p++){let g=c.getX(p);hh.fromBufferAttribute(d,g),Bx(hh,g,l,r,t,e,this)}}else{let h=Math.max(0,o.start),f=Math.min(d.count,o.start+o.count);for(let p=h,x=f;p<x;p++)hh.fromBufferAttribute(d,p),Bx(hh,p,l,r,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let r=e[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}};function Bx(i,t,e,n,r,s,o){let a=vm.distanceSqToPoint(i);if(a<e){let l=new At;vm.closestPointToPoint(i,l),l.applyMatrix4(n);let c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var oc=class extends fi{constructor(t=[],e=Uo,n,r,s,o,a,l,c,u){super(t,e,n,r,s,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Na=class extends fi{constructor(t,e,n,r,s,o,a,l,c){super(t,e,n,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var fs=class extends fi{constructor(t,e,n=yr,r,s,o,a=Nn,l=Nn,c,u=hs,d=1){if(u!==hs&&u!==ms)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:d};super(h,r,s,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new La(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ac=class extends fs{constructor(t,e=yr,n=Uo,r,s,o=Nn,a=Nn,l,c=hs){let u={width:t,height:t,depth:1},d=[u,u,u,u,u,u];super(t,t,e,n,r,s,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},lc=class extends fi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Fa=class i extends vr{constructor(t=1,e=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],u=[],d=[],h=0,f=0;p("z","y","x",-1,-1,n,e,t,o,s,0),p("z","y","x",1,-1,n,e,-t,o,s,1),p("x","z","y",1,1,t,n,e,r,o,2),p("x","z","y",1,-1,t,n,-e,r,o,3),p("x","y","z",1,-1,t,e,n,r,s,4),p("x","y","z",-1,-1,t,e,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new ar(c,3)),this.setAttribute("normal",new ar(u,3)),this.setAttribute("uv",new ar(d,2));function p(x,g,_,S,w,v,y,b,m,M,A){let T=v/m,L=y/M,O=v/2,Y=y/2,F=b/2,H=m+1,W=M+1,z=0,et=0,J=new At;for(let D=0;D<W;D++){let rt=D*L-Y;for(let it=0;it<H;it++){let ft=it*T-O;J[x]=ft*S,J[g]=rt*w,J[_]=F,c.push(J.x,J.y,J.z),J[x]=0,J[g]=0,J[_]=b>0?1:-1,u.push(J.x,J.y,J.z),d.push(it/m),d.push(1-D/M),z+=1}}for(let D=0;D<M;D++)for(let rt=0;rt<m;rt++){let it=h+rt+H*D,ft=h+rt+H*(D+1),G=h+(rt+1)+H*(D+1),xt=h+(rt+1)+H*D;l.push(it,ft,xt),l.push(ft,G,xt),et+=6}a.addGroup(f,et,A),f+=et,h+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Fo=class i extends vr{constructor(t=1,e=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:r};let s=t/2,o=e/2,a=Math.floor(n),l=Math.floor(r),c=a+1,u=l+1,d=t/a,h=e/l,f=[],p=[],x=[],g=[];for(let _=0;_<u;_++){let S=_*h-o;for(let w=0;w<c;w++){let v=w*d-s;p.push(v,-S,0),x.push(0,0,1),g.push(w/a),g.push(1-_/l)}}for(let _=0;_<l;_++)for(let S=0;S<a;S++){let w=S+c*_,v=S+c*(_+1),y=S+1+c*(_+1),b=S+1+c*_;f.push(w,v,b),f.push(v,y,b)}this.setIndex(f),this.setAttribute("position",new ar(p,3)),this.setAttribute("normal",new ar(x,3)),this.setAttribute("uv",new ar(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};function ko(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let r=i[e][n];if(kx(r))r.isRenderTargetTexture?(le("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=r.clone();else if(Array.isArray(r))if(kx(r[0])){let s=[];for(let o=0,a=r.length;o<a;o++)s[o]=r[o].clone();t[e][n]=s}else t[e][n]=r.slice();else t[e][n]=r}}return t}function Kn(i){let t={};for(let e=0;e<i.length;e++){let n=ko(i[e]);for(let r in n)t[r]=n[r]}return t}function kx(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Hb(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Km(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ie.workingColorSpace}var Av={clone:ko,merge:Kn},Wb=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xb=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Xi=class extends Xs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wb,this.fragmentShader=Xb,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ko(t.uniforms),this.uniformsGroups=Hb(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?e.uniforms[r]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[r]={type:"m4",value:o.toArray()}:e.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let r=t.uniforms[n];switch(this.uniforms[n]={},r.type){case"t":this.uniforms[n].value=e[r.value]||null;break;case"c":this.uniforms[n].value=new Ue().setHex(r.value);break;case"v2":this.uniforms[n].value=new Se().fromArray(r.value);break;case"v3":this.uniforms[n].value=new At().fromArray(r.value);break;case"v4":this.uniforms[n].value=new Be().fromArray(r.value);break;case"m3":this.uniforms[n].value=new fe().fromArray(r.value);break;case"m4":this.uniforms[n].value=new cn().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Fh=class extends Xi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Oh=class extends Xs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=fv,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Uh=class extends Xs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ea(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function fh(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var qs=class{constructor(t,e,n,r){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,r=e[n],s=e[n-1];n:{t:{let o;e:{i:if(!(t<r)){for(let a=n+2;;){if(r===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=r,r=e[++n],t<r)break t}o=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(n=2,s=a);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(r=s,s=e[--n-1],t>=s)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(r=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,t,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=t*r;for(let o=0;o!==r;++o)e[o]=n[s+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Bh=class extends qs{constructor(t,e,n,r){super(t,e,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gm,endingEnd:gm}}intervalChanged_(t,e,n){let r=this.parameterPositions,s=t-2,o=t+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case _m:s=t,a=2*e-n;break;case xm:s=r.length-2,a=e+r[s]-r[s+1];break;default:s=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case _m:o=t,l=2*n-e;break;case xm:o=1,l=n+r[1]-r[0];break;default:o=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(t,e,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,p=(n-e)/(r-e),x=p*p,g=x*p,_=-h*g+2*h*x-h*p,S=(1+h)*g+(-1.5-2*h)*x+(-.5+h)*p+1,w=(-1-f)*g+(1.5+f)*x+.5*p,v=f*g-f*x;for(let y=0;y!==a;++y)s[y]=_*o[u+y]+S*o[c+y]+w*o[l+y]+v*o[d+y];return s}},kh=class extends qs{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t,e,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(n-e)/(r-e),d=1-u;for(let h=0;h!==a;++h)s[h]=o[c+h]*d+o[l+h]*u;return s}},zh=class extends qs{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t){return this.copySampleValue_(t-1)}},Gh=class extends qs{interpolate_(t,e,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this.inTangents,d=this.outTangents;if(!u||!d){let p=(n-e)/(r-e),x=1-p;for(let g=0;g!==a;++g)s[g]=o[c+g]*x+o[l+g]*p;return s}let h=a*2,f=t-1;for(let p=0;p!==a;++p){let x=o[c+p],g=o[l+p],_=f*h+p*2,S=d[_],w=d[_+1],v=t*h+p*2,y=u[v],b=u[v+1],m=Yb(n,e,S,y,r);s[p]=Cv(m,x,w,b,g)}return s}};function Cv(i,t,e,n,r){let s=1-i;return s*s*s*t+3*s*s*i*e+3*s*i*i*n+i*i*i*r}function qb(i,t,e,n,r){let s=1-i;return 3*s*s*(e-t)+6*s*i*(n-e)+3*i*i*(r-n)}function Yb(i,t,e,n,r){let s=(i-t)/(r-t);for(let o=0;o<8;o++){let a=Cv(s,t,e,n,r)-i;if(Math.abs(a)<1e-10)break;let l=qb(s,t,e,n,r);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-a/l))}return s}var qi=class{constructor(t,e,n,r){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ea(e,this.TimeBufferType),this.values=Ea(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ea(t.times,Array),values:Ea(t.values,Array)};let r=t.getInterpolation();r!==t.DefaultInterpolation&&(n.interpolation=r),fh(t.settings)&&(n.settings={inTangents:Ea(t.settings.inTangents,Array),outTangents:Ea(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new zh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new kh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Bh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Gh(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case $l:e=this.InterpolantFactoryMethodDiscrete;break;case Eh:e=this.InterpolantFactoryMethodLinear;break;case mh:e=this.InterpolantFactoryMethodSmooth;break;case mm:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return le("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $l;case this.InterpolantFactoryMethodLinear:return Eh;case this.InterpolantFactoryMethodSmooth:return mh;case this.InterpolantFactoryMethodBezier:return mm}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,r=e.length;n!==r;++n)e[n]+=t;fh(this.settings)&&(zx(this.settings.inTangents,t),zx(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,r=e.length;n!==r;++n)e[n]*=t;fh(this.settings)&&(Gx(this.settings.inTangents,t),Gx(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,r=n.length,s=0,o=r-1;for(;s!==r&&n[s]<t;)++s;for(;o!==-1&&n[o]>e;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ce("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,r=this.values,s=n.length;s===0&&(ce("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){ce("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){ce("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(r!==void 0&&Mb(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){ce("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===mh,s=t.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(r)l=!0;else{let d=a*n,h=d-n,f=d+n;for(let p=0;p!==n;++p){let x=e[d+p];if(x!==e[h+p]||x!==e[f+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*n,h=o*n;for(let f=0;f!==n;++f)e[h+f]=e[d+f]}++o}}if(s>0){t[o]=t[s];for(let a=s*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,r=new n(this.name,t,e);return r.createInterpolant=this.createInterpolant,fh(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function zx(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Gx(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}qi.prototype.ValueTypeName="";qi.prototype.TimeBufferType=Float32Array;qi.prototype.ValueBufferType=Float32Array;qi.prototype.DefaultInterpolation=Eh;var Ys=class extends qi{constructor(t,e,n){super(t,e,n)}};Ys.prototype.ValueTypeName="bool";Ys.prototype.ValueBufferType=Array;Ys.prototype.DefaultInterpolation=$l;Ys.prototype.InterpolantFactoryMethodLinear=void 0;Ys.prototype.InterpolantFactoryMethodSmooth=void 0;var Vh=class extends qi{constructor(t,e,n,r){super(t,e,n,r)}};Vh.prototype.ValueTypeName="color";var Hh=class extends qi{constructor(t,e,n,r){super(t,e,n,r)}};Hh.prototype.ValueTypeName="number";var Wh=class extends qs{constructor(t,e,n,r){super(t,e,n,r)}interpolate_(t,e,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(r-e),c=t*a;for(let u=c+a;c!==u;c+=4)Fr.slerpFlat(s,0,o,c-a,o,c,l);return s}},cc=class extends qi{constructor(t,e,n,r){super(t,e,n,r)}InterpolantFactoryMethodLinear(t){return new Wh(this.times,this.values,this.getValueSize(),t)}};cc.prototype.ValueTypeName="quaternion";cc.prototype.InterpolantFactoryMethodSmooth=void 0;var $s=class extends qi{constructor(t,e,n){super(t,e,n)}};$s.prototype.ValueTypeName="string";$s.prototype.ValueBufferType=Array;$s.prototype.DefaultInterpolation=$l;$s.prototype.InterpolantFactoryMethodLinear=void 0;$s.prototype.InterpolantFactoryMethodSmooth=void 0;var Xh=class extends qi{constructor(t,e,n,r){super(t,e,n,r)}};Xh.prototype.ValueTypeName="vector";var qh=class{constructor(t,e,n){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,s===!1&&r.onStart!==void 0&&r.onStart(u,o,a),s=!0},this.itemEnd=function(u){o++,r.onProgress!==void 0&&r.onProgress(u,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(u){r.onError!==void 0&&r.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Rv=new qh,Yh=class{constructor(t){this.manager=t!==void 0?t:Rv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(r,s){n.load(t,r,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Yh.DEFAULT_MATERIAL_NAME="__DEFAULT";var dh=new At,ph=new Fr,Lr=new At,uc=class extends Wi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new cn,this.projectionMatrix=new cn,this.projectionMatrixInverse=new cn,this.coordinateSystem=or,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(dh,ph,Lr),Lr.x===1&&Lr.y===1&&Lr.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dh,ph,Lr.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(dh,ph,Lr),Lr.x===1&&Lr.y===1&&Lr.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(dh,ph,Lr.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Gs=new At,Vx=new Se,Hx=new Se,Vi=class extends uc{constructor(t=50,e=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ah*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($p*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ah*2*Math.atan(Math.tan($p*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Gs.x,Gs.y).multiplyScalar(-t/Gs.z),Gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Gs.x,Gs.y).multiplyScalar(-t/Gs.z)}getViewSize(t,e){return this.getViewBounds(t,Vx,Hx),e.subVectors(Hx,Vx)}setViewOffset(t,e,n,r,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($p*.5*this.fov)/this.zoom,n=2*e,r=this.aspect*n,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,e-=o.offsetY*n/c,r*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Oa=class extends uc{constructor(t=-1,e=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-t,o=n+t,a=r+e,l=r-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Aa=-90,Ca=1,Ua=class extends Wi{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Vi(Aa,Ca,t,e);r.layers=this.layers,this.add(r);let s=new Vi(Aa,Ca,t,e);s.layers=this.layers,this.add(s);let o=new Vi(Aa,Ca,t,e);o.layers=this.layers,this.add(o);let a=new Vi(Aa,Ca,t,e);a.layers=this.layers,this.add(a);let l=new Vi(Aa,Ca,t,e);l.layers=this.layers,this.add(l);let c=new Vi(Aa,Ca,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,r,s,o,a,l]=e;for(let c of e)this.remove(c);if(t===or)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Kl)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,u]=this.children,d=t.getRenderTarget(),h=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(n,1,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,r),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(d,h,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},$h=class extends Vi{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var jm="\\[\\]\\.:\\/",$b=new RegExp("["+jm+"]","g"),Qm="[^"+jm+"]",Zb="[^"+jm.replace("\\.","")+"]",Jb=/((?:WC+[\/:])*)/.source.replace("WC",Qm),Kb=/(WCOD+)?/.source.replace("WCOD",Zb),jb=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qm),Qb=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qm),tw=new RegExp("^"+Jb+Kb+jb+Qb+"$"),ew=["material","materials","bones","map"],ym=class{constructor(t,e,n){let r=n||en.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,r)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},en=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace($b,"")}static parseTrackName(t){let e=tw.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);ew.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},r=n(t.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)t[e++]=n[r]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,r=e.propertyName,s=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){le("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){ce("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ce("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ce("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ce("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ce("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){ce("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){ce("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[r];if(o===void 0){let c=e.nodeName;ce("PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!t.geometry){ce("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ce("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};en.Composite=ym;en.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};en.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};en.prototype.GetterByBindingType=[en.prototype._getValue_direct,en.prototype._getValue_array,en.prototype._getValue_arrayElement,en.prototype._getValue_toArray];en.prototype.SetterByBindingTypeAndVersioning=[[en.prototype._setValue_direct,en.prototype._setValue_direct_setNeedsUpdate,en.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[en.prototype._setValue_array,en.prototype._setValue_array_setNeedsUpdate,en.prototype._setValue_array_setMatrixWorldNeedsUpdate],[en.prototype._setValue_arrayElement,en.prototype._setValue_arrayElement_setNeedsUpdate,en.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[en.prototype._setValue_fromArray,en.prototype._setValue_fromArray_setNeedsUpdate,en.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var dP=new Float32Array(1);var s0=class s0{constructor(t,e,n,r){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,r){let s=this.elements;return s[0]=t,s[2]=e,s[1]=n,s[3]=r,this}};s0.prototype.isMatrix2=!0;var Mm=s0;function t0(i,t,e,n){let r=nw(n);switch(e){case zm:return i*t;case Vm:return i*t/r.components*r.byteLength;case rf:return i*t/r.components*r.byteLength;case Js:return i*t*2/r.components*r.byteLength;case sf:return i*t*2/r.components*r.byteLength;case Gm:return i*t*3/r.components*r.byteLength;case br:return i*t*4/r.components*r.byteLength;case of:return i*t*4/r.components*r.byteLength;case pc:case mc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case gc:case _c:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case lf:case uf:return Math.max(i,16)*Math.max(t,8)/4;case af:case cf:return Math.max(i,8)*Math.max(t,8)/2;case hf:case ff:case pf:case mf:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case df:case xc:case gf:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case _f:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xf:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case vf:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case yf:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Mf:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Sf:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case bf:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case wf:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Tf:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ef:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Af:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Cf:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Rf:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Pf:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case If:case Lf:case Df:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Nf:case Ff:return Math.ceil(i/4)*Math.ceil(t/4)*8;case vc:case Of:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function nw(i){switch(i){case Yi:case Om:return{byteLength:1,components:1};case Va:case Um:case Sr:return{byteLength:2,components:1};case ef:case nf:return{byteLength:2,components:4};case yr:case tf:case Mr:return{byteLength:4,components:1};case Bm:case km:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?le("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Kv(){let i=null,t=!1,e=null,n=null;function r(s,o){n=i.requestAnimationFrame(r),e(s,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(r),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function rw(i){let t=new WeakMap;function e(a,l){let c=a.array,u=a.usage,d=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,l,c){let u=l.array,d=l.updateRanges;if(i.bindBuffer(c,a),d.length===0)i.bufferSubData(c,0,u);else{d.sort((f,p)=>f.start-p.start);let h=0;for(let f=1;f<d.length;f++){let p=d[h],x=d[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++h,d[h]=x)}d.length=h+1;for(let f=0,p=d.length;f<p;f++){let x=d[f];i.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var sw=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ow=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,aw=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,lw=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cw=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,uw=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,hw=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,fw=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,dw=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,pw=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,mw=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,gw=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_w=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,xw=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,vw=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,yw=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Mw=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sw=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bw=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ww=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Tw=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ew=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Aw=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Cw=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Rw=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Pw=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Iw=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Lw=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dw=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Nw="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fw=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ow=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Uw=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Bw=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,kw=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,zw=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Gw=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vw=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hw=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ww=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Xw=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,qw=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yw=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,$w=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Zw=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Jw=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Kw=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jw=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qw=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tT=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,eT=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,nT=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,iT=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,rT=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,sT=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,oT=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,aT=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lT=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cT=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,uT=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,hT=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,fT=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,dT=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,pT=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mT=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,gT=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_T=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,xT=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vT=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yT=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,MT=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ST=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bT=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,wT=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,TT=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ET=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,AT=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,CT=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,RT=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,PT=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,IT=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,LT=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,DT=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,NT=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,FT=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,OT=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,UT=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,BT=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,kT=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,zT=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,GT=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,VT=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,HT=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,WT=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,XT=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,qT=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,YT=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,$T=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ZT=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,JT=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,KT=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,jT=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,QT=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,tE=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,eE=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,nE=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,iE=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,rE=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sE=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,oE=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,aE=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lE=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cE=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uE=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,hE=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,fE=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,dE=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,pE=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,mE=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gE=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_E=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xE=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,vE=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yE=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ME=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,SE=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,bE=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wE=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,TE=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,EE=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,AE=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,CE=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,RE=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,PE=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,IE=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,LE=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,DE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,NE=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,FE=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,OE=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,UE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xe={alphahash_fragment:sw,alphahash_pars_fragment:ow,alphamap_fragment:aw,alphamap_pars_fragment:lw,alphatest_fragment:cw,alphatest_pars_fragment:uw,aomap_fragment:hw,aomap_pars_fragment:fw,batching_pars_vertex:dw,batching_vertex:pw,begin_vertex:mw,beginnormal_vertex:gw,bsdfs:_w,iridescence_fragment:xw,bumpmap_pars_fragment:vw,clipping_planes_fragment:yw,clipping_planes_pars_fragment:Mw,clipping_planes_pars_vertex:Sw,clipping_planes_vertex:bw,color_fragment:ww,color_pars_fragment:Tw,color_pars_vertex:Ew,color_vertex:Aw,common:Cw,defaultnormal_vertex:Rw,displacementmap_pars_vertex:Pw,displacementmap_vertex:Iw,emissivemap_fragment:Lw,emissivemap_pars_fragment:Dw,colorspace_fragment:Nw,colorspace_pars_fragment:Fw,envmap_fragment:Ow,envmap_common_pars_fragment:Uw,envmap_pars_fragment:Bw,envmap_pars_vertex:kw,envmap_physical_pars_fragment:Jw,envmap_vertex:zw,fog_vertex:Gw,fog_pars_vertex:Vw,fog_fragment:Hw,fog_pars_fragment:Ww,gradientmap_pars_fragment:Xw,lightmap_pars_fragment:qw,lights_lambert_fragment:Yw,lights_lambert_pars_fragment:$w,lights_pars_begin:Zw,lights_toon_fragment:Kw,lights_toon_pars_fragment:jw,lights_phong_fragment:Qw,lights_phong_pars_fragment:tT,lights_physical_fragment:eT,lights_physical_pars_fragment:nT,lights_fragment_begin:iT,lights_fragment_maps:rT,lights_fragment_end:sT,lightprobes_pars_fragment:oT,logdepthbuf_fragment:aT,logdepthbuf_pars_fragment:lT,logdepthbuf_pars_vertex:cT,logdepthbuf_vertex:uT,map_fragment:hT,map_pars_fragment:fT,map_particle_fragment:dT,map_particle_pars_fragment:pT,metalnessmap_fragment:mT,metalnessmap_pars_fragment:gT,morphinstance_vertex:_T,morphcolor_vertex:xT,morphnormal_vertex:vT,morphtarget_pars_vertex:yT,morphtarget_vertex:MT,normal_fragment_begin:ST,normal_fragment_maps:bT,normal_pars_fragment:wT,normal_pars_vertex:TT,normal_vertex:ET,normalmap_pars_fragment:AT,clearcoat_normal_fragment_begin:CT,clearcoat_normal_fragment_maps:RT,clearcoat_pars_fragment:PT,iridescence_pars_fragment:IT,opaque_fragment:LT,packing:DT,premultiplied_alpha_fragment:NT,project_vertex:FT,dithering_fragment:OT,dithering_pars_fragment:UT,roughnessmap_fragment:BT,roughnessmap_pars_fragment:kT,shadowmap_pars_fragment:zT,shadowmap_pars_vertex:GT,shadowmap_vertex:VT,shadowmask_pars_fragment:HT,skinbase_vertex:WT,skinning_pars_vertex:XT,skinning_vertex:qT,skinnormal_vertex:YT,specularmap_fragment:$T,specularmap_pars_fragment:ZT,tonemapping_fragment:JT,tonemapping_pars_fragment:KT,transmission_fragment:jT,transmission_pars_fragment:QT,uv_pars_fragment:tE,uv_pars_vertex:eE,uv_vertex:nE,worldpos_vertex:iE,background_vert:rE,background_frag:sE,backgroundCube_vert:oE,backgroundCube_frag:aE,cube_vert:lE,cube_frag:cE,depth_vert:uE,depth_frag:hE,distance_vert:fE,distance_frag:dE,equirect_vert:pE,equirect_frag:mE,linedashed_vert:gE,linedashed_frag:_E,meshbasic_vert:xE,meshbasic_frag:vE,meshlambert_vert:yE,meshlambert_frag:ME,meshmatcap_vert:SE,meshmatcap_frag:bE,meshnormal_vert:wE,meshnormal_frag:TE,meshphong_vert:EE,meshphong_frag:AE,meshphysical_vert:CE,meshphysical_frag:RE,meshtoon_vert:PE,meshtoon_frag:IE,points_vert:LE,points_frag:DE,shadow_vert:NE,shadow_frag:FE,sprite_vert:OE,sprite_frag:UE},Zt={common:{diffuse:{value:new Ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new fe},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new fe}},envmap:{envMap:{value:null},envMapRotation:{value:new fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new fe},normalScale:{value:new Se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0},uvTransform:{value:new fe}},sprite:{diffuse:{value:new Ue(16777215)},opacity:{value:1},center:{value:new Se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new fe},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0}}},kr={basic:{uniforms:Kn([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.fog]),vertexShader:xe.meshbasic_vert,fragmentShader:xe.meshbasic_frag},lambert:{uniforms:Kn([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,Zt.lights,{emissive:{value:new Ue(0)},envMapIntensity:{value:1}}]),vertexShader:xe.meshlambert_vert,fragmentShader:xe.meshlambert_frag},phong:{uniforms:Kn([Zt.common,Zt.specularmap,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,Zt.lights,{emissive:{value:new Ue(0)},specular:{value:new Ue(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:xe.meshphong_vert,fragmentShader:xe.meshphong_frag},standard:{uniforms:Kn([Zt.common,Zt.envmap,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.roughnessmap,Zt.metalnessmap,Zt.fog,Zt.lights,{emissive:{value:new Ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:xe.meshphysical_vert,fragmentShader:xe.meshphysical_frag},toon:{uniforms:Kn([Zt.common,Zt.aomap,Zt.lightmap,Zt.emissivemap,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.gradientmap,Zt.fog,Zt.lights,{emissive:{value:new Ue(0)}}]),vertexShader:xe.meshtoon_vert,fragmentShader:xe.meshtoon_frag},matcap:{uniforms:Kn([Zt.common,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,Zt.fog,{matcap:{value:null}}]),vertexShader:xe.meshmatcap_vert,fragmentShader:xe.meshmatcap_frag},points:{uniforms:Kn([Zt.points,Zt.fog]),vertexShader:xe.points_vert,fragmentShader:xe.points_frag},dashed:{uniforms:Kn([Zt.common,Zt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:xe.linedashed_vert,fragmentShader:xe.linedashed_frag},depth:{uniforms:Kn([Zt.common,Zt.displacementmap]),vertexShader:xe.depth_vert,fragmentShader:xe.depth_frag},normal:{uniforms:Kn([Zt.common,Zt.bumpmap,Zt.normalmap,Zt.displacementmap,{opacity:{value:1}}]),vertexShader:xe.meshnormal_vert,fragmentShader:xe.meshnormal_frag},sprite:{uniforms:Kn([Zt.sprite,Zt.fog]),vertexShader:xe.sprite_vert,fragmentShader:xe.sprite_frag},background:{uniforms:{uvTransform:{value:new fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:xe.background_vert,fragmentShader:xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new fe}},vertexShader:xe.backgroundCube_vert,fragmentShader:xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:xe.cube_vert,fragmentShader:xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:xe.equirect_vert,fragmentShader:xe.equirect_frag},distance:{uniforms:Kn([Zt.common,Zt.displacementmap,{referencePosition:{value:new At},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:xe.distance_vert,fragmentShader:xe.distance_frag},shadow:{uniforms:Kn([Zt.lights,Zt.fog,{color:{value:new Ue(0)},opacity:{value:1}}]),vertexShader:xe.shadow_vert,fragmentShader:xe.shadow_frag}};kr.physical={uniforms:Kn([kr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new fe},clearcoatNormalScale:{value:new Se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new fe},sheen:{value:0},sheenColor:{value:new Ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new fe},transmissionSamplerSize:{value:new Se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new fe},attenuationDistance:{value:0},attenuationColor:{value:new Ue(0)},specularColor:{value:new Ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new fe},anisotropyVector:{value:new Se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new fe}}]),vertexShader:xe.meshphysical_vert,fragmentShader:xe.meshphysical_frag};var Uf={r:0,b:0,g:0},BE=new cn,jv=new fe;jv.set(-1,0,0,0,1,0,0,0,1);function kE(i,t,e,n,r,s){let o=new Ue(0),a=r===!0?0:1,l,c,u=null,d=0,h=null;function f(S){let w=S.isScene===!0?S.background:null;if(w&&w.isTexture){let v=S.backgroundBlurriness>0;w=t.get(w,v)}return w}function p(S){let w=!1,v=f(S);v===null?g(o,a):v&&v.isColor&&(g(v,1),w=!0);let y=i.xr.getEnvironmentBlendMode();y==="additive"?e.buffers.color.setClear(0,0,0,1,s):y==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(i.autoClear||w)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(S,w){let v=f(w);v&&v.isCubeTexture?(c===void 0&&(c=new lr(new Fa(1,1,1),new Xi({name:"BackgroundCubeMaterial",uniforms:ko(kr.backgroundCube.uniforms),vertexShader:kr.backgroundCube.vertexShader,fragmentShader:kr.backgroundCube.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,b,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(BE.makeRotationFromEuler(w.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(jv),c.material.toneMapped=Ie.getTransfer(v.colorSpace)!==Ge,(u!==v||d!==v.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,h=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new lr(new Fo(2,2),new Xi({name:"BackgroundMaterial",uniforms:ko(kr.background.uniforms),vertexShader:kr.background.vertexShader,fragmentShader:kr.background.fragmentShader,side:Zs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=Ie.getTransfer(v.colorSpace)!==Ge,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,h=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function g(S,w){S.getRGB(Uf,Km(i)),e.buffers.color.setClear(Uf.r,Uf.g,Uf.b,w,s)}function _(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,w=1){o.set(S),a=w,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(S){a=S,g(o,a)},render:p,addToRenderList:x,dispose:_}}function zE(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=h(null),s=r,o=!1;function a(L,O,Y,F,H){let W=!1,z=d(L,F,Y,O);s!==z&&(s=z,c(s.object)),W=f(L,F,Y,H),W&&p(L,F,Y,H),H!==null&&t.update(H,i.ELEMENT_ARRAY_BUFFER),(W||o)&&(o=!1,v(L,O,Y,F),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return i.createVertexArray()}function c(L){return i.bindVertexArray(L)}function u(L){return i.deleteVertexArray(L)}function d(L,O,Y,F){let H=F.wireframe===!0,W=n[O.id];W===void 0&&(W={},n[O.id]=W);let z=L.isInstancedMesh===!0?L.id:0,et=W[z];et===void 0&&(et={},W[z]=et);let J=et[Y.id];J===void 0&&(J={},et[Y.id]=J);let D=J[H];return D===void 0&&(D=h(l()),J[H]=D),D}function h(L){let O=[],Y=[],F=[];for(let H=0;H<e;H++)O[H]=0,Y[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:Y,attributeDivisors:F,object:L,attributes:{},index:null}}function f(L,O,Y,F){let H=s.attributes,W=O.attributes,z=0,et=Y.getAttributes();for(let J in et)if(et[J].location>=0){let rt=H[J],it=W[J];if(it===void 0&&(J==="instanceMatrix"&&L.instanceMatrix&&(it=L.instanceMatrix),J==="instanceColor"&&L.instanceColor&&(it=L.instanceColor)),rt===void 0||rt.attribute!==it||it&&rt.data!==it.data)return!0;z++}return s.attributesNum!==z||s.index!==F}function p(L,O,Y,F){let H={},W=O.attributes,z=0,et=Y.getAttributes();for(let J in et)if(et[J].location>=0){let rt=W[J];rt===void 0&&(J==="instanceMatrix"&&L.instanceMatrix&&(rt=L.instanceMatrix),J==="instanceColor"&&L.instanceColor&&(rt=L.instanceColor));let it={};it.attribute=rt,rt&&rt.data&&(it.data=rt.data),H[J]=it,z++}s.attributes=H,s.attributesNum=z,s.index=F}function x(){let L=s.newAttributes;for(let O=0,Y=L.length;O<Y;O++)L[O]=0}function g(L){_(L,0)}function _(L,O){let Y=s.newAttributes,F=s.enabledAttributes,H=s.attributeDivisors;Y[L]=1,F[L]===0&&(i.enableVertexAttribArray(L),F[L]=1),H[L]!==O&&(i.vertexAttribDivisor(L,O),H[L]=O)}function S(){let L=s.newAttributes,O=s.enabledAttributes;for(let Y=0,F=O.length;Y<F;Y++)O[Y]!==L[Y]&&(i.disableVertexAttribArray(Y),O[Y]=0)}function w(L,O,Y,F,H,W,z){z===!0?i.vertexAttribIPointer(L,O,Y,H,W):i.vertexAttribPointer(L,O,Y,F,H,W)}function v(L,O,Y,F){x();let H=F.attributes,W=Y.getAttributes(),z=O.defaultAttributeValues;for(let et in W){let J=W[et];if(J.location>=0){let D=H[et];if(D===void 0&&(et==="instanceMatrix"&&L.instanceMatrix&&(D=L.instanceMatrix),et==="instanceColor"&&L.instanceColor&&(D=L.instanceColor)),D!==void 0){let rt=D.normalized,it=D.itemSize,ft=t.get(D);if(ft===void 0)continue;let G=ft.buffer,xt=ft.type,dt=ft.bytesPerElement,Nt=xt===i.INT||xt===i.UNSIGNED_INT||D.gpuType===tf;if(D.isInterleavedBufferAttribute){let Rt=D.data,Gt=Rt.isInterleavedBuffer===!0?Rt.stride:Rt.itemSize,$t=D.offset;if(Rt.isInstancedInterleavedBuffer||Rt.isInstancedBufferAttribute){for(let zt=0;zt<J.locationSize;zt++)_(J.location+zt,Rt.meshPerAttribute);L.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Rt.meshPerAttribute*Rt.count)}else for(let zt=0;zt<J.locationSize;zt++)g(J.location+zt);i.bindBuffer(i.ARRAY_BUFFER,G);for(let zt=0;zt<J.locationSize;zt++)w(J.location+zt,it/J.locationSize,xt,rt,Gt*dt,($t+it/J.locationSize*zt)*dt,Nt)}else{if(D.isInstancedBufferAttribute){for(let Rt=0;Rt<J.locationSize;Rt++)_(J.location+Rt,D.meshPerAttribute);L.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=D.meshPerAttribute*D.count)}else for(let Rt=0;Rt<J.locationSize;Rt++)g(J.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,G);for(let Rt=0;Rt<J.locationSize;Rt++)w(J.location+Rt,it/J.locationSize,xt,rt,it*dt,it/J.locationSize*Rt*dt,Nt)}}else if(z!==void 0){let rt=z[et];if(rt!==void 0)switch(rt.length){case 2:i.vertexAttrib2fv(J.location,rt);break;case 3:i.vertexAttrib3fv(J.location,rt);break;case 4:i.vertexAttrib4fv(J.location,rt);break;default:i.vertexAttrib1fv(J.location,rt)}}}}S()}function y(){A();for(let L in n){let O=n[L];for(let Y in O){let F=O[Y];for(let H in F){let W=F[H];for(let z in W)u(W[z].object),delete W[z];delete F[H]}}delete n[L]}}function b(L){if(n[L.id]===void 0)return;let O=n[L.id];for(let Y in O){let F=O[Y];for(let H in F){let W=F[H];for(let z in W)u(W[z].object),delete W[z];delete F[H]}}delete n[L.id]}function m(L){for(let O in n){let Y=n[O];for(let F in Y){let H=Y[F];if(H[L.id]===void 0)continue;let W=H[L.id];for(let z in W)u(W[z].object),delete W[z];delete H[L.id]}}}function M(L){for(let O in n){let Y=n[O],F=L.isInstancedMesh===!0?L.id:0,H=Y[F];if(H!==void 0){for(let W in H){let z=H[W];for(let et in z)u(z[et].object),delete z[et];delete H[W]}delete Y[F],Object.keys(Y).length===0&&delete n[O]}}}function A(){T(),o=!0,s!==r&&(s=r,c(s.object))}function T(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:A,resetDefaultState:T,dispose:y,releaseStatesOfGeometry:b,releaseStatesOfObject:M,releaseStatesOfProgram:m,initAttributes:x,enableAttribute:g,disableUnusedAttributes:S}}function GE(i,t,e){let n;function r(l){n=l}function s(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let f=0;f<u;f++)h+=c[f];e.update(h,n,1)}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a}function VE(i,t,e,n){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){let m=t.get("EXT_texture_filter_anisotropic");r=i.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(m){return!(m!==br&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(m){let M=m===Sr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(m!==Yi&&m!==Mr&&!M&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(le("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&le("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&le("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),w=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),y=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:S,maxVaryings:w,maxFragmentUniforms:v,maxSamples:y,samples:b}}function HE(i){let t=this,e=null,n=0,r=!1,s=!1,o=new xr,a=new fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||n!==0||r;return r=h,n=d.length,f},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,h){e=u(d,h,0)},this.setState=function(d,h,f){let p=d.clippingPlanes,x=d.clipIntersection,g=d.clipShadows,_=i.get(d);if(!r||p===null||p.length===0||s&&!g)s?u(null):c();else{let S=s?0:n,w=S*4,v=_.clippingState||null;l.value=v,v=u(p,h,w,f);for(let y=0;y!==w;++y)v[y]=e[y];_.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(d,h,f,p){let x=d!==null?d.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let _=f+x*4,S=h.matrixWorldInverse;a.getNormalMatrix(S),(g===null||g.length<_)&&(g=new Float32Array(_));for(let w=0,v=f;w!==x;++w,v+=4)o.copy(d[w]).applyMatrix4(S,a),o.normal.toArray(g,v),g[v+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var bc=class extends Hi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},r=[n,n,n,n,n,n];this.texture=new oc(r),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Fa(5,5,5),s=new Xi({name:"CubemapFromEquirect",uniforms:ko(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:di,blending:Oo});s.uniforms.tEquirect.value=e;let o=new lr(r,s),a=e.minFilter;return e.minFilter===ps&&(e.minFilter=Cn),new Ua(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,r=!0){let s=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,r);t.setRenderTarget(s)}},Pv=256,WE=3,XE=20,Qv=256,ty=16,qE=3,YE=new At,$E=new Ue,kf=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ua(1,10,null),this._boxMesh=new lr(new Fa(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,r=100,s={}){let{size:o=256,position:a=YE}=s,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,h=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor($E));let g=new Ua(n,r,u);return g.position.copy(a),g.update(l,t),l.autoClear=d,l.autoClearColor=h,l.autoClearDepth=f,l.autoClearStencil=p,t.background=x,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Dv(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lv(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Pv,Tv(t))}_fromTexture(t,e){t.mapping===Uo||t.mapping===Ga?this._setSize(t.image.length===0?Pv:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Iv(t,!1,!1),n=Math.log2(t)-WE;for(let r=0;r<=n;r++)e.texture.mipmaps.push({width:t>>r,height:t>>r});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Iv(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let r=this._boxMesh,s=this._cubeCamera;r.material=n,s.renderTarget=t,s.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),s.update(this._renderer,r),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===Uo||t.mapping===Ga?(this._cubemapMaterial===null&&(this._cubemapMaterial=Dv()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Lv()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=ZE(),this._integrationMaterial=JE());let e=this._cubeSize,n=t.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/ty);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-qE)s.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(Qv*Math.pow(a,4)))+.5:0;r.roughness.value=a,r.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=KE());let n=this._blurMaterial,r=n.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(t,0,n),r.envMap.value=t.texture,this._renderCube(s,0,n)}};function Iv(i,t,e){return new bc(i,{minFilter:ps,generateMipmaps:t,type:Sr,colorSpace:Zl,depthBuffer:e})}function wc(i,t,e){return new Xi({name:i,uniforms:t,vertexShader:xe.cube_vert,fragmentShader:e,side:di,blending:Oo,depthTest:!1,depthWrite:!1})}function ZE(){return wc("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Qv}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function JE(){return wc("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ty}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function KE(){return wc("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${XE}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Lv(){return wc("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Dv(){return wc("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function jE(i){let t=new WeakMap,e=new WeakMap,n=null;function r(h,f=!1){return h==null?null:f?o(h):s(h)}function s(h){if(h&&h.isTexture){let f=h.mapping;if(f===Kh||f===jh)if(t.has(h)){let p=t.get(h).texture;return a(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let x=new bc(p.height);return x.fromEquirectangularTexture(i,h),t.set(h,x),h.addEventListener("dispose",c),a(x.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let f=h.mapping,p=f===Kh||f===jh,x=f===Uo||f===Ga;if(p||x){let g=e.get(h),_=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==_)return n===null&&(n=new kf(i)),g=p?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),g.texture;if(g!==void 0)return g.texture;{let S=h.image;return p&&S&&S.height>0||x&&S&&l(S)?(n===null&&(n=new kf(i)),g=p?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,e.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function a(h,f){return f===Kh?h.mapping=Uo:f===jh&&(h.mapping=Ga),h}function l(h){let f=0,p=6;for(let x=0;x<p;x++)h[x]!==void 0&&f++;return f===p}function c(h){let f=h.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:d}}function QE(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let r=i.getExtension(n);return t[n]=r,r}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let r=e(n);return r===null&&Yl("WebGLRenderer: "+n+" extension not supported."),r}}}function tA(i,t,e,n){let r={},s=new WeakMap,o=new FinalizationRegistry(p=>delete r[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",a),delete r[p.id],o.unregister(p);let x=s.get(p);x&&(t.remove(x),s.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return r[x.id]!==void 0||(x.addEventListener("dispose",a),r[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function u(p){let x=p.attributes;for(let g in x)t.update(x[g],i.ARRAY_BUFFER)}function d(p){let x=p.index,g=p.attributes.position,_=0;if(g===void 0)return;let S=x!==null?x.array.length:g.array.length/3-1,w=g.count>=65535?ic:nc,v=new w(Math.ceil(S/3)*6,1),y=v.array;if(x!==null){let m=x.array;_=x.version;for(let M=0,A=0;M<S;M+=3){let T=m[M+0],L=m[M+1],O=m[M+2];y[A++]=T,y[A++]=L,y[A++]=L,y[A++]=O,y[A++]=O,y[A++]=T}}else{_=g.version;for(let m=0,M=0;m<S;m+=3){let A=m+0,T=m+1,L=m+2;y[M++]=A,y[M++]=T,y[M++]=T,y[M++]=L,y[M++]=L,y[M++]=A}}v.version=_;let b=s.get(p);b&&t.remove(b),s.set(p,v)}function h(p){let x=s.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&d(p)}else d(p);return s.get(p)}function f(){for(let p in r){let x=r[p].deref();x!==void 0&&l(x)}}return{get:c,update:u,getWireframeAttribute:h,dispose:f}}function eA(i,t,e){let n;function r(d){n=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function l(d,h){i.drawElements(n,h,s,d*o),e.update(h,n,1)}function c(d,h,f){f!==0&&(i.drawElementsInstanced(n,h,s,d*o,f),e.update(h,n,f))}function u(d,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,s,d,0,f);let x=0;for(let g=0;g<f;g++)x+=h[g];e.update(x,n,1)}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function nA(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(s/3);break;case i.LINES:e.lines+=a*(s/2);break;case i.LINE_STRIP:e.lines+=a*(s-1);break;case i.LINE_LOOP:e.lines+=a*s;break;case i.POINTS:e.points+=a*s;break;default:ce("WebGLInfo: Unknown draw mode:",o);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:n}}function iA(i,t,e){let n=new WeakMap,r=new Be;function s(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=n.get(a);if(h===void 0||h.count!==d){let A=function(){m.dispose(),n.delete(a),a.removeEventListener("dispose",A)};h!==void 0&&h.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],_=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],w=0;f===!0&&(w=1),p===!0&&(w=2),x===!0&&(w=3);let v=a.attributes.position.count*w,y=1;v>t.maxTextureSize&&(y=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let b=new Float32Array(v*y*4*d),m=new Ql(b,v,y,d);m.type=Mr,m.needsUpdate=!0;let M=w*4;for(let T=0;T<d;T++){let L=g[T],O=_[T],Y=S[T],F=v*y*4*T;for(let H=0;H<L.count;H++){let W=H*M;f===!0&&(r.fromBufferAttribute(L,H),b[F+W+0]=r.x,b[F+W+1]=r.y,b[F+W+2]=r.z,b[F+W+3]=0),p===!0&&(r.fromBufferAttribute(O,H),b[F+W+4]=r.x,b[F+W+5]=r.y,b[F+W+6]=r.z,b[F+W+7]=0),x===!0&&(r.fromBufferAttribute(Y,H),b[F+W+8]=r.x,b[F+W+9]=r.y,b[F+W+10]=r.z,b[F+W+11]=Y.itemSize===4?r.w:1)}}h={count:d,texture:m,size:new Se(v,y)},n.set(a,h),a.addEventListener("dispose",A)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:s}}function rA(i,t,e,n,r){let s=new WeakMap;function o(c){let u=r.render.frame,d=c.geometry,h=t.get(c,d);if(s.get(h)!==u&&(t.update(h),s.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==u&&(f.update(),s.set(f,u))}return h}function a(){s=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}var sA={[Cm]:"LINEAR_TONE_MAPPING",[Rm]:"REINHARD_TONE_MAPPING",[Pm]:"CINEON_TONE_MAPPING",[Im]:"ACES_FILMIC_TONE_MAPPING",[Dm]:"AGX_TONE_MAPPING",[Nm]:"NEUTRAL_TONE_MAPPING",[Lm]:"CUSTOM_TONE_MAPPING"};function oA(i,t,e,n,r,s){let o=new Hi(t,e,{type:i,depthBuffer:r,stencilBuffer:s,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new vr;u.setAttribute("position",new ar([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new ar([0,2,0,0,2,0],2));let d=new Fh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new lr(u,d),f=new Oa(-1,1,1,-1,0,1),p=null,x=null,g=!1,_,S=null,w=[],v=!1;this.setSize=function(y,b){o.setSize(y,b),a!==null&&a.setSize(y,b),l!==null&&l.setSize(y,b);for(let m=0;m<w.length;m++){let M=w[m];M.setSize&&M.setSize(y,b)}},this.setEffects=function(y){w=y,v=w.length>0&&w[0].isRenderPass===!0;let b=o.width,m=o.height;w.length>0&&a===null&&(a=new Hi(b,m,{type:Sr,depthBuffer:!1,stencilBuffer:!1}),l=new Hi(b,m,{type:Sr,depthBuffer:!1,stencilBuffer:!1}));let M=r===!0&&w.some(A=>A.needsDepthTexture===!0);M!==(o.depthTexture!==null)&&(M===!0&&c===null&&(c=new fs(b,m),s===!0&&(c.format=ms,c.type=Bo)),o.dispose(),o.depthTexture=M?c:null,o.resolveDepthBuffer=M,o.storeMultisampledDepthBuffer=M);for(let A=0;A<w.length;A++){let T=w[A];T.setSize&&T.setSize(b,m),M&&T.needsDepthTexture===!0&&T.setDepthTexture&&T.setDepthTexture(c)}},this.begin=function(y,b){if(g||y.toneMapping===Ur&&w.length===0)return!1;if(S=b,b!==null){let m=b.width,M=b.height;(o.width!==m||o.height!==M)&&this.setSize(m,M)}return v===!1&&y.setRenderTarget(o),_=y.toneMapping,y.toneMapping=Ur,!0},this.hasRenderPass=function(){return v},this.end=function(y,b){y.toneMapping=_,g=!0;let m=o,M=a;for(let A=0;A<w.length;A++){let T=w[A];T.enabled!==!1&&(T.render(y,M,m,b),T.needsSwap!==!1&&(m=M,M=M===a?l:a))}if(p!==y.outputColorSpace||x!==y.toneMapping){p=y.outputColorSpace,x=y.toneMapping,d.defines={},Ie.getTransfer(p)===Ge&&(d.defines.SRGB_TRANSFER="");let A=sA[x];A&&(d.defines[A]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=m.texture,y.setRenderTarget(S),y.render(h,f),S=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var ey=new fi,ny=new fs(1,1),iy=new ac(1),ry=new Ql,sy=new Ph,oy=new oc,Nv=[],Fv=[],Ov=new Float32Array(16),Uv=new Float32Array(9),Bv=new Float32Array(4);function Wa(i,t,e){let n=i[0];if(n<=0||n>0)return i;let r=t*e,s=Nv[r];if(s===void 0&&(s=new Float32Array(r),Nv[r]=s),t!==0){n.toArray(s,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(s,a)}return s}function Rn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Pn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Gf(i,t){let e=Fv[t];e===void 0&&(e=new Int32Array(t),Fv[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function aA(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function lA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Rn(e,t))return;i.uniform2fv(this.addr,t),Pn(e,t)}}function cA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Rn(e,t))return;i.uniform3fv(this.addr,t),Pn(e,t)}}function uA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Rn(e,t))return;i.uniform4fv(this.addr,t),Pn(e,t)}}function hA(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Rn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Pn(e,t)}else{if(Rn(e,n))return;Bv.set(n),i.uniformMatrix2fv(this.addr,!1,Bv),Pn(e,n)}}function fA(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Rn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Pn(e,t)}else{if(Rn(e,n))return;Uv.set(n),i.uniformMatrix3fv(this.addr,!1,Uv),Pn(e,n)}}function dA(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Rn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Pn(e,t)}else{if(Rn(e,n))return;Ov.set(n),i.uniformMatrix4fv(this.addr,!1,Ov),Pn(e,n)}}function pA(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function mA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Rn(e,t))return;i.uniform2iv(this.addr,t),Pn(e,t)}}function gA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Rn(e,t))return;i.uniform3iv(this.addr,t),Pn(e,t)}}function _A(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Rn(e,t))return;i.uniform4iv(this.addr,t),Pn(e,t)}}function xA(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function vA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Rn(e,t))return;i.uniform2uiv(this.addr,t),Pn(e,t)}}function yA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Rn(e,t))return;i.uniform3uiv(this.addr,t),Pn(e,t)}}function MA(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Rn(e,t))return;i.uniform4uiv(this.addr,t),Pn(e,t)}}function Vf(i){return i.version===0&&(i.compareFunction=qm,i.needsUpdate=!0),i}function SA(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?s=Vf(ny):s=ey,e.setTexture2D(t||s,r)}function bA(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture3D(t||sy,r)}function wA(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=Vf(iy):s=oy,e.setTextureCube(t||s,r)}function TA(i,t,e){let n=this.cache,r=e.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),e.setTexture2DArray(t||ry,r)}function EA(i){switch(i){case 5126:return aA;case 35664:return lA;case 35665:return cA;case 35666:return uA;case 35674:return hA;case 35675:return fA;case 35676:return dA;case 5124:case 35670:return pA;case 35667:case 35671:return mA;case 35668:case 35672:return gA;case 35669:case 35673:return _A;case 5125:return xA;case 36294:return vA;case 36295:return yA;case 36296:return MA;case 35678:case 36198:case 36298:case 36306:case 35682:return SA;case 35679:case 36299:case 36307:return bA;case 35680:case 36300:case 36308:case 36293:return wA;case 36289:case 36303:case 36311:case 36292:return TA}}function AA(i,t){i.uniform1fv(this.addr,t)}function CA(i,t){let e=Wa(t,this.size,2);i.uniform2fv(this.addr,e)}function RA(i,t){let e=Wa(t,this.size,3);i.uniform3fv(this.addr,e)}function PA(i,t){let e=Wa(t,this.size,4);i.uniform4fv(this.addr,e)}function IA(i,t){let e=Wa(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function LA(i,t){let e=Wa(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function DA(i,t){let e=Wa(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function NA(i,t){i.uniform1iv(this.addr,t)}function FA(i,t){i.uniform2iv(this.addr,t)}function OA(i,t){i.uniform3iv(this.addr,t)}function UA(i,t){i.uniform4iv(this.addr,t)}function BA(i,t){i.uniform1uiv(this.addr,t)}function kA(i,t){i.uniform2uiv(this.addr,t)}function zA(i,t){i.uniform3uiv(this.addr,t)}function GA(i,t){i.uniform4uiv(this.addr,t)}function VA(i,t,e){let n=this.cache,r=t.length,s=Gf(e,r);Rn(n,s)||(i.uniform1iv(this.addr,s),Pn(n,s));let o;this.type===i.SAMPLER_2D_SHADOW?o=Vf(ny):o=ey;for(let a=0;a!==r;++a)e.setTexture2D(t[a]||o,s[a])}function HA(i,t,e){let n=this.cache,r=t.length,s=Gf(e,r);Rn(n,s)||(i.uniform1iv(this.addr,s),Pn(n,s));for(let o=0;o!==r;++o)e.setTexture3D(t[o]||sy,s[o])}function WA(i,t,e){let n=this.cache,r=t.length,s=Gf(e,r);Rn(n,s)||(i.uniform1iv(this.addr,s),Pn(n,s));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Vf(iy):o=oy;for(let a=0;a!==r;++a)e.setTextureCube(t[a]||o,s[a])}function XA(i,t,e){let n=this.cache,r=t.length,s=Gf(e,r);Rn(n,s)||(i.uniform1iv(this.addr,s),Pn(n,s));for(let o=0;o!==r;++o)e.setTexture2DArray(t[o]||ry,s[o])}function qA(i){switch(i){case 5126:return AA;case 35664:return CA;case 35665:return RA;case 35666:return PA;case 35674:return IA;case 35675:return LA;case 35676:return DA;case 5124:case 35670:return NA;case 35667:case 35671:return FA;case 35668:case 35672:return OA;case 35669:case 35673:return UA;case 5125:return BA;case 36294:return kA;case 36295:return zA;case 36296:return GA;case 35678:case 36198:case 36298:case 36306:case 35682:return VA;case 35679:case 36299:case 36307:return HA;case 35680:case 36300:case 36308:case 36293:return WA;case 36289:case 36303:case 36311:case 36292:return XA}}var l0=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=EA(e.type)}},c0=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qA(e.type)}},u0=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(t,e[a.id],n)}}},o0=/(\w+)(\])?(\[|\.)?/g;function kv(i,t){i.seq.push(t),i.map[t.id]=t}function YA(i,t,e){let n=i.name,r=n.length;for(o0.lastIndex=0;;){let s=o0.exec(n),o=o0.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){kv(e,c===void 0?new l0(a,i,t):new c0(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new u0(a),kv(e,d)),e=d}}}var Ha=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);YA(a,l,this)}let r=[],s=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?r.push(o):s.push(o);r.length>0&&(this.seq=r.concat(s))}setValue(t,e,n,r){let s=this.map[e];s!==void 0&&s.setValue(t,n,r)}setOptional(t,e,n){let r=e[n];r!==void 0&&this.setValue(t,n,r)}static upload(t,e,n,r){for(let s=0,o=e.length;s!==o;++s){let a=e[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,r)}}static seqWithValue(t,e){let n=[];for(let r=0,s=t.length;r!==s;++r){let o=t[r];o.id in e&&n.push(o)}return n}};function zv(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var $A=37297,ZA=0;function JA(i,t){let e=i.split(`
`),n=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let o=r;o<s;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Gv=new fe;function KA(i){Ie._getMatrix(Gv,Ie.workingColorSpace,i);let t=`mat3( ${Gv.elements.map(e=>e.toFixed(4))} )`;switch(Ie.getTransfer(i)){case Jl:return[t,"LinearTransferOETF"];case Ge:return[t,"sRGBTransferOETF"];default:return le("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Vv(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=(i.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+s+`

`+JA(i.getShaderSource(t),a)}else return s}function jA(i,t){let e=KA(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var QA={[Cm]:"Linear",[Rm]:"Reinhard",[Pm]:"Cineon",[Im]:"ACESFilmic",[Dm]:"AgX",[Nm]:"Neutral",[Lm]:"Custom"};function t2(i,t){let e=QA[t];return e===void 0?(le("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Bf=new At;function e2(){Ie.getLuminanceCoefficients(Bf);let i=Bf.x.toFixed(4),t=Bf.y.toFixed(4),e=Bf.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function n2(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Sc).join(`
`)}function i2(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function r2(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(t,r),o=s.name,a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),e[o]={type:s.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Sc(i){return i!==""}function Hv(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Wv(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var s2=/^[ \t]*#include +<([\w\d./]+)>/gm;function h0(i){return i.replace(s2,o2)}function o2(i,t){let e=xe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return h0(e)}var a2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xv(i){return i.replace(a2,l2)}function l2(i,t,e,n){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function qv(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var c2={[hc]:"SHADOWMAP_TYPE_PCF",[Ba]:"SHADOWMAP_TYPE_VSM"};function u2(i){return c2[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var h2={[Ga]:"ENVMAP_MODE_REFRACTION"};function f2(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":h2[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var d2={[Am]:"ENVMAP_BLENDING_MULTIPLY",[cv]:"ENVMAP_BLENDING_MIX",[uv]:"ENVMAP_BLENDING_ADD"};function p2(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":d2[i.combine]||"ENVMAP_BLENDING_NONE"}function m2(i,t,e,n){let r=i.getContext(),s=e.defines,o=e.vertexShader,a=e.fragmentShader,l=u2(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=f2(e),d=p2(e),h=n2(e),f=i2(s),p=r.createProgram(),x,g,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Sc).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Sc).join(`
`),g.length>0&&(g+=`
`)):(x=[qv(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Sc).join(`
`),g=[qv(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ur?"#define TONE_MAPPING":"",e.toneMapping!==Ur?xe.tonemapping_pars_fragment:"",e.toneMapping!==Ur?t2("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",xe.colorspace_pars_fragment,jA("linearToOutputTexel",e.outputColorSpace),e2(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Sc).join(`
`)),o=h0(o),o=Hv(o,e),o=Wv(o,e),a=h0(a),a=Hv(a,e),a=Wv(a,e),o=Xv(o),a=Xv(a),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,x=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===$m?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===$m?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let S=_+x+o,w=_+g+a,v=zv(r,r.VERTEX_SHADER,S),y=zv(r,r.FRAGMENT_SHADER,w);r.attachShader(p,v),r.attachShader(p,y),e.index0AttributeName!==void 0?r.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&r.bindAttribLocation(p,0,"position"),r.linkProgram(p);function b(T){if(i.debug.checkShaderErrors){let L=r.getProgramInfoLog(p)||"",O=r.getShaderInfoLog(v)||"",Y=r.getShaderInfoLog(y)||"",F=L.trim(),H=O.trim(),W=Y.trim(),z=!0,et=!0;if(r.getProgramParameter(p,r.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,p,v,y);else{let J=Vv(r,v,"vertex"),D=Vv(r,y,"fragment");ce("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(p,r.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+F+`
`+J+`
`+D)}else F!==""?le("WebGLProgram: Program Info Log:",F):(H===""||W==="")&&(et=!1);et&&(T.diagnostics={runnable:z,programLog:F,vertexShader:{log:H,prefix:x},fragmentShader:{log:W,prefix:g}})}r.deleteShader(v),r.deleteShader(y),m=new Ha(r,p),M=r2(r,p)}let m;this.getUniforms=function(){return m===void 0&&b(this),m};let M;this.getAttributes=function(){return M===void 0&&b(this),M};let A=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=r.getProgramParameter(p,$A)),A},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ZA++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=y,this}var g2=0,f0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let r=this._getShaderCacheForMaterial(t);return r.has(e)===!1&&(r.add(e),e.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new d0(t),e.set(t,n)),n}},d0=class{constructor(t){this.id=g2++,this.code=t,this.usedTimes=0}};function _2(i){return i===Js||i===xc||i===vc}function x2(i,t,e,n,r,s){let o=new tc,a=new f0,l=new Set,c=[],u=new Map,d=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){return l.add(m),m===0?"uv":`uv${m}`}function p(m,M,A,T,L,O){let Y=T.fog,F=L.geometry,H=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?T.environment:null,W=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,z=t.get(m.envMap||H,W),et=h[m.type],J=n.precision;m.precision!==null&&(J=n.getMaxPrecision(m.precision),J!==m.precision&&le("WebGLProgram.getParameters:",m.precision,"not supported, using",J,"instead."));let D=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,rt=D!==void 0?D.length:0,it=0;F.morphAttributes.position!==void 0&&(it=1),F.morphAttributes.normal!==void 0&&(it=2),F.morphAttributes.color!==void 0&&(it=3);let ft,G,xt,dt;if(et){let _t=kr[et];ft=_t.vertexShader,G=_t.fragmentShader}else{ft=m.vertexShader,G=m.fragmentShader;let _t=a.getVertexShaderStage(m),Xt=a.getFragmentShaderStage(m);a.update(m,_t,Xt),xt=_t.id,dt=Xt.id}let Nt=i.getRenderTarget(),Rt=i.state.buffers.depth.getReversed(),Gt=L.isInstancedMesh===!0,$t=L.isBatchedMesh===!0,zt=!!m.map,E=!!m.matcap,R=!!z,$=R&&z.isPMREMTexture===!0,lt=!!m.aoMap,vt=!!m.lightMap,B=!!m.bumpMap&&m.wireframe===!1,ht=!!m.normalMap,at=!!m.displacementMap,wt=!!m.emissiveMap,gt=!!m.metalnessMap,X=!!m.roughnessMap,nt=m.anisotropy>0,U=m.clearcoat>0,Ot=m.diffuseRoughness>0,tt=m.dispersion>0,Mt=m.retroreflectivity>0,ct=m.iridescence>0,Yt=m.sheen>0,Vt=m.transmission>0,Ht=nt&&!!m.anisotropyMap,N=U&&!!m.clearcoatMap,C=U&&!!m.clearcoatNormalMap,ot=U&&!!m.clearcoatRoughnessMap,K=Ot&&!!m.diffuseRoughnessMap,pt=ct&&!!m.iridescenceMap,Pt=ct&&!!m.iridescenceThicknessMap,Dt=Yt&&!!m.sheenColorMap,j=Yt&&!!m.sheenRoughnessMap,St=!!m.specularMap,Bt=!!m.specularColorMap,V=!!m.specularIntensityMap,k=Vt&&!!m.transmissionMap,q=Vt&&!!m.thicknessMap,st=!!m.gradientMap,ut=!!m.alphaMap,Tt=m.alphaTest>0,mt=!!m.alphaHash,It=!!m.extensions,Ct=Ur;m.toneMapped&&(Nt===null||Nt.isXRRenderTarget===!0)&&(Ct=i.toneMapping);let bt=$?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Ft={shaderID:et,shaderType:m.type,shaderName:m.name,vertexShader:ft,fragmentShader:G,defines:m.defines,customVertexShaderID:xt,customFragmentShaderID:dt,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:J,batching:$t,batchingColor:$t&&L._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&L.instanceColor!==null,instancingMorph:Gt&&L.morphTexture!==null,outputColorSpace:Nt===null?i.outputColorSpace:Nt.isXRRenderTarget===!0?Nt.texture.colorSpace:Ie.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:zt,matcap:E,envMap:R,envMapMode:R&&z.mapping,envMapPMREM:$,envMapMaxLod:$?bt.length-1:null,envMapSize:$?bt[0].width:null,aoMap:lt,lightMap:vt,bumpMap:B,normalMap:ht,displacementMap:at,emissiveMap:wt,normalMapObjectSpace:ht&&m.normalMapType===dv,normalMapTangentSpace:ht&&m.normalMapType===Hm,packedNormalMap:ht&&m.normalMapType===Hm&&_2(m.normalMap.format),metalnessMap:gt,roughnessMap:X,anisotropy:nt,anisotropyMap:Ht,clearcoat:U,clearcoatMap:N,clearcoatNormalMap:C,clearcoatRoughnessMap:ot,diffuseRoughness:Ot,diffuseRoughnessMap:K,dispersion:tt,retroreflection:Mt,iridescence:ct,iridescenceMap:pt,iridescenceThicknessMap:Pt,sheen:Yt,sheenColorMap:Dt,sheenRoughnessMap:j,specularMap:St,specularColorMap:Bt,specularIntensityMap:V,transmission:Vt,transmissionMap:k,thicknessMap:q,gradientMap:st,opaque:m.transparent===!1&&m.blending===ka&&m.alphaToCoverage===!1,alphaMap:ut,alphaTest:Tt,alphaHash:mt,combine:m.combine,mapUv:zt&&f(m.map.channel),aoMapUv:lt&&f(m.aoMap.channel),lightMapUv:vt&&f(m.lightMap.channel),bumpMapUv:B&&f(m.bumpMap.channel),normalMapUv:ht&&f(m.normalMap.channel),displacementMapUv:at&&f(m.displacementMap.channel),emissiveMapUv:wt&&f(m.emissiveMap.channel),metalnessMapUv:gt&&f(m.metalnessMap.channel),roughnessMapUv:X&&f(m.roughnessMap.channel),anisotropyMapUv:Ht&&f(m.anisotropyMap.channel),clearcoatMapUv:N&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:C&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:K&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:pt&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:Pt&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:Dt&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:j&&f(m.sheenRoughnessMap.channel),specularMapUv:St&&f(m.specularMap.channel),specularColorMapUv:Bt&&f(m.specularColorMap.channel),specularIntensityMapUv:V&&f(m.specularIntensityMap.channel),transmissionMapUv:k&&f(m.transmissionMap.channel),thicknessMapUv:q&&f(m.thicknessMap.channel),alphaMapUv:ut&&f(m.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(ht||nt),vertexNormals:!!F.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!F.attributes.uv&&(zt||ut),fog:!!Y,useFog:m.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||F.attributes.normal===void 0&&ht===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Rt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:it,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:O.filter(_t=>_t.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ct,decodeVideoTexture:zt&&m.map.isVideoTexture===!0&&Ie.getTransfer(m.map.colorSpace)===Ge,decodeVideoTextureEmissive:wt&&m.emissiveMap.isVideoTexture===!0&&Ie.getTransfer(m.emissiveMap.colorSpace)===Ge,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Or,flipSided:m.side===di,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:It&&m.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(It&&m.extensions.multiDraw===!0||$t)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Ft.vertexUv1s=l.has(1),Ft.vertexUv2s=l.has(2),Ft.vertexUv3s=l.has(3),l.clear(),Ft}function x(m){let M=[];if(m.shaderID?M.push(m.shaderID):(M.push(m.customVertexShaderID),M.push(m.customFragmentShaderID)),m.defines!==void 0)for(let A in m.defines)M.push(A),M.push(m.defines[A]);return m.isRawShaderMaterial===!1&&(g(M,m),_(M,m),M.push(i.outputColorSpace)),M.push(m.customProgramCacheKey),M.join()}function g(m,M){m.push(M.precision),m.push(M.outputColorSpace),m.push(M.envMapMode),m.push(M.envMapPMREM),m.push(M.envMapMaxLod),m.push(M.envMapSize),m.push(M.mapUv),m.push(M.alphaMapUv),m.push(M.lightMapUv),m.push(M.aoMapUv),m.push(M.bumpMapUv),m.push(M.normalMapUv),m.push(M.displacementMapUv),m.push(M.emissiveMapUv),m.push(M.metalnessMapUv),m.push(M.roughnessMapUv),m.push(M.anisotropyMapUv),m.push(M.clearcoatMapUv),m.push(M.clearcoatNormalMapUv),m.push(M.clearcoatRoughnessMapUv),m.push(M.diffuseRoughnessMapUv),m.push(M.iridescenceMapUv),m.push(M.iridescenceThicknessMapUv),m.push(M.sheenColorMapUv),m.push(M.sheenRoughnessMapUv),m.push(M.specularMapUv),m.push(M.specularColorMapUv),m.push(M.specularIntensityMapUv),m.push(M.transmissionMapUv),m.push(M.thicknessMapUv),m.push(M.combine),m.push(M.fogExp2),m.push(M.sizeAttenuation),m.push(M.morphTargetsCount),m.push(M.numSunLights),m.push(M.numDirLights),m.push(M.numPointLights),m.push(M.numSpotLights),m.push(M.numSpotLightMaps),m.push(M.numHemiLights),m.push(M.numRectAreaLights),m.push(M.numSunLightShadows),m.push(M.numDirLightShadows),m.push(M.numPointLightShadows),m.push(M.numSpotLightShadows),m.push(M.numSpotLightShadowsWithMaps),m.push(M.numLightProbes),m.push(M.numLightProbeGrids),m.push(M.shadowMapType),m.push(M.toneMapping),m.push(M.numClippingPlanes),m.push(M.numClipIntersection),m.push(M.depthPacking)}function _(m,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),m.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),m.push(o.mask)}function S(m){let M=h[m.type],A;if(M){let T=kr[M];A=Av.clone(T.uniforms)}else A=m.uniforms;return A}function w(m,M){let A=u.get(M);return A!==void 0?++A.usedTimes:(A=new m2(i,M,m,r),c.push(A),u.set(M,A)),A}function v(m){if(--m.usedTimes===0){let M=c.indexOf(m);c[M]=c[c.length-1],c.pop(),u.delete(m.cacheKey),m.destroy()}}function y(m){a.remove(m)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:S,acquireProgram:w,releaseProgram:v,releaseShaderCache:y,programs:c,dispose:b}}function v2(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,l){i.get(o)[a]=l}function s(){i=new WeakMap}return{has:t,get:e,remove:n,update:r,dispose:s}}function y2(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Yv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function $v(){let i=[],t=0,e=[],n=[],r=[];function s(){t=0,e.length=0,n.length=0,r.length=0}function o(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function a(h,f,p,x,g,_){let S=i[t];return S===void 0?(S={id:h.id,object:h,geometry:f,material:p,materialVariant:o(h),groupOrder:x,renderOrder:h.renderOrder,z:g,group:_},i[t]=S):(S.id=h.id,S.object=h,S.geometry=f,S.material=p,S.materialVariant=o(h),S.groupOrder=x,S.renderOrder=h.renderOrder,S.z=g,S.group=_),t++,S}function l(h,f,p,x,g,_,S){S.reversedDepth===!0&&(g=-g);let w=a(h,f,p,x,g,_);p.transmission>0?n.push(w):p.transparent===!0?r.push(w):e.push(w)}function c(h,f,p,x,g,_){let S=a(h,f,p,x,g,_);p.transmission>0?n.unshift(S):p.transparent===!0?r.unshift(S):e.unshift(S)}function u(h,f){e.length>1&&e.sort(h||y2),n.length>1&&n.sort(f||Yv),r.length>1&&r.sort(f||Yv)}function d(){for(let h=t,f=i.length;h<f;h++){let p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:r,init:s,push:l,unshift:c,finish:d,sort:u}}function M2(){let i=new WeakMap;function t(n,r){let s=i.get(n),o;return s===void 0?(o=new $v,i.set(n,[o])):r>=s.length?(o=new $v,s.push(o)):o=s[r],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function S2(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new At,color:new Ue};break;case"SpotLight":e={position:new At,direction:new At,color:new Ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new At,color:new Ue,distance:0,decay:0};break;case"HemisphereLight":e={direction:new At,skyColor:new Ue,groundColor:new Ue};break;case"RectAreaLight":e={color:new Ue,position:new At,halfWidth:new At,halfHeight:new At};break}return i[t.id]=e,e}}}function b2(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Se,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var w2=0;function T2(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function E2(i){let t=new S2,e=b2(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new At);let r=new At,s=new cn,o=new cn;function a(c){let u=0,d=0,h=0;for(let O=0;O<9;O++)n.probe[O].set(0,0,0);let f=0,p=0,x=0,g=0,_=0,S=0,w=0,v=0,y=0,b=0,m=0,M=0,A=0,T=0;c.sort(T2);for(let O=0,Y=c.length;O<Y;O++){let F=c[O],H=F.color,W=F.intensity,z=F.distance,et=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===Js?et=F.shadow.map.texture:et=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)u+=H.r*W,d+=H.g*W,h+=H.b*W;else if(F.isLightProbe){for(let J=0;J<9;J++)n.probe[J].addScaledVector(F.sh.coefficients[J],W);T++}else if(F.isSunLight){let J=t.get(F);if(J.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let D=F.shadow,rt=e.get(F);rt.shadowIntensity=D.intensity,rt.shadowBias=D.bias,rt.shadowNormalBias=D.normalBias,rt.shadowRadius=D.radius,rt.shadowMapSize.copy(D.mapSize).multiply(D.getFrameExtents()),n.sunShadow[p]=rt,n.sunShadowMap[p]=et;let it=D.getViewportCount();for(let ft=0;ft<it;ft++)n.sunShadowMatrix[x+ft]=D.getMatrix(ft),n.sunShadowCascade[x+ft]=D._cascadeData[ft];x+=it,p++}n.sun[f]=J,f++}else if(F.isDirectionalLight){let J=t.get(F);if(J.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let D=F.shadow,rt=e.get(F);rt.shadowIntensity=D.intensity,rt.shadowBias=D.bias,rt.shadowNormalBias=D.normalBias,rt.shadowRadius=D.radius,rt.shadowMapSize=D.mapSize,n.directionalShadow[g]=rt,n.directionalShadowMap[g]=et,n.directionalShadowMatrix[g]=F.shadow.matrix,y++}n.directional[g]=J,g++}else if(F.isSpotLight){let J=t.get(F);J.position.setFromMatrixPosition(F.matrixWorld),J.color.copy(H).multiplyScalar(W),J.distance=z,J.coneCos=Math.cos(F.angle),J.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),J.decay=F.decay,n.spot[S]=J;let D=F.shadow;if(F.map&&(n.spotLightMap[M]=F.map,M++,D.updateMatrices(F),F.castShadow&&A++),n.spotLightMatrix[S]=D.matrix,F.castShadow){let rt=e.get(F);rt.shadowIntensity=D.intensity,rt.shadowBias=D.bias,rt.shadowNormalBias=D.normalBias,rt.shadowRadius=D.radius,rt.shadowMapSize=D.mapSize,n.spotShadow[S]=rt,n.spotShadowMap[S]=et,m++}S++}else if(F.isRectAreaLight){let J=t.get(F);J.color.copy(H).multiplyScalar(W),J.halfWidth.set(F.width*.5,0,0),J.halfHeight.set(0,F.height*.5,0),n.rectArea[w]=J,w++}else if(F.isPointLight){let J=t.get(F);if(J.color.copy(F.color).multiplyScalar(F.intensity),J.distance=F.distance,J.decay=F.decay,F.castShadow){let D=F.shadow,rt=e.get(F);rt.shadowIntensity=D.intensity,rt.shadowBias=D.bias,rt.shadowNormalBias=D.normalBias,rt.shadowRadius=D.radius,rt.shadowMapSize=D.mapSize,rt.shadowCameraNear=D.camera.near,rt.shadowCameraFar=D.camera.far,n.pointShadow[_]=rt,n.pointShadowMap[_]=et,n.pointShadowMatrix[_]=F.shadow.matrix,b++}n.point[_]=J,_++}else if(F.isHemisphereLight){let J=t.get(F);J.skyColor.copy(F.color).multiplyScalar(W),J.groundColor.copy(F.groundColor).multiplyScalar(W),n.hemi[v]=J,v++}}w>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Zt.LTC_FLOAT_1,n.rectAreaLTC2=Zt.LTC_FLOAT_2):(n.rectAreaLTC1=Zt.LTC_HALF_1,n.rectAreaLTC2=Zt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=h;let L=n.hash;(L.sunLength!==f||L.directionalLength!==g||L.pointLength!==_||L.spotLength!==S||L.rectAreaLength!==w||L.hemiLength!==v||L.numSunShadows!==p||L.numDirectionalShadows!==y||L.numPointShadows!==b||L.numSpotShadows!==m||L.numSpotMaps!==M||L.numLightProbes!==T)&&(n.sun.length=f,n.directional.length=g,n.spot.length=S,n.rectArea.length=w,n.point.length=_,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.directionalShadowMatrix.length=y,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+M-A,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=T,L.sunLength=f,L.directionalLength=g,L.pointLength=_,L.spotLength=S,L.rectAreaLength=w,L.hemiLength=v,L.numSunShadows=p,L.numDirectionalShadows=y,L.numPointShadows=b,L.numSpotShadows=m,L.numSpotMaps=M,L.numLightProbes=T,n.version=w2++)}function l(c,u){let d=0,h=0,f=0,p=0,x=0,g=0,_=u.matrixWorldInverse;for(let S=0,w=c.length;S<w;S++){let v=c[S];if(v.isSunLight){let y=n.sun[d];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(_),d++}else if(v.isDirectionalLight){let y=n.directional[h];y.direction.setFromMatrixPosition(v.matrixWorld),r.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(r),y.direction.transformDirection(_),h++}else if(v.isSpotLight){let y=n.spot[p];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(_),y.direction.setFromMatrixPosition(v.matrixWorld),r.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(r),y.direction.transformDirection(_),p++}else if(v.isRectAreaLight){let y=n.rectArea[x];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(_),o.identity(),s.copy(v.matrixWorld),s.premultiply(_),o.extractRotation(s),y.halfWidth.set(v.width*.5,0,0),y.halfHeight.set(0,v.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let y=n.point[f];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(_),f++}else if(v.isHemisphereLight){let y=n.hemi[g];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(_),g++}}}return{setup:a,setupView:l,state:n}}function Zv(i){let t=new E2(i),e=[],n=[],r=[];function s(d){u.camera=d,e.length=0,n.length=0,r.length=0}function o(d){d.isLightProbeGrid?r.push(d):e.push(d)}function a(d){n.push(d)}function l(){t.setup(e),r.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function c(d){t.setupView(e,d)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:r,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function A2(i){let t=new WeakMap;function e(r,s=0){let o=t.get(r),a;return o===void 0?(a=new Zv(i),t.set(r,[a])):s>=o.length?(a=new Zv(i),o.push(a)):a=o[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var C2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,R2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,P2=[new At(1,0,0),new At(-1,0,0),new At(0,1,0),new At(0,-1,0),new At(0,0,1),new At(0,0,-1)],I2=[new At(0,-1,0),new At(0,-1,0),new At(0,0,1),new At(0,0,-1),new At(0,-1,0),new At(0,-1,0)],Jv=new cn,Mc=new At,a0=new At;function L2(i,t,e){let n=new No,r=new Se,s=new Se,o=new Be,a=new Oh,l=new Uh,c={},u=e.maxTextureSize,d={[Zs]:di,[di]:Zs,[Or]:Or},h=new Xi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Se},radius:{value:4}},vertexShader:C2,fragmentShader:R2}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let p=new vr;p.setAttribute("position",new An(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new lr(p,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hc;let _=this.type;this.render=function(b,m,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===qx&&(le("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=hc);let A=i.getRenderTarget(),T=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Oo),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let Y=_!==this.type;Y&&m.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(H=>H.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,H=b.length;F<H;F++){let W=b[F],z=W.shadow;if(z===void 0){le("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;r.copy(z.mapSize);let et=z.getFrameExtents();r.multiply(et),s.copy(z.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/et.x),r.x=s.x*et.x,z.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/et.y),r.y=s.y*et.y,z.mapSize.y=s.y));let J=i.state.buffers.depth.getReversed();if(z.camera._reversedDepth=J,z.map===null||Y===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Ba){if(W.isPointLight){le("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Hi(r.x,r.y,{format:Js,type:Sr,minFilter:Cn,magFilter:Cn,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new fs(r.x,r.y,Mr),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=hs,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nn,z.map.depthTexture.magFilter=Nn}else W.isPointLight?(z.map=new bc(r.x),z.map.depthTexture=new ac(r.x,yr)):(z.map=new Hi(r.x,r.y),z.map.depthTexture=new fs(r.x,r.y,yr)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=hs,this.type===hc?(z.map.depthTexture.compareFunction=J?Xm:Wm,z.map.depthTexture.minFilter=Cn,z.map.depthTexture.magFilter=Cn):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nn,z.map.depthTexture.magFilter=Nn);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==r.x||z.map.height!==r.y)&&z.map.setSize(r.x,r.y);let D=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,M);let rt=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:M.layers;for(let it=0;it<D;it++){let ft=z.getCamera(it);if(W.isPointLight){let G=z.camera,xt=z.matrix,dt=W.distance||G.far;dt!==G.far&&(G.far=dt,G.updateProjectionMatrix()),Mc.setFromMatrixPosition(W.matrixWorld),G.position.copy(Mc),a0.copy(G.position),a0.add(P2[it]),G.up.copy(I2[it]),G.lookAt(a0),G.updateMatrixWorld(),xt.makeTranslation(-Mc.x,-Mc.y,-Mc.z),Jv.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Jv,G.coordinateSystem,G.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)i.setRenderTarget(z.map,it),i.clear();else{it===0&&(i.setRenderTarget(z.map),i.clear());let G=z.getViewport(it);o.set(s.x*G.x,s.y*G.y,s.x*G.z,s.y*G.w),O.viewport(o)}n=z.getFrustum(it),v(m,M,ft,W,rt,this.type)}z.isPointLightShadow!==!0&&this.type===Ba&&S(z,M),z.needsUpdate=!1}_=this.type,g.needsUpdate=!1,i.setRenderTarget(A,T,L)};function S(b,m){let M=t.update(x);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new Hi(r.x,r.y,{format:Js,type:Sr}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(m,null,M,h,x,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(m,null,M,f,x,null)}function w(b,m,M,A){let T=null,L=M.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(L!==void 0)T=L;else if(T=M.isPointLight===!0?l:a,i.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let O=T.uuid,Y=m.uuid,F=c[O];F===void 0&&(F={},c[O]=F);let H=F[Y];H===void 0&&(H=T.clone(),F[Y]=H,m.addEventListener("dispose",y)),T=H}if(T.visible=m.visible,T.wireframe=m.wireframe,A===Ba?T.side=m.shadowSide!==null?m.shadowSide:m.side:T.side=m.shadowSide!==null?m.shadowSide:d[m.side],T.alphaMap=m.alphaMap,T.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,T.map=m.map,T.clipShadows=m.clipShadows,T.clippingPlanes=m.clippingPlanes,T.clipIntersection=m.clipIntersection,T.displacementMap=m.displacementMap,T.displacementScale=m.displacementScale,T.displacementBias=m.displacementBias,T.wireframeLinewidth=m.wireframeLinewidth,T.linewidth=m.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let O=i.properties.get(T);O.light=M}return T}function v(b,m,M,A,T,L){if(b.visible===!1)return;if(b.layers.test(T)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&L===Ba)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,b.matrixWorld);let F=t.update(b),H=b.material;if(Array.isArray(H)){let W=F.groups;for(let z=0,et=W.length;z<et;z++){let J=W[z],D=H[J.materialIndex];if(D&&D.visible){let rt=w(b,D,A,L);b.onBeforeShadow(i,b,m,M,F,rt,J),i.renderBufferDirect(M,null,F,rt,b,J),b.onAfterShadow(i,b,m,M,F,rt,J)}}}else if(H.visible){let W=w(b,H,A,L);b.onBeforeShadow(i,b,m,M,F,W,null),i.renderBufferDirect(M,null,F,W,b,null),b.onAfterShadow(i,b,m,M,F,W,null)}}let Y=b.children;for(let F=0,H=Y.length;F<H;F++)v(Y[F],m,M,A,T,L)}function y(b){b.target.removeEventListener("dispose",y);for(let M in c){let A=c[M],T=b.target.uuid;T in A&&(A[T].dispose(),delete A[T])}}}function D2(i,t){function e(){let V=!1,k=new Be,q=null,st=new Be(0,0,0,0);return{setMask:function(ut){q!==ut&&!V&&(i.colorMask(ut,ut,ut,ut),q=ut)},setLocked:function(ut){V=ut},setClear:function(ut,Tt,mt,It,Ct){Ct===!0&&(ut*=It,Tt*=It,mt*=It),k.set(ut,Tt,mt,It),st.equals(k)===!1&&(i.clearColor(ut,Tt,mt,It),st.copy(k))},reset:function(){V=!1,q=null,st.set(-1,0,0,0)}}}function n(){let V=!1,k=!1,q=null,st=null,ut=null;return{setReversed:function(Tt){if(k!==Tt){let mt=t.get("EXT_clip_control");Tt?mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.ZERO_TO_ONE_EXT):mt.clipControlEXT(mt.LOWER_LEFT_EXT,mt.NEGATIVE_ONE_TO_ONE_EXT),k=Tt;let It=ut;ut=null,this.setClear(It)}},getReversed:function(){return k},setTest:function(Tt){Tt?Rt(i.DEPTH_TEST):Gt(i.DEPTH_TEST)},setMask:function(Tt){q!==Tt&&!V&&(i.depthMask(Tt),q=Tt)},setFunc:function(Tt){if(k&&(Tt=wv[Tt]),st!==Tt){switch(Tt){case _h:i.depthFunc(i.NEVER);break;case xh:i.depthFunc(i.ALWAYS);break;case vh:i.depthFunc(i.LESS);break;case Pa:i.depthFunc(i.LEQUAL);break;case yh:i.depthFunc(i.EQUAL);break;case Mh:i.depthFunc(i.GEQUAL);break;case Sh:i.depthFunc(i.GREATER);break;case bh:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}st=Tt}},setLocked:function(Tt){V=Tt},setClear:function(Tt){ut!==Tt&&(ut=Tt,k&&(Tt=1-Tt),i.clearDepth(Tt))},reset:function(){V=!1,q=null,st=null,ut=null,k=!1}}}function r(){let V=!1,k=null,q=null,st=null,ut=null,Tt=null,mt=null,It=null,Ct=null;return{setTest:function(bt){V||(bt?Rt(i.STENCIL_TEST):Gt(i.STENCIL_TEST))},setMask:function(bt){k!==bt&&!V&&(i.stencilMask(bt),k=bt)},setFunc:function(bt,Ft,_t){(q!==bt||st!==Ft||ut!==_t)&&(i.stencilFunc(bt,Ft,_t),q=bt,st=Ft,ut=_t)},setOp:function(bt,Ft,_t){(Tt!==bt||mt!==Ft||It!==_t)&&(i.stencilOp(bt,Ft,_t),Tt=bt,mt=Ft,It=_t)},setLocked:function(bt){V=bt},setClear:function(bt){Ct!==bt&&(i.clearStencil(bt),Ct=bt)},reset:function(){V=!1,k=null,q=null,st=null,ut=null,Tt=null,mt=null,It=null,Ct=null}}}let s=new e,o=new n,a=new r,l={},c=new WeakMap,u={},d={},h={},f=new WeakMap,p=[],x=null,g=!1,_=null,S=null,w=null,v=null,y=null,b=null,m=null,M=new Ue(0,0,0),A=0,T=!1,L=null,O=null,Y=null,F=null,H=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,et=0,J=i.getParameter(i.VERSION);J.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(J)[1]),z=et>=1):J.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),z=et>=2);let D=null,rt={},it=i.getParameter(i.SCISSOR_BOX),ft=i.getParameter(i.VIEWPORT),G=new Be().fromArray(it),xt=new Be().fromArray(ft);function dt(V,k,q,st){let ut=new Uint8Array(4),Tt=i.createTexture();i.bindTexture(V,Tt),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let mt=0;mt<q;mt++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(k,0,i.RGBA,1,1,st,0,i.RGBA,i.UNSIGNED_BYTE,ut):i.texImage2D(k+mt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ut);return Tt}let Nt={};Nt[i.TEXTURE_2D]=dt(i.TEXTURE_2D,i.TEXTURE_2D,1),Nt[i.TEXTURE_CUBE_MAP]=dt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Nt[i.TEXTURE_2D_ARRAY]=dt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Nt[i.TEXTURE_3D]=dt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Rt(i.DEPTH_TEST),o.setFunc(Pa),B(!1),ht(Sm),Rt(i.CULL_FACE),lt(Oo);function Rt(V){u[V]!==!0&&(i.enable(V),u[V]=!0)}function Gt(V){u[V]!==!1&&(i.disable(V),u[V]=!1)}function $t(V,k){return h[V]!==k?(i.bindFramebuffer(V,k),h[V]=k,V===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=k),V===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=k),!0):!1}function zt(V,k){let q=p,st=!1;if(V){q=f.get(k),q===void 0&&(q=[],f.set(k,q));let ut=V.textures;if(q.length!==ut.length||q[0]!==i.COLOR_ATTACHMENT0){for(let Tt=0,mt=ut.length;Tt<mt;Tt++)q[Tt]=i.COLOR_ATTACHMENT0+Tt;q.length=ut.length,st=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,st=!0);st&&i.drawBuffers(q)}function E(V){return x!==V?(i.useProgram(V),x=V,!0):!1}let R={[ds]:i.FUNC_ADD,[Yx]:i.FUNC_SUBTRACT,[$x]:i.FUNC_REVERSE_SUBTRACT};R[Zx]=i.MIN,R[Jx]=i.MAX;let $={[Kx]:i.ZERO,[fc]:i.ONE,[jx]:i.SRC_COLOR,[Em]:i.SRC_ALPHA,[rv]:i.SRC_ALPHA_SATURATE,[nv]:i.DST_COLOR,[tv]:i.DST_ALPHA,[Qx]:i.ONE_MINUS_SRC_COLOR,[za]:i.ONE_MINUS_SRC_ALPHA,[iv]:i.ONE_MINUS_DST_COLOR,[ev]:i.ONE_MINUS_DST_ALPHA,[sv]:i.CONSTANT_COLOR,[ov]:i.ONE_MINUS_CONSTANT_COLOR,[av]:i.CONSTANT_ALPHA,[lv]:i.ONE_MINUS_CONSTANT_ALPHA};function lt(V,k,q,st,ut,Tt,mt,It,Ct,bt){if(V===Oo){g===!0&&(Gt(i.BLEND),g=!1);return}if(g===!1&&(Rt(i.BLEND),g=!0),V!==Jh){if(V!==_||bt!==T){if((S!==ds||y!==ds)&&(i.blendEquation(i.FUNC_ADD),S=ds,y=ds),bt)switch(V){case ka:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bm:i.blendFunc(i.ONE,i.ONE);break;case wm:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Tm:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ce("WebGLState: Invalid blending: ",V);break}else switch(V){case ka:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bm:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case wm:ce("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Tm:ce("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ce("WebGLState: Invalid blending: ",V);break}w=null,v=null,b=null,m=null,M.set(0,0,0),A=0,_=V,T=bt}return}ut=ut||k,Tt=Tt||q,mt=mt||st,(k!==S||ut!==y)&&(i.blendEquationSeparate(R[k],R[ut]),S=k,y=ut),(q!==w||st!==v||Tt!==b||mt!==m)&&(i.blendFuncSeparate($[q],$[st],$[Tt],$[mt]),w=q,v=st,b=Tt,m=mt),(It.equals(M)===!1||Ct!==A)&&(i.blendColor(It.r,It.g,It.b,Ct),M.copy(It),A=Ct),_=V,T=!1}function vt(V,k){V.side===Or?Gt(i.CULL_FACE):Rt(i.CULL_FACE);let q=V.side===di;k&&(q=!q),B(q),V.blending===ka&&V.transparent===!1?lt(Oo):lt(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),o.setFunc(V.depthFunc),o.setTest(V.depthTest),o.setMask(V.depthWrite),s.setMask(V.colorWrite);let st=V.stencilWrite;a.setTest(st),st&&(a.setMask(V.stencilWriteMask),a.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),a.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),wt(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?Rt(i.SAMPLE_ALPHA_TO_COVERAGE):Gt(i.SAMPLE_ALPHA_TO_COVERAGE)}function B(V){L!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),L=V)}function ht(V){V!==Wx?(Rt(i.CULL_FACE),V!==O&&(V===Sm?i.cullFace(i.BACK):V===Xx?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Gt(i.CULL_FACE),O=V}function at(V){V!==Y&&(z&&i.lineWidth(V),Y=V)}function wt(V,k,q){V?(Rt(i.POLYGON_OFFSET_FILL),(F!==k||H!==q)&&(F=k,H=q,o.getReversed()&&(k=-k,q=-q),i.polygonOffset(k,q))):Gt(i.POLYGON_OFFSET_FILL)}function gt(V){V?Rt(i.SCISSOR_TEST):Gt(i.SCISSOR_TEST)}function X(V){V===void 0&&(V=i.TEXTURE0+W-1),D!==V&&(i.activeTexture(V),D=V)}function nt(V,k,q){q===void 0&&(D===null?q=i.TEXTURE0+W-1:q=D);let st=rt[q];st===void 0&&(st={type:void 0,texture:void 0},rt[q]=st),(st.type!==V||st.texture!==k)&&(D!==q&&(i.activeTexture(q),D=q),i.bindTexture(V,k||Nt[V]),st.type=V,st.texture=k)}function U(){let V=rt[D];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function Ot(){try{i.compressedTexImage2D(...arguments)}catch(V){ce("WebGLState:",V)}}function tt(){try{i.compressedTexImage3D(...arguments)}catch(V){ce("WebGLState:",V)}}function Mt(){try{i.texSubImage2D(...arguments)}catch(V){ce("WebGLState:",V)}}function ct(){try{i.texSubImage3D(...arguments)}catch(V){ce("WebGLState:",V)}}function Yt(){try{i.compressedTexSubImage2D(...arguments)}catch(V){ce("WebGLState:",V)}}function Vt(){try{i.compressedTexSubImage3D(...arguments)}catch(V){ce("WebGLState:",V)}}function Ht(){try{i.texStorage2D(...arguments)}catch(V){ce("WebGLState:",V)}}function N(){try{i.texStorage3D(...arguments)}catch(V){ce("WebGLState:",V)}}function C(){try{i.texImage2D(...arguments)}catch(V){ce("WebGLState:",V)}}function ot(){try{i.texImage3D(...arguments)}catch(V){ce("WebGLState:",V)}}function K(V){return d[V]!==void 0?d[V]:i.getParameter(V)}function pt(V,k){d[V]!==k&&(i.pixelStorei(V,k),d[V]=k)}function Pt(V){G.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),G.copy(V))}function Dt(V){xt.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),xt.copy(V))}function j(V,k){let q=c.get(k);q===void 0&&(q=new WeakMap,c.set(k,q));let st=q.get(V);st===void 0&&(st=i.getUniformBlockIndex(k,V.name),i.uniformBlockBinding(k,st,st),q.set(V,st))}function St(V,k,q){let ut=c.get(k).get(V);l[ut]!==q&&(i.bindBufferBase(i.UNIFORM_BUFFER,ut,q),l[ut]=q)}function Bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},d={},D=null,rt={},h={},l={},f=new WeakMap,p=[],x=null,g=!1,_=null,S=null,w=null,v=null,y=null,b=null,m=null,M=new Ue(0,0,0),A=0,T=!1,L=null,O=null,Y=null,F=null,H=null,G.set(0,0,i.canvas.width,i.canvas.height),xt.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:Rt,disable:Gt,bindFramebuffer:$t,drawBuffers:zt,useProgram:E,setBlending:lt,setMaterial:vt,setFlipSided:B,setCullFace:ht,setLineWidth:at,setPolygonOffset:wt,setScissorTest:gt,activeTexture:X,bindTexture:nt,unbindTexture:U,compressedTexImage2D:Ot,compressedTexImage3D:tt,texImage2D:C,texImage3D:ot,pixelStorei:pt,getParameter:K,updateUBOMapping:j,uniformBlockBinding:St,texStorage2D:Ht,texStorage3D:N,texSubImage2D:Mt,texSubImage3D:ct,compressedTexSubImage2D:Yt,compressedTexSubImage3D:Vt,scissor:Pt,viewport:Dt,reset:Bt}}function N2(i,t,e,n,r,s,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Se,u=new WeakMap,d=new Set,h,f=new WeakMap,p=new Set,x=new FinalizationRegistry(N=>p.delete(N)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(N,C){return g?new OffscreenCanvas(N,C):jl("canvas")}function S(N,C,ot){let K=1,pt=Ht(N);if((pt.width>ot||pt.height>ot)&&(K=ot/Math.max(pt.width,pt.height)),K<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let Pt=Math.floor(K*pt.width),Dt=Math.floor(K*pt.height);h===void 0&&(h=_(Pt,Dt));let j=C?_(Pt,Dt):h;return j.width=Pt,j.height=Dt,j.getContext("2d").drawImage(N,0,0,Pt,Dt),le("WebGLRenderer: Texture has been resized from ("+pt.width+"x"+pt.height+") to ("+Pt+"x"+Dt+")."),j}else return"data"in N&&le("WebGLRenderer: Image in DataTexture is too big ("+pt.width+"x"+pt.height+")."),N;return N}function w(N){return N.generateMipmaps}function v(N){i.generateMipmap(N)}function y(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(N,C,ot,K,pt,Pt=!1){if(N!==null){if(i[N]!==void 0)return i[N];le("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let Dt;K&&(Dt=t.get("EXT_texture_norm16"),Dt||le("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=C;if(C===i.RED&&(ot===i.FLOAT&&(j=i.R32F),ot===i.HALF_FLOAT&&(j=i.R16F),ot===i.UNSIGNED_BYTE&&(j=i.R8),ot===i.UNSIGNED_SHORT&&Dt&&(j=Dt.R16_EXT),ot===i.SHORT&&Dt&&(j=Dt.R16_SNORM_EXT)),C===i.RED_INTEGER&&(ot===i.UNSIGNED_BYTE&&(j=i.R8UI),ot===i.UNSIGNED_SHORT&&(j=i.R16UI),ot===i.UNSIGNED_INT&&(j=i.R32UI),ot===i.BYTE&&(j=i.R8I),ot===i.SHORT&&(j=i.R16I),ot===i.INT&&(j=i.R32I)),C===i.RG&&(ot===i.FLOAT&&(j=i.RG32F),ot===i.HALF_FLOAT&&(j=i.RG16F),ot===i.UNSIGNED_BYTE&&(j=i.RG8),ot===i.UNSIGNED_SHORT&&Dt&&(j=Dt.RG16_EXT),ot===i.SHORT&&Dt&&(j=Dt.RG16_SNORM_EXT)),C===i.RG_INTEGER&&(ot===i.UNSIGNED_BYTE&&(j=i.RG8UI),ot===i.UNSIGNED_SHORT&&(j=i.RG16UI),ot===i.UNSIGNED_INT&&(j=i.RG32UI),ot===i.BYTE&&(j=i.RG8I),ot===i.SHORT&&(j=i.RG16I),ot===i.INT&&(j=i.RG32I)),C===i.RGB_INTEGER&&(ot===i.UNSIGNED_BYTE&&(j=i.RGB8UI),ot===i.UNSIGNED_SHORT&&(j=i.RGB16UI),ot===i.UNSIGNED_INT&&(j=i.RGB32UI),ot===i.BYTE&&(j=i.RGB8I),ot===i.SHORT&&(j=i.RGB16I),ot===i.INT&&(j=i.RGB32I)),C===i.RGBA_INTEGER&&(ot===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),ot===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),ot===i.UNSIGNED_INT&&(j=i.RGBA32UI),ot===i.BYTE&&(j=i.RGBA8I),ot===i.SHORT&&(j=i.RGBA16I),ot===i.INT&&(j=i.RGBA32I)),C===i.RGB&&(ot===i.UNSIGNED_SHORT&&Dt&&(j=Dt.RGB16_EXT),ot===i.SHORT&&Dt&&(j=Dt.RGB16_SNORM_EXT),ot===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),ot===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),C===i.RGBA){let St=Pt?Jl:Ie.getTransfer(pt);ot===i.FLOAT&&(j=i.RGBA32F),ot===i.HALF_FLOAT&&(j=i.RGBA16F),ot===i.UNSIGNED_BYTE&&(j=St===Ge?i.SRGB8_ALPHA8:i.RGBA8),ot===i.UNSIGNED_SHORT&&Dt&&(j=Dt.RGBA16_EXT),ot===i.SHORT&&Dt&&(j=Dt.RGBA16_SNORM_EXT),ot===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),ot===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function m(N,C){let ot;return N?C===null||C===yr||C===Bo?ot=i.DEPTH24_STENCIL8:C===Mr?ot=i.DEPTH32F_STENCIL8:C===Va&&(ot=i.DEPTH24_STENCIL8,le("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===yr||C===Bo?ot=i.DEPTH_COMPONENT24:C===Mr?ot=i.DEPTH_COMPONENT32F:C===Va&&(ot=i.DEPTH_COMPONENT16),ot}function M(N,C){return w(N)===!0||N.isFramebufferTexture&&N.minFilter!==Nn&&N.minFilter!==Cn?Math.log2(Math.max(C.width,C.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?C.mipmaps.length:1}function A(N){let C=new WeakRef(N);n.get(N).__ref=C,p.add(C),x.register(N,C,C)}function T(N){let C=n.get(N).__ref;C!==void 0&&(p.delete(C),x.unregister(C))}function L(N){Y(N.target)}function O(N){F(N.target)}function Y(N){N.removeEventListener("dispose",L),T(N),W(N),N.isVideoTexture&&u.delete(N),N.isHTMLTexture&&d.delete(N)}function F(N){N.removeEventListener("dispose",O),T(N),et(N)}function H(){for(let N of p){let C=N.deref();C!==void 0&&(C.isRenderTarget===!0?F(C):Y(C))}p.clear(),d.clear()}function W(N){let C=n.get(N);if(C.__webglInit===void 0)return;let ot=N.source,K=f.get(ot);if(K){let pt=K[C.__cacheKey];pt.usedTimes--,pt.usedTimes===0&&z(N),Object.keys(K).length===0&&f.delete(ot)}n.remove(N)}function z(N){let C=n.get(N);i.deleteTexture(C.__webglTexture);let ot=N.source,K=f.get(ot);delete K[C.__cacheKey],o.memory.textures--}function et(N){let C=n.get(N);C.__depthDisposeCallback&&C.__depthDisposeCallback();let ot=N.depthTexture;if(ot&&ot.renderTarget===N&&Y(ot),N.isWebGLCubeRenderTarget)for(let pt=0;pt<6;pt++){if(Array.isArray(C.__webglFramebuffer[pt]))for(let Pt=0;Pt<C.__webglFramebuffer[pt].length;Pt++)i.deleteFramebuffer(C.__webglFramebuffer[pt][Pt]);else i.deleteFramebuffer(C.__webglFramebuffer[pt]);C.__webglDepthbuffer&&i.deleteRenderbuffer(C.__webglDepthbuffer[pt])}else{if(Array.isArray(C.__webglFramebuffer))for(let pt=0;pt<C.__webglFramebuffer.length;pt++)i.deleteFramebuffer(C.__webglFramebuffer[pt]);else i.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&i.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&i.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let pt=0;pt<C.__webglColorRenderbuffer.length;pt++)C.__webglColorRenderbuffer[pt]&&i.deleteRenderbuffer(C.__webglColorRenderbuffer[pt]);C.__webglDepthRenderbuffer&&i.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let K=N.textures;for(let pt=0,Pt=K.length;pt<Pt;pt++){let Dt=n.get(K[pt]);Dt.__webglTexture&&(i.deleteTexture(Dt.__webglTexture),o.memory.textures--),n.remove(K[pt])}n.remove(N)}let J=0;function D(){J=0}function rt(){return J}function it(N){J=N}function ft(){let N=J;return N>=r.maxTextures&&le("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+r.maxTextures),J+=1,N}function G(N){let C=[];return C.push(N.wrapS),C.push(N.wrapT),C.push(N.wrapR||0),C.push(N.magFilter),C.push(N.minFilter),C.push(N.anisotropy),C.push(N.internalFormat),C.push(N.format),C.push(N.type),C.push(N.generateMipmaps),C.push(N.mipmapsAutoUpdate),C.push(N.premultiplyAlpha),C.push(N.flipY),C.push(N.unpackAlignment),C.push(N.colorSpace),C.join()}function xt(N,C){let ot=n.get(N);if(N.isVideoTexture&&Yt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&ot.__version!==N.version){let K=N.image;if(K===null)le("WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)le("WebGLRenderer: Texture marked for update but image is incomplete");else{vt(ot,N,C);return}}else N.isExternalTexture&&(ot.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,ot.__webglTexture,i.TEXTURE0+C)}function dt(N,C){let ot=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&ot.__version!==N.version){vt(ot,N,C);return}else N.isExternalTexture&&(ot.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,ot.__webglTexture,i.TEXTURE0+C)}function Nt(N,C){let ot=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&ot.__version!==N.version){vt(ot,N,C);return}e.bindTexture(i.TEXTURE_3D,ot.__webglTexture,i.TEXTURE0+C)}function Rt(N,C){let ot=n.get(N);if(N.version>0&&ot.__version!==N.version){B(ot,N,C);return}e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture,i.TEXTURE0+C)}let Gt={[wh]:i.REPEAT,[Dr]:i.CLAMP_TO_EDGE,[Th]:i.MIRRORED_REPEAT},$t={[Nn]:i.NEAREST,[hv]:i.NEAREST_MIPMAP_NEAREST,[dc]:i.NEAREST_MIPMAP_LINEAR,[Cn]:i.LINEAR,[Qh]:i.LINEAR_MIPMAP_NEAREST,[ps]:i.LINEAR_MIPMAP_LINEAR},zt={[mv]:i.NEVER,[qm]:i.ALWAYS,[gv]:i.LESS,[Wm]:i.LEQUAL,[_v]:i.EQUAL,[Xm]:i.GEQUAL,[xv]:i.GREATER,[vv]:i.NOTEQUAL};function E(N,C){if(C.type===Mr&&t.has("OES_texture_float_linear")===!1&&(C.magFilter===Cn||C.magFilter===Qh||C.magFilter===dc||C.magFilter===ps||C.minFilter===Cn||C.minFilter===Qh||C.minFilter===dc||C.minFilter===ps)&&le("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(N,i.TEXTURE_WRAP_S,Gt[C.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,Gt[C.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,Gt[C.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,$t[C.magFilter]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,$t[C.minFilter]),C.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,zt[C.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===Nn||C.minFilter!==dc&&C.minFilter!==ps||C.type===Mr&&t.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||n.get(C).__currentAnisotropy){let ot=t.get("EXT_texture_filter_anisotropic");i.texParameterf(N,ot.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,r.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy}}}function R(N,C){let ot=!1;N.__webglInit===void 0&&(N.__webglInit=!0,C.addEventListener("dispose",L),A(C));let K=C.source,pt=f.get(K);pt===void 0&&(pt={},f.set(K,pt));let Pt=G(C);if(Pt!==N.__cacheKey){pt[Pt]===void 0&&(pt[Pt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,ot=!0),pt[Pt].usedTimes++;let Dt=pt[N.__cacheKey];Dt!==void 0&&(pt[N.__cacheKey].usedTimes--,Dt.usedTimes===0&&z(C)),N.__cacheKey=Pt,N.__webglTexture=pt[Pt].texture}return ot}function $(N,C,ot){return Math.floor(Math.floor(N/ot)/C)}function lt(N,C,ot,K){let Pt=N.updateRanges;if(Pt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,C.width,C.height,ot,K,C.data);else{Pt.sort((V,k)=>V.start-k.start);let Dt=0;for(let V=1;V<Pt.length;V++){let k=Pt[Dt],q=Pt[V],st=k.start+k.count,ut=$(q.start,C.width,4),Tt=$(k.start,C.width,4);q.start<=st+1&&ut===Tt&&$(q.start+q.count-1,C.width,4)===ut?k.count=Math.max(k.count,q.start+q.count-k.start):(++Dt,Pt[Dt]=q)}Pt.length=Dt+1;let j=e.getParameter(i.UNPACK_ROW_LENGTH),St=e.getParameter(i.UNPACK_SKIP_PIXELS),Bt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,C.width);for(let V=0,k=Pt.length;V<k;V++){let q=Pt[V],st=Math.floor(q.start/4),ut=Math.ceil(q.count/4),Tt=st%C.width,mt=Math.floor(st/C.width),It=ut,Ct=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Tt),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt),e.texSubImage2D(i.TEXTURE_2D,0,Tt,mt,It,Ct,ot,K,C.data)}N.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,j),e.pixelStorei(i.UNPACK_SKIP_PIXELS,St),e.pixelStorei(i.UNPACK_SKIP_ROWS,Bt)}}function vt(N,C,ot){let K=i.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(K=i.TEXTURE_2D_ARRAY),C.isData3DTexture&&(K=i.TEXTURE_3D);let pt=R(N,C),Pt=C.source;e.bindTexture(K,N.__webglTexture,i.TEXTURE0+ot);let Dt=n.get(Pt);if(Pt.version!==Dt.__version||pt===!0){if(e.activeTexture(i.TEXTURE0+ot),(typeof ImageBitmap<"u"&&C.image instanceof ImageBitmap)===!1){let Ct=Ie.getPrimaries(Ie.workingColorSpace),bt=C.colorSpace===gs?null:Ie.getPrimaries(C.colorSpace),Ft=C.colorSpace===gs||Ct===bt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ft)}e.pixelStorei(i.UNPACK_ALIGNMENT,C.unpackAlignment);let St=S(C.image,!1,r.maxTextureSize);St=Vt(C,St);let Bt=s.convert(C.format,C.colorSpace),V=s.convert(C.type),k=b(C.internalFormat,Bt,V,C.normalized,C.colorSpace,C.isVideoTexture);E(K,C);let q,st=C.mipmaps,ut=C.isVideoTexture!==!0,Tt=Dt.__version===void 0||pt===!0,mt=Pt.dataReady,It=M(C,St);if(C.isDepthTexture)k=m(C.format===ms,C.type),Tt&&(ut?e.texStorage2D(i.TEXTURE_2D,1,k,St.width,St.height):e.texImage2D(i.TEXTURE_2D,0,k,St.width,St.height,0,Bt,V,null));else if(C.isDataTexture)if(st.length>0){ut&&Tt&&e.texStorage2D(i.TEXTURE_2D,It,k,st[0].width,st[0].height);for(let Ct=0,bt=st.length;Ct<bt;Ct++)q=st[Ct],ut?mt&&e.texSubImage2D(i.TEXTURE_2D,Ct,0,0,q.width,q.height,Bt,V,q.data):e.texImage2D(i.TEXTURE_2D,Ct,k,q.width,q.height,0,Bt,V,q.data);C.generateMipmaps=!1}else ut?(Tt&&e.texStorage2D(i.TEXTURE_2D,It,k,St.width,St.height),mt&&lt(C,St,Bt,V)):e.texImage2D(i.TEXTURE_2D,0,k,St.width,St.height,0,Bt,V,St.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){ut&&Tt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,It,k,st[0].width,st[0].height,St.depth);for(let Ct=0,bt=st.length;Ct<bt;Ct++)if(q=st[Ct],C.format!==br)if(Bt!==null)if(ut){if(mt)if(C.layerUpdates.size>0){let Ft=t0(q.width,q.height,C.format,C.type);for(let _t of C.layerUpdates){let Xt=q.data.subarray(_t*Ft/q.data.BYTES_PER_ELEMENT,(_t+1)*Ft/q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Ct,0,0,_t,q.width,q.height,1,Bt,Xt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Ct,0,0,0,q.width,q.height,St.depth,Bt,q.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Ct,k,q.width,q.height,St.depth,0,q.data,0,0);else le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ut?mt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Ct,0,0,0,q.width,q.height,St.depth,Bt,V,q.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Ct,k,q.width,q.height,St.depth,0,Bt,V,q.data);C.layerUpdates.size>0&&C.clearLayerUpdates()}else{ut&&Tt&&e.texStorage2D(i.TEXTURE_2D,It,k,st[0].width,st[0].height);for(let Ct=0,bt=st.length;Ct<bt;Ct++)q=st[Ct],C.format!==br?Bt!==null?ut?mt&&e.compressedTexSubImage2D(i.TEXTURE_2D,Ct,0,0,q.width,q.height,Bt,q.data):e.compressedTexImage2D(i.TEXTURE_2D,Ct,k,q.width,q.height,0,q.data):le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ut?mt&&e.texSubImage2D(i.TEXTURE_2D,Ct,0,0,q.width,q.height,Bt,V,q.data):e.texImage2D(i.TEXTURE_2D,Ct,k,q.width,q.height,0,Bt,V,q.data)}else if(C.isDataArrayTexture)if(ut){if(Tt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,It,k,St.width,St.height,St.depth),mt)if(C.layerUpdates.size>0){let Ct=t0(St.width,St.height,C.format,C.type);for(let bt of C.layerUpdates){let Ft=St.data.subarray(bt*Ct/St.data.BYTES_PER_ELEMENT,(bt+1)*Ct/St.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,bt,St.width,St.height,1,Bt,V,Ft)}C.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,St.width,St.height,St.depth,Bt,V,St.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,k,St.width,St.height,St.depth,0,Bt,V,St.data);else if(C.isData3DTexture)ut?(Tt&&e.texStorage3D(i.TEXTURE_3D,It,k,St.width,St.height,St.depth),mt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,St.width,St.height,St.depth,Bt,V,St.data)):e.texImage3D(i.TEXTURE_3D,0,k,St.width,St.height,St.depth,0,Bt,V,St.data);else if(C.isFramebufferTexture){if(Tt)if(ut)e.texStorage2D(i.TEXTURE_2D,It,k,St.width,St.height);else{let Ct=St.width,bt=St.height;for(let Ft=0;Ft<It;Ft++)e.texImage2D(i.TEXTURE_2D,Ft,k,Ct,bt,0,Bt,V,null),Ct>>=1,bt>>=1}}else if(C.isHTMLTexture){if("texElementImage2D"in i){let Ct=i.canvas;if(Ct.hasAttribute("layoutsubtree")||Ct.setAttribute("layoutsubtree","true"),St.parentNode!==Ct){Ct.appendChild(St),d.add(C),Ct.onpaint=bt=>{let Ft=bt.changedElements;for(let _t of d)Ft.includes(_t.image)&&(_t.needsUpdate=!0)},Ct.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,St);else{let Ft=i.RGBA,_t=i.RGBA,Xt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ft,_t,Xt,St)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(st.length>0){if(ut&&Tt){let Ct=Ht(st[0]);e.texStorage2D(i.TEXTURE_2D,It,k,Ct.width,Ct.height)}for(let Ct=0,bt=st.length;Ct<bt;Ct++)q=st[Ct],ut?mt&&e.texSubImage2D(i.TEXTURE_2D,Ct,0,0,Bt,V,q):e.texImage2D(i.TEXTURE_2D,Ct,k,Bt,V,q);C.generateMipmaps=!1}else if(ut){if(Tt){let Ct=Ht(St);e.texStorage2D(i.TEXTURE_2D,It,k,Ct.width,Ct.height)}mt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Bt,V,St)}else e.texImage2D(i.TEXTURE_2D,0,k,Bt,V,St);w(C)&&C.mipmapsAutoUpdate===!0&&v(K),Dt.__version=Pt.version,C.onUpdate&&C.onUpdate(C)}N.__version=C.version}function B(N,C,ot){if(C.image.length!==6)return;let K=R(N,C),pt=C.source;e.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+ot);let Pt=n.get(pt);if(pt.version!==Pt.__version||K===!0){e.activeTexture(i.TEXTURE0+ot);let Dt=Ie.getPrimaries(Ie.workingColorSpace),j=C.colorSpace===gs?null:Ie.getPrimaries(C.colorSpace),St=C.colorSpace===gs||Dt===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,C.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,St);let Bt=C.isCompressedTexture||C.image[0].isCompressedTexture,V=C.image[0]&&C.image[0].isDataTexture,k=[];for(let _t=0;_t<6;_t++)!Bt&&!V?k[_t]=S(C.image[_t],!0,r.maxCubemapSize):k[_t]=V?C.image[_t].image:C.image[_t],k[_t]=Vt(C,k[_t]);let q=k[0],st=s.convert(C.format,C.colorSpace),ut=s.convert(C.type),Tt=b(C.internalFormat,st,ut,C.normalized,C.colorSpace),mt=C.isVideoTexture!==!0,It=Pt.__version===void 0||K===!0,Ct=pt.dataReady,bt=M(C,q);E(i.TEXTURE_CUBE_MAP,C);let Ft;if(C.isDepthTexture){if(Tt=m(C.format===ms,C.type),It)if(mt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Tt,q.width,q.height);else for(let _t=0;_t<6;_t++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Tt,q.width,q.height,0,st,ut,null)}else if(Bt){mt&&It&&e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Tt,q.width,q.height);for(let _t=0;_t<6;_t++){Ft=k[_t].mipmaps;for(let Xt=0;Xt<Ft.length;Xt++){let ae=Ft[Xt];C.format!==br?st!==null?mt?Ct&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt,0,0,ae.width,ae.height,st,ae.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt,Tt,ae.width,ae.height,0,ae.data):le("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):mt?Ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt,0,0,ae.width,ae.height,st,ut,ae.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt,Tt,ae.width,ae.height,0,st,ut,ae.data)}}}else{if(Ft=C.mipmaps,mt&&It){Ft.length>0&&bt++;let _t=Ht(k[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,bt,Tt,_t.width,_t.height)}for(let _t=0;_t<6;_t++)if(V){mt?Ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,k[_t].width,k[_t].height,st,ut,k[_t].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Tt,k[_t].width,k[_t].height,0,st,ut,k[_t].data);for(let Xt=0;Xt<Ft.length;Xt++){let ne=Ft[Xt].image[_t].image;mt?Ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt+1,0,0,ne.width,ne.height,st,ut,ne.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt+1,Tt,ne.width,ne.height,0,st,ut,ne.data)}}else{mt?Ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,st,ut,k[_t]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Tt,st,ut,k[_t]);for(let Xt=0;Xt<Ft.length;Xt++){let ae=Ft[Xt];mt?Ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt+1,0,0,st,ut,ae.image[_t]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Xt+1,Tt,st,ut,ae.image[_t])}}}w(C)&&C.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),Pt.__version=pt.version,C.onUpdate&&C.onUpdate(C)}N.__version=C.version}function ht(N,C,ot,K,pt,Pt){let Dt=s.convert(ot.format,ot.colorSpace),j=s.convert(ot.type),St=b(ot.internalFormat,Dt,j,ot.normalized,ot.colorSpace),Bt=n.get(C),V=n.get(ot);if(V.__renderTarget=C,!Bt.__hasExternalTextures){let k=Math.max(1,C.width>>Pt),q=Math.max(1,C.height>>Pt);pt===i.TEXTURE_3D||pt===i.TEXTURE_2D_ARRAY?e.texImage3D(pt,Pt,St,k,q,C.depth,0,Dt,j,null):e.texImage2D(pt,Pt,St,k,q,0,Dt,j,null)}e.bindFramebuffer(i.FRAMEBUFFER,N),ct(C)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,K,pt,V.__webglTexture,0,Mt(C)):(pt===i.TEXTURE_2D||pt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&pt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,K,pt,V.__webglTexture,Pt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function at(N,C,ot){if(i.bindRenderbuffer(i.RENDERBUFFER,N),C.depthBuffer){let K=C.depthTexture,pt=K&&K.isDepthTexture?K.type:null,Pt=m(C.stencilBuffer,pt),Dt=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ct(C)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Mt(C),Pt,C.width,C.height):ot?i.renderbufferStorageMultisample(i.RENDERBUFFER,Mt(C),Pt,C.width,C.height):i.renderbufferStorage(i.RENDERBUFFER,Pt,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Dt,i.RENDERBUFFER,N)}else{let K=C.textures;for(let pt=0;pt<K.length;pt++){let Pt=K[pt],Dt=s.convert(Pt.format,Pt.colorSpace),j=s.convert(Pt.type),St=b(Pt.internalFormat,Dt,j,Pt.normalized,Pt.colorSpace);ct(C)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Mt(C),St,C.width,C.height):ot?i.renderbufferStorageMultisample(i.RENDERBUFFER,Mt(C),St,C.width,C.height):i.renderbufferStorage(i.RENDERBUFFER,St,C.width,C.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function wt(N,C,ot){let K=C.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,N),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let pt=n.get(C.depthTexture);pt.__renderTarget=C;let Pt=K?C.depthTexture.image[0]:C.depthTexture.image;(!pt.__webglTexture||Pt.width!==C.width||Pt.height!==C.height)&&(Pt.width=C.width,Pt.height=C.height,C.depthTexture.needsUpdate=!0),K?Rt(C.depthTexture,0):xt(C.depthTexture,0);let Dt=pt.__webglTexture,j=Mt(C),St=K?i.TEXTURE_CUBE_MAP_POSITIVE_X+ot:i.TEXTURE_2D,Bt=C.depthTexture.format===ms?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(C.depthTexture.format===hs)ct(C)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Bt,St,Dt,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,Bt,St,Dt,0);else if(C.depthTexture.format===ms)ct(C)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Bt,St,Dt,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,Bt,St,Dt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function gt(N){let C=n.get(N),ot=N.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==N.depthTexture){let K=N.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),K){let pt=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,K.removeEventListener("dispose",pt)};K.addEventListener("dispose",pt),C.__depthDisposeCallback=pt}C.__boundDepthTexture=K}if(N.depthTexture&&!C.__autoAllocateDepthBuffer)if(ot)for(let K=0;K<6;K++)wt(C.__webglFramebuffer[K],N,K);else N.texture.mipmaps.length>0?wt(C.__webglFramebuffer[0],N,0):wt(C.__webglFramebuffer,N,0);else if(ot){C.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer[K]),C.__webglDepthbuffer[K]===void 0)C.__webglDepthbuffer[K]=i.createRenderbuffer(),at(C.__webglDepthbuffer[K],N,!1);else{let pt=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pt=C.__webglDepthbuffer[K];i.bindRenderbuffer(i.RENDERBUFFER,Pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,Pt)}}else if(N.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=i.createRenderbuffer(),at(C.__webglDepthbuffer,N,!1);else{let pt=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pt=C.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,Pt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function X(N,C,ot){let K=n.get(N);C!==void 0&&ht(K.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),ot!==void 0&&gt(N)}function nt(N){let C=N.texture,ot=n.get(N),K=n.get(C);N.addEventListener("dispose",O),A(N);let pt=N.textures,Pt=N.isWebGLCubeRenderTarget===!0,Dt=pt.length>1;if(Dt||(K.__webglTexture===void 0&&(K.__webglTexture=i.createTexture()),K.__version=C.version,o.memory.textures++),Pt){ot.__webglFramebuffer=[];for(let j=0;j<6;j++)if(C.mipmaps.length>0){ot.__webglFramebuffer[j]=[];for(let St=0;St<C.mipmaps.length;St++)ot.__webglFramebuffer[j][St]=i.createFramebuffer()}else ot.__webglFramebuffer[j]=i.createFramebuffer()}else{if(C.mipmaps.length>0){ot.__webglFramebuffer=[];for(let j=0;j<C.mipmaps.length;j++)ot.__webglFramebuffer[j]=i.createFramebuffer()}else ot.__webglFramebuffer=i.createFramebuffer();if(Dt)for(let j=0,St=pt.length;j<St;j++){let Bt=n.get(pt[j]);Bt.__webglTexture===void 0&&(Bt.__webglTexture=i.createTexture(),o.memory.textures++)}if(N.samples>0&&ct(N)===!1){ot.__webglMultisampledFramebuffer=i.createFramebuffer(),ot.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglMultisampledFramebuffer);for(let j=0;j<pt.length;j++){let St=pt[j];ot.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,ot.__webglColorRenderbuffer[j]);let Bt=s.convert(St.format,St.colorSpace),V=s.convert(St.type),k=b(St.internalFormat,Bt,V,St.normalized,St.colorSpace,N.isXRRenderTarget===!0),q=Mt(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,k,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,ot.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(ot.__webglDepthRenderbuffer=i.createRenderbuffer(),at(ot.__webglDepthRenderbuffer,N,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Pt){e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),E(i.TEXTURE_CUBE_MAP,C);for(let j=0;j<6;j++)if(C.mipmaps.length>0)for(let St=0;St<C.mipmaps.length;St++)ht(ot.__webglFramebuffer[j][St],N,C,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,St);else ht(ot.__webglFramebuffer[j],N,C,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);w(C)?v(i.TEXTURE_CUBE_MAP):C.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}else if(Dt){for(let j=0,St=pt.length;j<St;j++){let Bt=pt[j],V=n.get(Bt),k=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(k=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(k,V.__webglTexture),E(k,Bt),ht(ot.__webglFramebuffer,N,Bt,i.COLOR_ATTACHMENT0+j,k,0),w(Bt)&&v(k)}e.unbindTexture()}else{let j=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(j=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(j,K.__webglTexture),E(j,C),C.mipmaps.length>0)for(let St=0;St<C.mipmaps.length;St++)ht(ot.__webglFramebuffer[St],N,C,i.COLOR_ATTACHMENT0,j,St);else ht(ot.__webglFramebuffer,N,C,i.COLOR_ATTACHMENT0,j,0);w(C)?v(j):C.mipmaps.length>0&&i.texParameteri(j,i.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),e.unbindTexture()}N.depthBuffer&&gt(N)}function U(N){let C=N.textures;for(let ot=0,K=C.length;ot<K;ot++){let pt=C[ot];if(w(pt)&&pt.mipmapsAutoUpdate===!0){let Pt=y(N),Dt=n.get(pt).__webglTexture;e.bindTexture(Pt,Dt),v(Pt),e.unbindTexture()}}}let Ot=[];function tt(N){if(N.samples>0){if(ct(N)===!1){let C=N.textures,ot=N.width,K=N.height,pt=i.COLOR_BUFFER_BIT,Pt=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Dt=n.get(N),j=C.length>1;if(j)for(let Bt=0;Bt<C.length;Bt++)e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let Bt=0;Bt<C.length;Bt++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(pt|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(pt|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Dt.__webglColorRenderbuffer[Bt]);let V=n.get(C[Bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,V,0)}i.blitFramebuffer(0,0,ot,K,0,0,ot,K,pt,i.NEAREST),l===!0&&(Ot.length=0,Ot.push(i.COLOR_ATTACHMENT0+Bt),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&Ot.push(Pt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ot))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let Bt=0;Bt<C.length;Bt++){e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Bt,i.RENDERBUFFER,Dt.__webglColorRenderbuffer[Bt]);let V=n.get(C[Bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Bt,i.TEXTURE_2D,V,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&l){let C=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[C])}}}function Mt(N){return Math.min(r.maxSamples,N.samples)}function ct(N){let C=n.get(N);return N.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function Yt(N){let C=o.render.frame;u.get(N)!==C&&(u.set(N,C),N.update())}function Vt(N,C){let ot=N.colorSpace,K=N.format,pt=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||ot!==Zl&&ot!==gs&&(Ie.getTransfer(ot)===Ge?(K!==br||pt!==Yi)&&le("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ce("WebGLTextures: Unsupported texture color space:",ot)),C}function Ht(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(c.width=N.naturalWidth||N.width,c.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(c.width=N.displayWidth,c.height=N.displayHeight):(c.width=N.width,c.height=N.height),c}this.allocateTextureUnit=ft,this.resetTextureUnits=D,this.getTextureUnits=rt,this.setTextureUnits=it,this.setTexture2D=xt,this.setTexture2DArray=dt,this.setTexture3D=Nt,this.setTextureCube=Rt,this.rebindTextures=X,this.setupRenderTarget=nt,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=tt,this.setupDepthRenderbuffer=gt,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=ct,this.dispose=H}function F2(i,t){function e(n,r=gs){let s,o=Ie.getTransfer(r);if(n===Yi)return i.UNSIGNED_BYTE;if(n===ef)return i.UNSIGNED_SHORT_4_4_4_4;if(n===nf)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Bm)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===km)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Om)return i.BYTE;if(n===Um)return i.SHORT;if(n===Va)return i.UNSIGNED_SHORT;if(n===tf)return i.INT;if(n===yr)return i.UNSIGNED_INT;if(n===Mr)return i.FLOAT;if(n===Sr)return i.HALF_FLOAT;if(n===zm)return i.ALPHA;if(n===Gm)return i.RGB;if(n===br)return i.RGBA;if(n===hs)return i.DEPTH_COMPONENT;if(n===ms)return i.DEPTH_STENCIL;if(n===Vm)return i.RED;if(n===rf)return i.RED_INTEGER;if(n===Js)return i.RG;if(n===sf)return i.RG_INTEGER;if(n===of)return i.RGBA_INTEGER;if(n===pc||n===mc||n===gc||n===_c)if(o===Ge)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===pc)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===gc)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_c)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===pc)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mc)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===gc)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_c)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===af||n===lf||n===cf||n===uf)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===af)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===lf)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===cf)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===uf)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===hf||n===ff||n===df||n===pf||n===mf||n===xc||n===gf)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===hf||n===ff)return o===Ge?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===df)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(n===pf)return s.COMPRESSED_R11_EAC;if(n===mf)return s.COMPRESSED_SIGNED_R11_EAC;if(n===xc)return s.COMPRESSED_RG11_EAC;if(n===gf)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===_f||n===xf||n===vf||n===yf||n===Mf||n===Sf||n===bf||n===wf||n===Tf||n===Ef||n===Af||n===Cf||n===Rf||n===Pf)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===_f)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===vf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===yf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Mf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Sf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===wf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Tf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ef)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Af)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Cf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Rf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Pf)return o===Ge?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===If||n===Lf||n===Df)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===If)return o===Ge?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Lf)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Df)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Nf||n===Ff||n===vc||n===Of)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===Nf)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Ff)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===vc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Of)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Bo?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var O2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,U2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,p0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new lc(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Xi({vertexShader:O2,fragmentShader:U2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new lr(new Fo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},m0=class extends Nr{constructor(t,e){super();let n=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,u=null,d=null,h=null,f=null,p=null,x=typeof XRWebGLBinding<"u",g=new p0,_={},S=e.getContextAttributes(),w=null,v=null,y=[],b=[],m=new Se,M=null,A=null,T=new Vi;T.viewport=new Be;let L=new Vi;L.viewport=new Be;let O=[T,L],Y=new $h,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let xt=y[G];return xt===void 0&&(xt=new Da,y[G]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(G){let xt=y[G];return xt===void 0&&(xt=new Da,y[G]=xt),xt.getGripSpace()},this.getHand=function(G){let xt=y[G];return xt===void 0&&(xt=new Da,y[G]=xt),xt.getHandSpace()};function W(G){let xt=b.indexOf(G.inputSource);if(xt===-1)return;let dt=y[xt];dt!==void 0&&(dt.update(G.inputSource,G.frame,c||o),dt.dispatchEvent({type:G.type,data:G.inputSource}))}function z(){r.removeEventListener("select",W),r.removeEventListener("selectstart",W),r.removeEventListener("selectend",W),r.removeEventListener("squeeze",W),r.removeEventListener("squeezestart",W),r.removeEventListener("squeezeend",W),r.removeEventListener("end",z),r.removeEventListener("inputsourceschange",et);for(let G=0;G<y.length;G++){let xt=b[G];xt!==null&&(b[G]=null,y[G].disconnect(xt))}F=null,H=null,g.reset();for(let G in _)delete _[G];if(t.setRenderTarget(w),f=null,h=null,d=null,r=null,v=null,ft.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(m.width,m.height,!1),A!==null){let G=A.camera;G.fov=A.fov,G.zoom=A.zoom,G.updateProjectionMatrix(),A=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){s=G,n.isPresenting===!0&&le("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&le("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(r,e)),d},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(G){if(r=G,r!==null){if(w=t.getRenderTarget(),r.addEventListener("select",W),r.addEventListener("selectstart",W),r.addEventListener("selectend",W),r.addEventListener("squeeze",W),r.addEventListener("squeezestart",W),r.addEventListener("squeezeend",W),r.addEventListener("end",z),r.addEventListener("inputsourceschange",et),S.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(m),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let dt=null,Nt=null,Rt=null;S.depth&&(Rt=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=S.stencil?ms:hs,Nt=S.stencil?Bo:yr);let Gt={colorFormat:e.RGBA8,depthFormat:Rt,scaleFactor:s};d=this.getBinding(),h=d.createProjectionLayer(Gt),r.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),v=new Hi(h.textureWidth,h.textureHeight,{format:br,type:Yi,depthTexture:new fs(h.textureWidth,h.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let dt={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,e,dt),r.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new Hi(f.framebufferWidth,f.framebufferHeight,{format:br,type:Yi,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),ft.setContext(r),ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function et(G){for(let xt=0;xt<G.removed.length;xt++){let dt=G.removed[xt],Nt=b.indexOf(dt);Nt>=0&&(b[Nt]=null,y[Nt].disconnect(dt))}for(let xt=0;xt<G.added.length;xt++){let dt=G.added[xt],Nt=b.indexOf(dt);if(Nt===-1){for(let Gt=0;Gt<y.length;Gt++)if(Gt>=b.length){b.push(dt),Nt=Gt;break}else if(b[Gt]===null){b[Gt]=dt,Nt=Gt;break}if(Nt===-1)break}let Rt=y[Nt];Rt&&Rt.connect(dt)}}function J(G,xt){xt===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(xt.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(r===null)return;let xt=G.near,dt=G.far;g.texture!==null&&(g.depthNear>0&&(xt=g.depthNear),g.depthFar>0&&(dt=g.depthFar)),Y.near=L.near=T.near=xt,Y.far=L.far=T.far=dt,(F!==Y.near||H!==Y.far)&&(r.updateRenderState({depthNear:Y.near,depthFar:Y.far}),F=Y.near,H=Y.far),Y.layers.mask=G.layers.mask|6,T.layers.mask=Y.layers.mask&-5,L.layers.mask=Y.layers.mask&-3;let Nt=G.parent,Rt=Y.cameras;J(Y,Nt);for(let Gt=0;Gt<Rt.length;Gt++)J(Rt[Gt],Nt);Y.projectionMatrix.copy(T.projectionMatrix),Y.projectionMatrixInverse.copy(T.projectionMatrixInverse),A===null&&G.isPerspectiveCamera&&(A={camera:G,fov:G.fov,zoom:G.zoom}),D(G,Y,Nt)};function D(G,xt,dt){dt===null?G.matrix.copy(xt.matrixWorld):(G.matrix.copy(dt.matrixWorld),G.matrix.invert(),G.matrix.multiply(xt.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(xt.projectionMatrix),G.projectionMatrixInverse.copy(xt.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=Ah*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return Y},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function(G){l=G,h!==null&&(h.fixedFoveation=G),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(Y)},this.getCameraTexture=function(G){return _[G]};let rt=null;function it(G,xt){if(u=xt.getViewerPose(c||o),p=xt,u!==null){let dt=u.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let Nt=!1;dt.length!==Y.cameras.length&&(Y.cameras.length=0,Nt=!0);for(let zt=0;zt<dt.length;zt++){let E=dt[zt],R=null;if(f!==null)R=f.getViewport(E);else{let lt=d.getViewSubImage(h,E);R=lt.viewport,zt===0&&(t.setRenderTargetTextures(v,lt.colorTexture,lt.depthStencilTexture),t.setRenderTarget(v))}let $=O[zt];$===void 0&&($=new Vi,$.layers.enable(zt),$.viewport=new Be,O[zt]=$),$.matrix.fromArray(E.transform.matrix),$.matrix.decompose($.position,$.quaternion,$.scale),$.projectionMatrix.fromArray(E.projectionMatrix),$.projectionMatrixInverse.copy($.projectionMatrix).invert(),$.viewport.set(R.x,R.y,R.width,R.height),zt===0&&(Y.matrix.copy($.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale)),Nt===!0&&Y.cameras.push($)}let Rt=r.enabledFeatures;if(Rt&&Rt.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){d=n.getBinding();let zt=d.getDepthInformation(dt[0]);zt&&zt.isValid&&zt.texture&&g.init(zt,r.renderState)}if(Rt&&Rt.includes("camera-access")&&x){t.state.unbindTexture(),d=n.getBinding();for(let zt=0;zt<dt.length;zt++){let E=dt[zt].camera;if(E){let R=_[E];R||(R=new lc,_[E]=R);let $=d.getCameraImage(E);R.sourceTexture=$}}}}for(let dt=0;dt<y.length;dt++){let Nt=b[dt],Rt=y[dt];Nt!==null&&Rt!==void 0&&Rt.update(Nt,xt,c||o)}rt&&rt(G,xt),xt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:xt}),p=null}let ft=new Kv;ft.setAnimationLoop(it),this.setAnimationLoop=function(G){rt=G},this.dispose=function(){}}},B2=new cn,ay=new fe;ay.set(-1,0,0,0,1,0,0,0,1);function k2(i,t){function e(g,_){g.matrixAutoUpdate===!0&&g.updateMatrix(),_.value.copy(g.matrix)}function n(g,_){_.color.getRGB(g.fogColor.value,Km(i)),_.isFog?(g.fogNear.value=_.near,g.fogFar.value=_.far):_.isFogExp2&&(g.fogDensity.value=_.density)}function r(g,_,S,w,v){_.isNodeMaterial?_.uniformsNeedUpdate=!1:_.isMeshBasicMaterial?s(g,_):_.isMeshLambertMaterial?(s(g,_),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)):_.isMeshToonMaterial?(s(g,_),d(g,_)):_.isMeshPhongMaterial?(s(g,_),u(g,_),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)):_.isMeshStandardMaterial?(s(g,_),h(g,_),_.isMeshPhysicalMaterial&&f(g,_,v)):_.isMeshMatcapMaterial?(s(g,_),p(g,_)):_.isMeshDepthMaterial?s(g,_):_.isMeshDistanceMaterial?(s(g,_),x(g,_)):_.isMeshNormalMaterial?s(g,_):_.isLineBasicMaterial?(o(g,_),_.isLineDashedMaterial&&a(g,_)):_.isPointsMaterial?l(g,_,S,w):_.isSpriteMaterial?c(g,_):_.isShadowMaterial?(g.color.value.copy(_.color),g.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function s(g,_){g.opacity.value=_.opacity,_.color&&g.diffuse.value.copy(_.color),_.emissive&&g.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(g.map.value=_.map,e(_.map,g.mapTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.bumpMap&&(g.bumpMap.value=_.bumpMap,e(_.bumpMap,g.bumpMapTransform),g.bumpScale.value=_.bumpScale,_.side===di&&(g.bumpScale.value*=-1)),_.normalMap&&(g.normalMap.value=_.normalMap,e(_.normalMap,g.normalMapTransform),g.normalScale.value.copy(_.normalScale),_.side===di&&g.normalScale.value.negate()),_.displacementMap&&(g.displacementMap.value=_.displacementMap,e(_.displacementMap,g.displacementMapTransform),g.displacementScale.value=_.displacementScale,g.displacementBias.value=_.displacementBias),_.emissiveMap&&(g.emissiveMap.value=_.emissiveMap,e(_.emissiveMap,g.emissiveMapTransform)),_.specularMap&&(g.specularMap.value=_.specularMap,e(_.specularMap,g.specularMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest);let S=t.get(_),w=S.envMap,v=S.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(B2.makeRotationFromEuler(v)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(ay),g.reflectivity.value=_.reflectivity,g.ior.value=_.ior,g.refractionRatio.value=_.refractionRatio),_.lightMap&&(g.lightMap.value=_.lightMap,g.lightMapIntensity.value=_.lightMapIntensity,e(_.lightMap,g.lightMapTransform)),_.aoMap&&(g.aoMap.value=_.aoMap,g.aoMapIntensity.value=_.aoMapIntensity,e(_.aoMap,g.aoMapTransform))}function o(g,_){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,_.map&&(g.map.value=_.map,e(_.map,g.mapTransform))}function a(g,_){g.dashSize.value=_.dashSize,g.totalSize.value=_.dashSize+_.gapSize,g.scale.value=_.scale}function l(g,_,S,w){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,g.size.value=_.size*S,g.scale.value=w*.5,_.map&&(g.map.value=_.map,e(_.map,g.uvTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest)}function c(g,_){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,g.rotation.value=_.rotation,_.map&&(g.map.value=_.map,e(_.map,g.mapTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest)}function u(g,_){g.specular.value.copy(_.specular),g.shininess.value=Math.max(_.shininess,1e-4)}function d(g,_){_.gradientMap&&(g.gradientMap.value=_.gradientMap)}function h(g,_){g.metalness.value=_.metalness,_.metalnessMap&&(g.metalnessMap.value=_.metalnessMap,e(_.metalnessMap,g.metalnessMapTransform)),g.roughness.value=_.roughness,_.roughnessMap&&(g.roughnessMap.value=_.roughnessMap,e(_.roughnessMap,g.roughnessMapTransform)),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)}function f(g,_,S){g.ior.value=_.ior,_.diffuseRoughness>0&&(g.diffuseRoughness.value=_.diffuseRoughness,_.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=_.diffuseRoughnessMap,e(_.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),_.sheen>0&&(g.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),g.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(g.sheenColorMap.value=_.sheenColorMap,e(_.sheenColorMap,g.sheenColorMapTransform)),_.sheenRoughnessMap&&(g.sheenRoughnessMap.value=_.sheenRoughnessMap,e(_.sheenRoughnessMap,g.sheenRoughnessMapTransform))),_.clearcoat>0&&(g.clearcoat.value=_.clearcoat,g.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(g.clearcoatMap.value=_.clearcoatMap,e(_.clearcoatMap,g.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,e(_.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(g.clearcoatNormalMap.value=_.clearcoatNormalMap,e(_.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===di&&g.clearcoatNormalScale.value.negate())),_.dispersion>0&&(g.dispersion.value=_.dispersion),_.retroreflectivity>0&&(g.retroreflectivity.value=_.retroreflectivity),_.iridescence>0&&(g.iridescence.value=_.iridescence,g.iridescenceIOR.value=_.iridescenceIOR,g.iridescenceThicknessMinimum.value=_.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=_.iridescenceThicknessMaximum,_.iridescenceMap&&(g.iridescenceMap.value=_.iridescenceMap,e(_.iridescenceMap,g.iridescenceMapTransform)),_.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=_.iridescenceThicknessMap,e(_.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),_.transmission>0&&(g.transmission.value=_.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),_.transmissionMap&&(g.transmissionMap.value=_.transmissionMap,e(_.transmissionMap,g.transmissionMapTransform)),g.thickness.value=_.thickness,_.thicknessMap&&(g.thicknessMap.value=_.thicknessMap,e(_.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=_.attenuationDistance,g.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(g.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(g.anisotropyMap.value=_.anisotropyMap,e(_.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=_.specularIntensity,g.specularColor.value.copy(_.specularColor),_.specularColorMap&&(g.specularColorMap.value=_.specularColorMap,e(_.specularColorMap,g.specularColorMapTransform)),_.specularIntensityMap&&(g.specularIntensityMap.value=_.specularIntensityMap,e(_.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,_){_.matcap&&(g.matcap.value=_.matcap)}function x(g,_){let S=t.get(_).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function z2(i,t,e,n){let r={},s={};function o(S,w){let v=w.program;n.uniformBlockBinding(S,v,r[S.id])}function a(S,w){let v=r[S.id];v===void 0&&(p(S),v=l(S),r[S.id]=v,S.addEventListener("dispose",g));let y=w.program;n.updateUBOMapping(S,y);let b=t.render.frame;s[S.id]!==b&&(c(S),s[S.id]=b)}function l(S){let w=i.createBuffer(),v=S.__size,y=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,v,y),i.bindBuffer(i.UNIFORM_BUFFER,null),w}function c(S){let w=r[S.id],v=S.uniforms,y=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let b=0,m=v.length;b<m;b++){let M=v[b];if(Array.isArray(M))for(let A=0,T=M.length;A<T;A++)u(M[A],b,A,y);else u(M,b,0,y)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(S,w,v,y){if(h(S,w,v,y)===!0){let b=S.__offset,m=S.value;if(Array.isArray(m)){let M=0;for(let A=0;A<m.length;A++){let T=m[A],L=x(T,!0);d(T,S.__data,M),M+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else d(m,S.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,S.__data)}}function d(S,w,v){typeof S=="number"||typeof S=="boolean"?w[v]=S:S.isMatrix3?(w[v]=S.elements[0],w[v+1]=S.elements[1],w[v+2]=S.elements[2],w[v+3]=0,w[v+4]=S.elements[3],w[v+5]=S.elements[4],w[v+6]=S.elements[5],w[v+7]=0,w[v+8]=S.elements[6],w[v+9]=S.elements[7],w[v+10]=S.elements[8],w[v+11]=0):ArrayBuffer.isView(S)?w.set(S.subarray(0,w.length-v),v):S.toArray(w,v)}function h(S,w,v,y){let b=S.value,m=w+"_"+v;if(Array.isArray(b)){y[m]===void 0&&(y[m]=[]);let M=y[m],A=!1;for(let T=0;T<b.length;T++)f(b[T],M,T)===!0&&(A=!0);return A}return f(b,y,m)}function f(S,w,v){if(w[v]===void 0)return typeof S=="number"||typeof S=="boolean"?w[v]=S:ArrayBuffer.isView(S)?w[v]=S.slice():w[v]=S.clone(),!0;{let y=w[v];if(typeof S=="number"||typeof S=="boolean"){if(y!==S)return w[v]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(y.equals(S)===!1)return y.copy(S),!0}}return!1}function p(S){let w=S.uniforms,v=0,y=16;for(let m=0,M=w.length;m<M;m++){let A=Array.isArray(w[m])?w[m]:[w[m]];for(let T=0,L=A.length;T<L;T++){let O=A[T],Y=Array.isArray(O.value)?O.value:[O.value],F=Array.isArray(w[m])||Array.isArray(O.value),H=v;for(let z=0,et=Y.length;z<et;z++){let J=Y[z],D=x(J,F),rt=v%y,it=rt%D.boundary,ft=rt+it;v+=it,ft!==0&&y-ft<D.storage&&(v+=y-ft),z===0&&(H=v),v+=D.storage}let W=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new W((v-H)/Float32Array.BYTES_PER_ELEMENT),O.__offset=H}}let b=v%y;return b>0&&(v+=y-b),S.__size=v,S.__cache={},this}function x(S,w){let v={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(v.boundary=4,v.storage=4):S.isVector2?(v.boundary=8,v.storage=8):S.isVector3||S.isColor?(v.boundary=16,v.storage=12):S.isVector4?(v.boundary=16,v.storage=16):S.isMatrix3?(v.boundary=16,v.storage=48):S.isMatrix4?(v.boundary=16,v.storage=64):S.isTexture?le("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(v.boundary=16,v.storage=S.byteLength):le("WebGLRenderer: Unsupported uniform value type.",S),w===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(S){let w=S.target;w.removeEventListener("dispose",g),i.deleteBuffer(r[w.id]),delete r[w.id],delete s[w.id]}function _(){for(let S in r)i.deleteBuffer(r[S]);r={},s={}}return{bind:o,update:a,dispose:_}}var G2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Br=null;function V2(){return Br===null&&(Br=new Lh(G2,16,16,Js,Sr),Br.name="DFG_LUT",Br.minFilter=Cn,Br.magFilter=Cn,Br.wrapS=Dr,Br.wrapT=Dr,Br.generateMipmaps=!1,Br.needsUpdate=!0),Br}var zf=class{constructor(t={}){let{canvas:e=Mv(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=Yi}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=f,g=new Set([of,sf,rf]),_=new Set([Yi,yr,Va,Bo,ef,nf]),S=new Uint32Array(4),w=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},y=null,b=null,m=[],M=[],A=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ur,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,L=!1,O=null,Y=null,F=null,H=null;this._outputColorSpace=Gi;let W=0,z=0,et=null,J=-1,D=null,rt=new Be,it=new Be,ft=null,G=new Ue(0),xt=0,dt=e.width,Nt=e.height,Rt=1,Gt=null,$t=null,zt=new Be(0,0,dt,Nt),E=new Be(0,0,dt,Nt),R=!1,$=new No,lt=new Dh,vt=!1,B=!1,ht=new cn,at=new At,wt=new Be,gt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},X=!1;function nt(){return et===null?Rt:1}let U=n;function Ot(P,Q){return e.getContext(P,Q)}let tt,Mt,ct,Yt,Vt,Ht,N,C,ot,K,pt,Pt,Dt,j,St,Bt,V,k,q,st,ut,Tt,mt;try{let P={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",bt,!1),e.addEventListener("webglcontextrestored",Ft,!1),e.addEventListener("webglcontextcreationerror",_t,!1),U===null){let Q="webgl2";if(U=Ot(Q,P),U===null)throw Ot(Q)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}It()}catch(P){throw e.removeEventListener("webglcontextlost",bt,!1),e.removeEventListener("webglcontextrestored",Ft,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),ce("WebGLRenderer: "+P.message),P}function It(){tt=new QE(U),tt.init(),ut=new F2(U,tt),Mt=new VE(U,tt,t,ut),ct=new D2(U,tt),Mt.reversedDepthBuffer&&h&&ct.buffers.depth.setReversed(!0),Y=U.createFramebuffer(),F=U.createFramebuffer(),H=U.createFramebuffer(),Yt=new nA(U),Vt=new v2,Ht=new N2(U,tt,ct,Vt,Mt,ut,Yt),N=new jE(T),C=new rw(U),Tt=new zE(U,C),ot=new tA(U,C,Yt,Tt),K=new rA(U,ot,C,Tt,Yt),k=new iA(U,Mt,Ht),St=new HE(Vt),pt=new x2(T,N,tt,Mt,Tt,St),Pt=new k2(T,Vt),Dt=new M2,j=new A2(tt),V=new kE(T,N,ct,K,p,l),Bt=new L2(T,K,Mt),mt=new z2(U,Yt,Mt,ct),q=new GE(U,tt,Yt),st=new eA(U,tt,Yt),Yt.programs=pt.programs,T.capabilities=Mt,T.extensions=tt,T.properties=Vt,T.renderLists=Dt,T.shadowMap=Bt,T.state=ct,T.info=Yt}x!==Yi&&(A=new oA(x,e.width,e.height,a,r,s));let Ct=new m0(T,U);this.xr=Ct,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let P=tt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=tt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return Rt},this.setPixelRatio=function(P){P!==void 0&&(Rt=P,this.setSize(dt,Nt,!1))},this.getSize=function(P){return P.set(dt,Nt)},this.setSize=function(P,Q,Et=!0){if(Ct.isPresenting){le("WebGLRenderer: Can't change size while VR device is presenting.");return}dt=P,Nt=Q,e.width=Math.floor(P*Rt),e.height=Math.floor(Q*Rt),Et===!0&&(e.style.width=P+"px",e.style.height=Q+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,P,Q)},this.getDrawingBufferSize=function(P){return P.set(dt*Rt,Nt*Rt).floor()},this.setDrawingBufferSize=function(P,Q,Et){dt=P,Nt=Q,Rt=Et,e.width=Math.floor(P*Et),e.height=Math.floor(Q*Et),this.setViewport(0,0,P,Q)},this.setEffects=function(P){if(x===Yi){ce("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(P){for(let Q=0;Q<P.length;Q++)if(P[Q].isOutputPass===!0){le("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(P||[])},this.getCurrentViewport=function(P){return P.copy(rt)},this.getViewport=function(P){return P.copy(zt)},this.setViewport=function(P,Q,Et,I){P.isVector4?zt.set(P.x,P.y,P.z,P.w):zt.set(P,Q,Et,I),ct.viewport(rt.copy(zt).multiplyScalar(nt()).round())},this.getScissor=function(P){return P.copy(E)},this.setScissor=function(P,Q,Et,I){P.isVector4?E.set(P.x,P.y,P.z,P.w):E.set(P,Q,Et,I),ct.scissor(it.copy(E).multiplyScalar(nt()).round())},this.getScissorTest=function(){return R},this.setScissorTest=function(P){ct.setScissorTest(R=P)},this.setOpaqueSort=function(P){Gt=P},this.setTransparentSort=function(P){$t=P},this.getClearColor=function(P){return P.copy(V.getClearColor())},this.setClearColor=function(){V.setClearColor(...arguments)},this.getClearAlpha=function(){return V.getClearAlpha()},this.setClearAlpha=function(){V.setClearAlpha(...arguments)},this.clear=function(P=!0,Q=!0,Et=!0){let I=0;if(P){let Z=!1;if(et!==null){let yt=et.texture.format;Z=g.has(yt)}if(Z){let yt=et.texture.type,Ut=_.has(yt),Lt=V.getClearColor(),qt=V.getClearAlpha(),Wt=Lt.r,Qt=Lt.g,se=Lt.b;Ut?(S[0]=Wt,S[1]=Qt,S[2]=se,S[3]=qt,U.clearBufferuiv(U.COLOR,0,S)):(w[0]=Wt,w[1]=Qt,w[2]=se,w[3]=qt,U.clearBufferiv(U.COLOR,0,w))}else I|=U.COLOR_BUFFER_BIT}Q&&(I|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Et&&(I|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I!==0&&U.clear(I)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(P){P.setRenderer(this),O=P},this.dispose=function(){e.removeEventListener("webglcontextlost",bt,!1),e.removeEventListener("webglcontextrestored",Ft,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),V.dispose(),Dt.dispose(),j.dispose(),Ht.dispose(),Vt.dispose(),N.dispose(),K.dispose(),ot.dispose(),Tt.dispose(),mt.dispose(),pt.dispose(),Ct.dispose(),Ct.removeEventListener("sessionstart",Re),Ct.removeEventListener("sessionend",pe),nn.stop()};function bt(P){P.preventDefault(),Zm("WebGLRenderer: Context Lost."),L=!0}function Ft(){Zm("WebGLRenderer: Context Restored."),L=!1;let P=Yt.autoReset,Q=Bt.enabled,Et=Bt.autoUpdate,I=Bt.needsUpdate,Z=Bt.type;It(),Yt.autoReset=P,Bt.enabled=Q,Bt.autoUpdate=Et,Bt.needsUpdate=I,Bt.type=Z}function _t(P){ce("WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Xt(P){let Q=P.target;Q.removeEventListener("dispose",Xt),ae(Q)}function ae(P){ne(P),Vt.remove(P)}function ne(P){let Q=Vt.get(P).programs;Q!==void 0&&(Q.forEach(function(Et){pt.releaseProgram(Et)}),P.isShaderMaterial&&pt.releaseShaderCache(P))}this.renderBufferDirect=function(P,Q,Et,I,Z,yt){Q===null&&(Q=gt);let Ut=Z.isMesh&&Z.matrixWorld.determinantAffine()<0,Lt=xi(P,Q,Et,I,Z);ct.setMaterial(I,Ut);let qt=Et.index,Wt=1;if(I.wireframe===!0){if(qt=ot.getWireframeAttribute(Et),qt===void 0)return;Wt=2}let Qt=Et.drawRange,se=Et.attributes.position,Jt=Qt.start*Wt,he=(Qt.start+Qt.count)*Wt;yt!==null&&(Jt=Math.max(Jt,yt.start*Wt),he=Math.min(he,(yt.start+yt.count)*Wt)),qt!==null?(Jt=Math.max(Jt,0),he=Math.min(he,qt.count)):se!=null&&(Jt=Math.max(Jt,0),he=Math.min(he,se.count));let Ve=he-Jt;if(Ve<0||Ve===1/0)return;Tt.setup(Z,I,Lt,Et,qt);let ie,me=q;if(qt!==null&&(ie=C.get(qt),me=st,me.setIndex(ie)),Z.isMesh)I.wireframe===!0?(ct.setLineWidth(I.wireframeLinewidth*nt()),me.setMode(U.LINES)):me.setMode(U.TRIANGLES);else if(Z.isLine){let Xe=I.linewidth;Xe===void 0&&(Xe=1),ct.setLineWidth(Xe*nt()),Z.isLineSegments?me.setMode(U.LINES):Z.isLineLoop?me.setMode(U.LINE_LOOP):me.setMode(U.LINE_STRIP)}else Z.isPoints?me.setMode(U.POINTS):Z.isSprite&&me.setMode(U.TRIANGLES);if(Z.isBatchedMesh)if(tt.get("WEBGL_multi_draw"))me.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{let Xe=Z._multiDrawStarts,Kt=Z._multiDrawCounts,vn=Z._multiDrawCount,be=qt?C.get(qt).bytesPerElement:1,vi=Vt.get(I).currentProgram.getUniforms();for(let un=0;un<vn;un++)vi.setValue(U,"_gl_DrawID",un),me.render(Xe[un]/be,Kt[un])}else if(Z.isInstancedMesh)me.renderInstances(Jt,Ve,Z.count);else if(Et.isInstancedBufferGeometry){let Xe=Et._maxInstanceCount!==void 0?Et._maxInstanceCount:1/0,Kt=Math.min(Et.instanceCount,Xe);me.renderInstances(Jt,Ve,Kt)}else me.render(Jt,Ve)};function ge(P,Q,Et,I){O!==null&&P.isNodeMaterial&&O.setObject(I,P),vt===!0&&St.setState(P,Et,!1),P.transparent===!0&&P.side===Or&&P.forceSinglePass===!1?(P.side=di,P.needsUpdate=!0,wn(P,Q,I),P.side=Zs,P.needsUpdate=!0,wn(P,Q,I),P.side=Or):wn(P,Q,I)}this.compile=function(P,Q,Et=null){Et===null&&(Et=P),O!==null&&O.renderStart(P,Q,Et),b=j.get(Et),b.init(Q),M.push(b),Et.traverseVisible(function(Z){Z.isLight&&Z.layers.test(Q.layers)&&(b.pushLight(Z),Z.castShadow&&b.pushShadow(Z))}),P!==Et&&P.traverseVisible(function(Z){Z.isLight&&Z.layers.test(Q.layers)&&(b.pushLight(Z),Z.castShadow&&b.pushShadow(Z))}),b.setupLights(),O!==null&&O.updateLights(b.state.lightsArray),B=this.localClippingEnabled,vt=St.init(this.clippingPlanes,B),vt===!0&&St.setGlobalState(this.clippingPlanes,Q),O!==null&&Bt.render(b.state.shadowsArray,Et,Q);let I=new Set;return P.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;let yt=Z.material;if(yt)if(Array.isArray(yt))for(let Ut=0;Ut<yt.length;Ut++){let Lt=yt[Ut];ge(Lt,Et,Q,Z),I.add(Lt)}else ge(yt,Et,Q,Z),I.add(yt)}),b=M.pop(),O!==null&&O.renderEnd(),I},this.compileAsync=function(P,Q,Et=null){let I=this.compile(P,Q,Et);return new Promise(Z=>{function yt(){if(I.forEach(function(Ut){let qt=Vt.get(Ut).currentProgram;(qt===void 0||qt.isReady())&&I.delete(Ut)}),I.size===0){Z(P);return}setTimeout(yt,10)}tt.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let ke=null;function Ce(P){ke&&ke(P)}function Re(){nn.stop()}function pe(){nn.start()}let nn=new Kv;nn.setAnimationLoop(Ce),typeof self<"u"&&nn.setContext(self),this.setAnimationLoop=function(P){ke=P,Ct.setAnimationLoop(P),P===null?nn.stop():nn.start()},Ct.addEventListener("sessionstart",Re),Ct.addEventListener("sessionend",pe),this.render=function(P,Q){if(Q!==void 0&&Q.isCamera!==!0){ce("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;O!==null&&O.renderStart(P,Q);let Et=Ct.enabled===!0&&Ct.isPresenting===!0,I=A!==null&&(et===null||Et)&&A.begin(T,et);if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),Q.parent===null&&Q.matrixWorldAutoUpdate===!0&&Q.updateMatrixWorld(),Ct.enabled===!0&&Ct.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(Ct.cameraAutoUpdate===!0&&Ct.updateCamera(Q),Q=Ct.getCamera()),P.isScene===!0&&P.onBeforeRender(T,P,Q,et),b=j.get(P,M.length),b.init(Q),b.state.textureUnits=Ht.getTextureUnits(),M.push(b),ht.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),Q.isArrayCamera?lt.setFromArrayCamera(Q):$.setFromProjectionMatrix(ht,or,Q.reversedDepth),B=this.localClippingEnabled,vt=St.init(this.clippingPlanes,B),y=Dt.get(P,m.length),y.init(),m.push(y),this.info.render.frame++,Ct.enabled===!0&&Ct.isPresenting===!0){let Ut=T.xr.getDepthSensingMesh();Ut!==null&&De(Ut,Q,-1/0,T.sortObjects)}De(P,Q,0,T.sortObjects),y.finish(),O!==null&&O.updateLights(b.state.lightsArray),T.sortObjects===!0&&y.sort(Gt,$t),X=Ct.enabled===!1||Ct.isPresenting===!1||Ct.hasDepthSensing()===!1,X&&V.addToRenderList(y,P),this.info.autoReset===!0&&this.info.reset(),vt===!0&&St.beginShadows();let Z=b.state.shadowsArray;if(Bt.render(Z,P,Q),vt===!0&&St.endShadows(),(I&&A.hasRenderPass())===!1){let Ut=y.opaque,Lt=y.transmissive;if(b.setupLights(),Q.isArrayCamera){let qt=Q.cameras;if(Lt.length>0)for(let Wt=0,Qt=qt.length;Wt<Qt;Wt++){let se=qt[Wt];On(Ut,Lt,P,se)}X&&V.render(P);for(let Wt=0,Qt=qt.length;Wt<Qt;Wt++){let se=qt[Wt];mn(y,P,se,se.viewport)}}else Lt.length>0&&On(Ut,Lt,P,Q),X&&V.render(P),mn(y,P,Q)}et!==null&&z===0&&(Ht.updateMultisampleRenderTarget(et),Ht.updateRenderTargetMipmap(et)),I&&A.end(T),P.isScene===!0&&P.onAfterRender(T,P,Q),Tt.resetDefaultState(),J=-1,D=null,M.pop(),M.length>0?(b=M[M.length-1],Ht.setTextureUnits(b.state.textureUnits),vt===!0&&St.setGlobalState(T.clippingPlanes,b.state.camera)):b=null,m.pop(),m.length>0?y=m[m.length-1]:y=null,O!==null&&O.renderEnd()};function De(P,Q,Et,I){if(P.visible===!1)return;if(P.layers.test(Q.layers)){if(P.isGroup)Et=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(Q);else if(P.isLight)b.pushLight(P),P.castShadow&&b.pushShadow(P);else if(P.isSprite){let Ut=Q.isArrayCamera?lt:$;if(!P.frustumCulled||P.intersectsFrustum(Ut)){I&&wt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(ht);let Lt=K.update(P),qt=P.material;qt.visible&&y.push(P,Lt,qt,Et,wt.z,null,Q)}}else if(P.isMesh||P.isLine||P.isPoints){let Ut=Q.isArrayCamera?lt:$;if(!P.frustumCulled||P.intersectsFrustum(Ut)){let Lt=K.update(P),qt=P.material;if(I&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),wt.copy(P.boundingSphere.center)):(Lt.boundingSphere===null&&Lt.computeBoundingSphere(),wt.copy(Lt.boundingSphere.center)),wt.applyMatrix4(P.matrixWorld).applyMatrix4(ht)),Array.isArray(qt)){let Wt=Lt.groups;for(let Qt=0,se=Wt.length;Qt<se;Qt++){let Jt=Wt[Qt],he=qt[Jt.materialIndex];he&&he.visible&&y.push(P,Lt,he,Et,wt.z,Jt,Q)}}else qt.visible&&y.push(P,Lt,qt,Et,wt.z,null,Q)}}}let yt=P.children;for(let Ut=0,Lt=yt.length;Ut<Lt;Ut++)De(yt[Ut],Q,Et,I)}function mn(P,Q,Et,I){let{opaque:Z,transmissive:yt,transparent:Ut}=P;b.setupLightsView(Et),vt===!0&&St.setGlobalState(T.clippingPlanes,Et),I&&ct.viewport(rt.copy(I)),Z.length>0&&Je(Z,Q,Et),yt.length>0&&Je(yt,Q,Et),Ut.length>0&&Je(Ut,Q,Et),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function On(P,Q,Et,I){if((Et.isScene===!0?Et.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[I.id]===void 0){let Jt=tt.has("EXT_color_buffer_half_float")||tt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[I.id]=new Hi(1,1,{generateMipmaps:!0,type:Jt?Sr:Yi,minFilter:ps,samples:Math.max(4,Mt.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ie.workingColorSpace})}let yt=b.state.transmissionRenderTarget[I.id],Ut=I.viewport||rt;yt.setSize(Ut.z*T.transmissionResolutionScale,Ut.w*T.transmissionResolutionScale);let Lt=T.getRenderTarget(),qt=T.getActiveCubeFace(),Wt=T.getActiveMipmapLevel();T.setRenderTarget(yt),T.getClearColor(G),xt=T.getClearAlpha(),xt<1&&T.setClearColor(16777215,.5),T.clear(),X&&V.render(Et);let Qt=T.toneMapping;T.toneMapping=Ur;let se=I.viewport;if(I.viewport!==void 0&&(I.viewport=void 0),b.setupLightsView(I),vt===!0&&St.setGlobalState(T.clippingPlanes,I),Je(P,Et,I),Ht.updateMultisampleRenderTarget(yt),Ht.updateRenderTargetMipmap(yt),tt.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let he=0,Ve=Q.length;he<Ve;he++){let ie=Q[he],{object:me,geometry:Xe,material:Kt,group:vn}=ie;if(Kt.side===Or&&me.layers.test(I.layers)){let be=Kt.side;Kt.side=di,Kt.needsUpdate=!0,Ye(me,Et,I,Xe,Kt,vn),Kt.side=be,Kt.needsUpdate=!0,Jt=!0}}Jt===!0&&(Ht.updateMultisampleRenderTarget(yt),Ht.updateRenderTargetMipmap(yt))}T.setRenderTarget(Lt,qt,Wt),T.setClearColor(G,xt),se!==void 0&&(I.viewport=se),T.toneMapping=Qt}function Je(P,Q,Et){let I=Q.isScene===!0?Q.overrideMaterial:null;for(let Z=0,yt=P.length;Z<yt;Z++){let Ut=P[Z],{object:Lt,geometry:qt,group:Wt}=Ut,Qt=Ut.material;Qt.allowOverride===!0&&I!==null&&(Qt=I),Lt.layers.test(Et.layers)&&Ye(Lt,Q,Et,qt,Qt,Wt)}}function Ye(P,Q,Et,I,Z,yt){O!==null&&Z.isNodeMaterial&&O.setObject(P,Z),P.onBeforeRender(T,Q,Et,I,Z,yt),P.modelViewMatrix.multiplyMatrices(Et.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),Z.onBeforeRender(T,Q,Et,I,P,yt),Z.transparent===!0&&Z.side===Or&&Z.forceSinglePass===!1?(Z.side=di,Z.needsUpdate=!0,T.renderBufferDirect(Et,Q,I,Z,P,yt),Z.side=Zs,Z.needsUpdate=!0,T.renderBufferDirect(Et,Q,I,Z,P,yt),Z.side=Or):T.renderBufferDirect(Et,Q,I,Z,P,yt),P.onAfterRender(T,Q,Et,I,Z,yt)}function Ke(P){let Q=0;for(let Et of P)Et.texture!==null&&Q++;return Q}function wn(P,Q,Et){Q.isScene!==!0&&(Q=gt);let I=Vt.get(P),Z=b.state.lights,yt=b.state.shadowsArray,Ut=Z.state.version,Lt=pt.getParameters(P,Z.state,yt,Q,Et,b.state.lightProbeGridArray),qt=pt.getProgramCacheKey(Lt),Wt=I.programs;I.environment=P.isMeshStandardMaterial||P.isMeshLambertMaterial||P.isMeshPhongMaterial?Q.environment:null,I.fog=Q.fog;let Qt=P.isMeshStandardMaterial||P.isMeshLambertMaterial&&!P.envMap||P.isMeshPhongMaterial&&!P.envMap;I.envMap=N.get(P.envMap||I.environment,Qt),I.envMapRotation=I.environment!==null&&P.envMap===null?Q.environmentRotation:P.envMapRotation,Wt===void 0&&(P.addEventListener("dispose",Xt),Wt=new Map,I.programs=Wt,I.programVariants=new Map);let se=Wt.get(qt);if(se!==void 0){if(I.currentProgram===se&&I.lightsStateVersion===Ut)return $e(P,Lt),se}else Lt.uniforms=pt.getUniforms(P),O!==null&&P.isNodeMaterial&&O.build(P,Et,Lt),P.onBeforeCompile(Lt,T),se=pt.acquireProgram(Lt,qt),Wt.set(qt,se),I.uniforms=Lt.uniforms;let Jt=I.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Jt.clippingPlanes=St.uniform),$e(P,Lt),I.needsLights=Xo(P),I.lightsStateVersion=Ut,I.needsLights&&(Jt.ambientLightColor.value=Z.state.ambient,Jt.lightProbe.value=Z.state.probe,Jt.sunLights.value=Z.state.sun,Jt.sunLightShadows.value=Z.state.sunShadow,Jt.directionalLights.value=Z.state.directional,Jt.directionalLightShadows.value=Z.state.directionalShadow,Jt.spotLights.value=Z.state.spot,Jt.spotLightShadows.value=Z.state.spotShadow,Jt.rectAreaLights.value=Z.state.rectArea,Jt.ltc_1.value=Z.state.rectAreaLTC1,Jt.ltc_2.value=Z.state.rectAreaLTC2,Jt.pointLights.value=Z.state.point,Jt.pointLightShadows.value=Z.state.pointShadow,Jt.hemisphereLights.value=Z.state.hemi,Jt.sunShadowMatrix.value=Z.state.sunShadowMatrix,Jt.sunShadowCascade.value=Z.state.sunShadowCascade,Jt.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,Jt.spotLightMatrix.value=Z.state.spotLightMatrix,Jt.spotLightMap.value=Z.state.spotLightMap,Jt.pointShadowMatrix.value=Z.state.pointShadowMatrix),I.numLightProbeGrids=Ke(b.state.lightProbeGridArray),I.currentProgram=se,I.uniformsList=null,se}function qr(P,Q,Et,I,Z){let yt=Vt.get(P),Ut=yt.currentProgram.id+","+I+","+Z,Lt=yt.programVariants.get(Ut);return Lt===void 0?(Lt=wn(P,Q,Et),yt.programVariants.set(Ut,Lt)):(yt.currentProgram=Lt,yt.uniformsList=null,yt.outputColorSpace=I,yt.toneMapping=Z),Lt}function rn(P){if(P.uniformsList===null){let Q=P.currentProgram.getUniforms();P.uniformsList=Ha.seqWithValue(Q.seq,P.uniforms)}return P.uniformsList}function $e(P,Q){let Et=Vt.get(P);Et.outputColorSpace=Q.outputColorSpace,Et.batching=Q.batching,Et.batchingColor=Q.batchingColor,Et.instancing=Q.instancing,Et.instancingColor=Q.instancingColor,Et.instancingMorph=Q.instancingMorph,Et.skinning=Q.skinning,Et.morphTargets=Q.morphTargets,Et.morphNormals=Q.morphNormals,Et.morphColors=Q.morphColors,Et.morphTargetsCount=Q.morphTargetsCount,Et.numClippingPlanes=Q.numClippingPlanes,Et.numIntersection=Q.numClipIntersection,Et.vertexAlphas=Q.vertexAlphas,Et.vertexTangents=Q.vertexTangents,Et.toneMapping=Q.toneMapping}function xi(P,Q,Et,I,Z){Q.isScene!==!0&&(Q=gt),Ht.resetTextureUnits();let yt=Q.fog,Ut=I.isMeshStandardMaterial||I.isMeshLambertMaterial||I.isMeshPhongMaterial?Q.environment:null,Lt=et===null?T.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:Ie.workingColorSpace,qt=I.isMeshStandardMaterial||I.isMeshLambertMaterial&&!I.envMap||I.isMeshPhongMaterial&&!I.envMap,Wt=N.get(I.envMap||Ut,qt),Qt=I.vertexColors===!0&&!!Et.attributes.color&&Et.attributes.color.itemSize===4,se=!!Et.attributes.tangent&&(!!I.normalMap||I.anisotropy>0),Jt=!!Et.morphAttributes.position,he=!!Et.morphAttributes.normal,Ve=!!Et.morphAttributes.color,ie=Ur;I.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(ie=T.toneMapping);let me=Et.morphAttributes.position||Et.morphAttributes.normal||Et.morphAttributes.color,Xe=me!==void 0?me.length:0,Kt=Vt.get(I),vn=b.state.lights;if(vt===!0&&(B===!0||P!==D)){let je=P===D&&I.id===J;St.setState(I,P,je)}let be=!1,vi=!1;I.version===Kt.__version?Kt.needsLights&&Kt.lightsStateVersion!==vn.state.version||Z.isBatchedMesh&&Kt.batching===!1||!Z.isBatchedMesh&&Kt.batching===!0||Z.isBatchedMesh&&Kt.batchingColor===!0&&Z._colorsTexture===null||Z.isBatchedMesh&&Kt.batchingColor===!1&&Z._colorsTexture!==null||Z.isInstancedMesh&&Kt.instancing===!1||!Z.isInstancedMesh&&Kt.instancing===!0||Z.isSkinnedMesh&&Kt.skinning===!1||!Z.isSkinnedMesh&&Kt.skinning===!0||Z.isInstancedMesh&&Kt.instancingColor===!0&&Z.instanceColor===null||Z.isInstancedMesh&&Kt.instancingColor===!1&&Z.instanceColor!==null||Z.isInstancedMesh&&Kt.instancingMorph===!0&&Z.morphTexture===null||Z.isInstancedMesh&&Kt.instancingMorph===!1&&Z.morphTexture!==null||Kt.envMap!==Wt||I.fog===!0&&Kt.fog!==yt||Kt.numClippingPlanes!==void 0&&(Kt.numClippingPlanes!==St.numPlanes||Kt.numIntersection!==St.numIntersection)||Kt.vertexAlphas!==Qt||Kt.vertexTangents!==se||Kt.morphTargets!==Jt||Kt.morphNormals!==he||Kt.morphColors!==Ve||Kt.morphTargetsCount!==Xe||Kt.numLightProbeGrids!==Ke(b.state.lightProbeGridArray)?be=!0:(Kt.outputColorSpace!==Lt||Kt.toneMapping!==ie)&&(vi=!0):(be=!0,Kt.__version=I.version);let un=Kt.currentProgram;(be===!0||vi===!0)&&(un=vi===!0?qr(I,Q,Z,Lt,ie):wn(I,Q,Z),O&&I.isNodeMaterial&&O.onUpdateProgram(I,un,Kt));let wr=!1,ji=!1,hr=!1,Ee=un.getUniforms(),yn=Kt.uniforms;if(ct.useProgram(un.program)&&(wr=!0,ji=!0,hr=!0),I.id!==J&&(J=I.id,ji=!0),wr||D!==P){ct.buffers.depth.getReversed()&&P.reversedDepth!==!0&&(P._reversedDepth=!0,P.updateProjectionMatrix()),Ee.setValue(U,"projectionMatrix",P.projectionMatrix),Ee.setValue(U,"viewMatrix",P.matrixWorldInverse);let gn=Ee.map.cameraPosition;gn!==void 0&&gn.setValue(U,at.setFromMatrixPosition(P.matrixWorld)),Mt.logarithmicDepthBuffer&&Ee.setValue(U,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(I.isMeshPhongMaterial||I.isMeshToonMaterial||I.isMeshLambertMaterial||I.isMeshBasicMaterial||I.isMeshStandardMaterial||I.isShaderMaterial)&&Ee.setValue(U,"isOrthographic",P.isOrthographicCamera===!0),D!==P&&(D=P,ji=!0,hr=!0)}if(Kt.needsLights&&(vn.state.sunShadowMap.length>0&&Ee.setValue(U,"sunShadowMap",vn.state.sunShadowMap,Ht),vn.state.directionalShadowMap.length>0&&Ee.setValue(U,"directionalShadowMap",vn.state.directionalShadowMap,Ht),vn.state.spotShadowMap.length>0&&Ee.setValue(U,"spotShadowMap",vn.state.spotShadowMap,Ht),vn.state.pointShadowMap.length>0&&Ee.setValue(U,"pointShadowMap",vn.state.pointShadowMap,Ht)),Z.isSkinnedMesh){Ee.setOptional(U,Z,"bindMatrix"),Ee.setOptional(U,Z,"bindMatrixInverse");let je=Z.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),Ee.setValue(U,"boneTexture",je.boneTexture,Ht))}Z.isBatchedMesh&&(Ee.setOptional(U,Z,"batchingTexture"),Ee.setValue(U,"batchingTexture",Z._matricesTexture,Ht),Ee.setOptional(U,Z,"batchingIdTexture"),Ee.setValue(U,"batchingIdTexture",Z._indirectTexture,Ht),Ee.setOptional(U,Z,"batchingColorTexture"),Z._colorsTexture!==null&&Ee.setValue(U,"batchingColorTexture",Z._colorsTexture,Ht));let ei=Et.morphAttributes;if((ei.position!==void 0||ei.normal!==void 0||ei.color!==void 0)&&k.update(Z,Et,un),(ji||Kt.receiveShadow!==Z.receiveShadow)&&(Kt.receiveShadow=Z.receiveShadow,Ee.setValue(U,"receiveShadow",Z.receiveShadow)),(I.isMeshStandardMaterial||I.isMeshLambertMaterial||I.isMeshPhongMaterial)&&I.envMap===null&&Q.environment!==null&&(yn.envMapIntensity.value=Q.environmentIntensity),yn.dfgLUT!==void 0&&(yn.dfgLUT.value=V2()),ji){if(Ee.setValue(U,"toneMappingExposure",T.toneMappingExposure),Kt.needsLights&&ao(yn,hr),yt&&I.fog===!0&&Pt.refreshFogUniforms(yn,yt),Pt.refreshMaterialUniforms(yn,I,Rt,Nt,b.state.transmissionRenderTarget[P.id]),Kt.needsLights&&Kt.numLightProbeGrids>0){let je=v,gn=0;for(let Yr of b.state.lightProbeGridArray)Yr.texture!==null&&(je.textures[gn]=Yr.texture,je.min[gn]=Yr.boundingBox.min,je.max[gn]=Yr.boundingBox.max,je.resolution[gn]=Yr.resolution,gn++);for(let Yr in je)je[Yr].length=gn;yn.probesSH.value=je.textures,yn.probesMin.value=je.min,yn.probesMax.value=je.max,yn.probesResolution.value=je.resolution}Ha.upload(U,rn(Kt),yn,Ht)}if(I.isShaderMaterial&&I.uniformsNeedUpdate===!0&&(Ha.upload(U,rn(Kt),yn,Ht),I.uniformsNeedUpdate=!1),I.isSpriteMaterial&&Ee.setValue(U,"center",Z.center),Ee.setValue(U,"modelViewMatrix",Z.modelViewMatrix),Ee.setValue(U,"normalMatrix",Z.normalMatrix),Ee.setValue(U,"modelMatrix",Z.matrixWorld),I.uniformsGroups!==void 0){let je=I.uniformsGroups;for(let gn=0,Yr=je.length;gn<Yr;gn++){let K0=je[gn];mt.update(K0,un),mt.bind(K0,un)}}return un}function ao(P,Q){P.ambientLightColor.needsUpdate=Q,P.lightProbe.needsUpdate=Q,P.sunLights.needsUpdate=Q,P.sunLightShadows.needsUpdate=Q,P.directionalLights.needsUpdate=Q,P.directionalLightShadows.needsUpdate=Q,P.pointLights.needsUpdate=Q,P.pointLightShadows.needsUpdate=Q,P.spotLights.needsUpdate=Q,P.spotLightShadows.needsUpdate=Q,P.rectAreaLights.needsUpdate=Q,P.hemisphereLights.needsUpdate=Q}function Xo(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(P,Q,Et){let I=Vt.get(P);I.__autoAllocateDepthBuffer=P.resolveDepthBuffer===!1,I.__autoAllocateDepthBuffer===!1&&(I.__useRenderToTexture=!1),Vt.get(P.texture).__webglTexture=Q,Vt.get(P.depthTexture).__webglTexture=I.__autoAllocateDepthBuffer?void 0:Et,I.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(P,Q){let Et=Vt.get(P);Et.__webglFramebuffer=Q,Et.__useDefaultFramebuffer=Q===void 0},this.setRenderTarget=function(P,Q=0,Et=0){et=P,W=Q,z=Et;let I=null,Z=!1,yt=!1;if(P){let Lt=Vt.get(P);if(Lt.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(U.FRAMEBUFFER,Lt.__webglFramebuffer),rt.copy(P.viewport),it.copy(P.scissor),ft=P.scissorTest,ct.viewport(rt),ct.scissor(it),ct.setScissorTest(ft),J=-1;return}else if(Lt.__webglFramebuffer===void 0)Ht.setupRenderTarget(P);else if(Lt.__hasExternalTextures)Ht.rebindTextures(P,Vt.get(P.texture).__webglTexture,Vt.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){let Qt=P.depthTexture;if(Lt.__boundDepthTexture!==Qt){if(Qt!==null&&Vt.has(Qt)&&(P.width!==Qt.image.width||P.height!==Qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(P)}}let qt=P.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(yt=!0);let Wt=Vt.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Wt[Q])?I=Wt[Q][Et]:I=Wt[Q],Z=!0):P.samples>0&&Ht.useMultisampledRTT(P)===!1?I=Vt.get(P).__webglMultisampledFramebuffer:Array.isArray(Wt)?I=Wt[Et]:I=Wt,rt.copy(P.viewport),it.copy(P.scissor),ft=P.scissorTest}else rt.copy(zt).multiplyScalar(Rt).floor(),it.copy(E).multiplyScalar(Rt).floor(),ft=R;if(Et!==0&&(I=Y),ct.bindFramebuffer(U.FRAMEBUFFER,I)&&ct.drawBuffers(P,I),ct.viewport(rt),ct.scissor(it),ct.setScissorTest(ft),Z){let Lt=Vt.get(P.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Lt.__webglTexture,Et)}else if(yt){let Lt=Q;for(let qt=0;qt<P.textures.length;qt++){let Wt=Vt.get(P.textures[qt]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+qt,Wt.__webglTexture,Et,Lt)}}else if(P!==null&&Et!==0){let Lt=Vt.get(P.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Lt.__webglTexture,Et)}J=-1};function Pi(P){let Q=Vt.get(P);return(Q.__readFormat!==P.format||Q.__readType!==P.type)&&(Q.__readFormat=P.format,Q.__readType=P.type,Q.__formatReadable=Mt.textureFormatReadable(P.format),Q.__typeReadable=Mt.textureTypeReadable(P.type)),Q}this.readRenderTargetPixels=function(P,Q,Et,I,Z,yt,Ut,Lt=0){if(!(P&&P.isWebGLRenderTarget)){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let qt=Vt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ut!==void 0&&(qt=qt[Ut],Array.isArray(qt)&&(qt=qt[0])),qt){ct.bindFramebuffer(U.FRAMEBUFFER,qt);try{let Wt=P.textures[Lt],Qt=Wt.format,se=Wt.type;P.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Lt);let Jt=Pi(Wt);if(Jt.__formatReadable===!1){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Jt.__typeReadable===!1){ce("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Q>=0&&Q<=P.width-I&&Et>=0&&Et<=P.height-Z&&U.readPixels(Q,Et,I,Z,ut.convert(Qt),ut.convert(se),yt)}finally{let Wt=et!==null?Vt.get(et).__webglFramebuffer:null;ct.bindFramebuffer(U.FRAMEBUFFER,Wt)}}},this.readRenderTargetPixelsAsync=async function(P,Q,Et,I,Z,yt,Ut,Lt=0){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let qt=Vt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ut!==void 0&&(qt=qt[Ut],Array.isArray(qt)&&(qt=qt[0])),qt)if(Q>=0&&Q<=P.width-I&&Et>=0&&Et<=P.height-Z){ct.bindFramebuffer(U.FRAMEBUFFER,qt);let Wt=P.textures[Lt],Qt=Wt.format,se=Wt.type;P.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+Lt);let Jt=Pi(Wt);if(Jt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Jt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let he=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,he),U.bufferData(U.PIXEL_PACK_BUFFER,yt.byteLength,U.STREAM_READ),U.readPixels(Q,Et,I,Z,ut.convert(Qt),ut.convert(se),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let Ve=et!==null?Vt.get(et).__webglFramebuffer:null;ct.bindFramebuffer(U.FRAMEBUFFER,Ve);let ie=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await bv(U,ie,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,he),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,yt),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(he),U.deleteSync(ie),yt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(P,Q=null,Et=0){let I=Math.pow(2,-Et),Z=Math.floor(P.image.width*I),yt=Math.floor(P.image.height*I),Ut=Q!==null?Q.x:0,Lt=Q!==null?Q.y:0;Ht.setTexture2D(P,0),U.copyTexSubImage2D(U.TEXTURE_2D,Et,0,0,Ut,Lt,Z,yt),ct.unbindTexture()},this.copyTextureToTexture=function(P,Q,Et=null,I=null,Z=0,yt=0){let Ut,Lt,qt,Wt,Qt,se,Jt,he,Ve,ie=P.isCompressedTexture?P.mipmaps[yt]:P.image;if(Et!==null)Ut=Et.max.x-Et.min.x,Lt=Et.max.y-Et.min.y,qt=Et.isBox3?Et.max.z-Et.min.z:1,Wt=Et.min.x,Qt=Et.min.y,se=Et.isBox3?Et.min.z:0;else{let Ee=Math.pow(2,-Z);Ut=Math.floor(ie.width*Ee),Lt=Math.floor(ie.height*Ee),P.isDataArrayTexture?qt=ie.depth:P.isData3DTexture?qt=Math.floor(ie.depth*Ee):qt=1,Wt=0,Qt=0,se=0}I!==null?(Jt=I.x,he=I.y,Ve=I.z):(Jt=0,he=0,Ve=0);let me=ut.convert(Q.format),Xe=ut.convert(Q.type),Kt;Q.isData3DTexture?(Ht.setTexture3D(Q,0),Kt=U.TEXTURE_3D):Q.isDataArrayTexture||Q.isCompressedArrayTexture?(Ht.setTexture2DArray(Q,0),Kt=U.TEXTURE_2D_ARRAY):(Ht.setTexture2D(Q,0),Kt=U.TEXTURE_2D),ct.activeTexture(U.TEXTURE0),ct.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,Q.flipY),ct.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Q.premultiplyAlpha),ct.pixelStorei(U.UNPACK_ALIGNMENT,Q.unpackAlignment);let vn=ct.getParameter(U.UNPACK_ROW_LENGTH),be=ct.getParameter(U.UNPACK_IMAGE_HEIGHT),vi=ct.getParameter(U.UNPACK_SKIP_PIXELS),un=ct.getParameter(U.UNPACK_SKIP_ROWS),wr=ct.getParameter(U.UNPACK_SKIP_IMAGES);ct.pixelStorei(U.UNPACK_ROW_LENGTH,ie.width),ct.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ie.height),ct.pixelStorei(U.UNPACK_SKIP_PIXELS,Wt),ct.pixelStorei(U.UNPACK_SKIP_ROWS,Qt),ct.pixelStorei(U.UNPACK_SKIP_IMAGES,se);let ji=P.isDataArrayTexture||P.isData3DTexture,hr=Q.isDataArrayTexture||Q.isData3DTexture;if(P.isDepthTexture){let Ee=Vt.get(P),yn=Vt.get(Q),ei=Vt.get(Ee.__renderTarget),je=Vt.get(yn.__renderTarget);ct.bindFramebuffer(U.READ_FRAMEBUFFER,ei.__webglFramebuffer),ct.bindFramebuffer(U.DRAW_FRAMEBUFFER,je.__webglFramebuffer);for(let gn=0;gn<qt;gn++)ji&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Vt.get(P).__webglTexture,Z,se+gn),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Vt.get(Q).__webglTexture,yt,Ve+gn)),U.blitFramebuffer(Wt,Qt,Wt+Ut,Qt+Lt,Jt,he,Jt+Ut,he+Lt,U.DEPTH_BUFFER_BIT,U.NEAREST);ct.bindFramebuffer(U.READ_FRAMEBUFFER,null),ct.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(Z!==0||P.isRenderTargetTexture||Vt.has(P)){let Ee=Vt.get(P),yn=Vt.get(Q);ct.bindFramebuffer(U.READ_FRAMEBUFFER,F),ct.bindFramebuffer(U.DRAW_FRAMEBUFFER,H);for(let ei=0;ei<qt;ei++)ji?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ee.__webglTexture,Z,se+ei):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ee.__webglTexture,Z),hr?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,yn.__webglTexture,yt,Ve+ei):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,yn.__webglTexture,yt),Z!==0?U.blitFramebuffer(Wt,Qt,Wt+Ut,Qt+Lt,Jt,he,Jt+Ut,he+Lt,U.COLOR_BUFFER_BIT,U.NEAREST):hr?U.copyTexSubImage3D(Kt,yt,Jt,he,Ve+ei,Wt,Qt,Ut,Lt):U.copyTexSubImage2D(Kt,yt,Jt,he,Wt,Qt,Ut,Lt);ct.bindFramebuffer(U.READ_FRAMEBUFFER,null),ct.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else hr?P.isDataTexture||P.isData3DTexture?U.texSubImage3D(Kt,yt,Jt,he,Ve,Ut,Lt,qt,me,Xe,ie.data):Q.isCompressedArrayTexture?U.compressedTexSubImage3D(Kt,yt,Jt,he,Ve,Ut,Lt,qt,me,ie.data):U.texSubImage3D(Kt,yt,Jt,he,Ve,Ut,Lt,qt,me,Xe,ie):P.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,yt,Jt,he,Ut,Lt,me,Xe,ie.data):P.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,yt,Jt,he,ie.width,ie.height,me,ie.data):U.texSubImage2D(U.TEXTURE_2D,yt,Jt,he,Ut,Lt,me,Xe,ie);ct.pixelStorei(U.UNPACK_ROW_LENGTH,vn),ct.pixelStorei(U.UNPACK_IMAGE_HEIGHT,be),ct.pixelStorei(U.UNPACK_SKIP_PIXELS,vi),ct.pixelStorei(U.UNPACK_SKIP_ROWS,un),ct.pixelStorei(U.UNPACK_SKIP_IMAGES,wr),yt===0&&Q.generateMipmaps===!0&&Q.mipmapsAutoUpdate===!0&&U.generateMipmap(Kt),ct.unbindTexture()},this.initRenderTarget=function(P){Vt.get(P).__webglFramebuffer===void 0&&Ht.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?Ht.setTextureCube(P,0):P.isData3DTexture?Ht.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?Ht.setTexture2DArray(P,0):Ht.setTexture2D(P,0),ct.unbindTexture()},this.resetState=function(){W=0,z=0,et=null,ct.reset(),Tt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return or}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ie._getUnpackColorSpace()}};var Gr=-2.35,Ya=.2,Te=.8,fy=62,eo={FUR_DARK:0,FUR_MID:1,FUR_LIGHT:2,PALE_DARK:3,PALE_MID:4,PALE_LIGHT:5,PUPIL:6,IRIS:7,RIM:8,SPARK:9,NOSE:10,BALL:11,EAR:12,TONGUE:13,MOUTH:14},H2=20,W2=21,Ks=(i,t,e,n,r,s,o={})=>({...o,box:[i-n,i+n,t-r,t+r,e-s,e+s],fn:(a,l,c)=>((a-i)/n)**2+((l-t)/r)**2+((c-e)/s)**2<=1});function g0(i,t,e,n,r={}){let s=[t[0]-i[0],t[1]-i[1],t[2]-i[2]],o=s[0]**2+s[1]**2+s[2]**2,a=Math.max(e,n);return{...r,box:[Math.min(i[0],t[0])-a,Math.max(i[0],t[0])+a,Math.min(i[1],t[1])-a,Math.max(i[1],t[1])+a,Math.min(i[2],t[2])-a,Math.max(i[2],t[2])+a],fn:(l,c,u)=>{let d=Math.max(0,Math.min(1,((l-i[0])*s[0]+(c-i[1])*s[1]+(u-i[2])*s[2])/o)),h=e+(n-e)*d;return(l-(i[0]+s[0]*d))**2+(c-(i[1]+s[1]*d))**2+(u-(i[2]+s[2]*d))**2<=h*h}}}var Yf=(i,t)=>i[0]*t[0]+i[1]*t[1]+i[2]*t[2],X2=(i,t)=>[i[1]*t[2]-i[2]*t[1],i[2]*t[0]-i[0]*t[2],i[0]*t[1]-i[1]*t[0]],dy=i=>{let t=Math.hypot(...i);return[i[0]/t,i[1]/t,i[2]/t]},q2=(i,t)=>{let e=Yf(i,t);return dy([i[0]-t[0]*e,i[1]-t[1]*e,i[2]-t[2]*e])};function Y2(i,t=0,e=0,n=0){let r=Math.cos(t),s=Math.sin(t),o=Math.cos(-e),a=Math.sin(-e),l=Math.cos(n),c=Math.sin(n),u=(x,g)=>x.map(_=>[0,1,2].map(S=>_[0]*g[0][S]+_[1]*g[1][S]+_[2]*g[2][S])),d=[[r,0,s],[0,1,0],[-s,0,r]],h=[[o,-a,0],[a,o,0],[0,0,1]],f=[[1,0,0],[0,l,-c],[0,c,l]],p=u(u(d,h),f);return{pos:i,R:p,toLocal:(x,g,_)=>{let S=[x-i[0],g-i[1],_-i[2]];return[p[0][0]*S[0]+p[1][0]*S[1]+p[2][0]*S[2],p[0][1]*S[0]+p[1][1]*S[1]+p[2][1]*S[2],p[0][2]*S[0]+p[1][2]*S[1]+p[2][2]*S[2]]},toWorld:x=>[i[0]+p[0][0]*x[0]+p[0][1]*x[1]+p[0][2]*x[2],i[1]+p[1][0]*x[0]+p[1][1]*x[1]+p[1][2]*x[2],i[2]+p[2][0]*x[0]+p[2][1]*x[1]+p[2][2]*x[2]]}}function to(i,t,e={}){let[n,r,s]=i.pos,o=17;return{prio:2,...e,box:[n-o,n+o,r-o,r+o,s-o,s+o],fn:(a,l,c)=>{let u=i.toLocal(a,l,c);return t(u[0],u[1],u[2])}}}var qa=(i,t,e,n,r,s)=>(o,a,l)=>((o-i)/n)**2+((a-t)/r)**2+((l-e)/s)**2<=1,zr=Y2([10.5,33.6,0],0,.06,0),Qs=-4.5,py=qa(9.4,-3.7,0,4.2,3.2,5);function $2(i){let t=[];t.push(to(i,qa(0,0,0,11.2,9.8,11.8)));for(let e of[-1,1])t.push(to(i,qa(3.6,-3.4,e*6.1,6.4,4.8,4.2)));return t.push(to(i,(e,n,r)=>n>=Qs&&py(e,n,r),{kind:1,prio:3})),t.push(to(i,qa(12.9,-1.7,0,1.5,1.1,2.1),{prio:4,tone:eo.NOSE})),t}function Z2(i,t){let e=dy([.12,.78,t*.62]),n=q2([1,-.42,t*.28],e),r=X2(e,n),s=[2.4,8.2,t*6.9];return[to(i,(o,a,l)=>{let c=[o-s[0],a-s[1],l-s[2]];return(Yf(c,e)/1.7)**2+(Yf(c,n)/4.4)**2+(Yf(c,r)/3.7)**2<=1},{prio:3,tone:eo.EAR})]}function J2(i){return[to(i,qa(8.2,-6.9,0,3.2,2.4,3.5),{kind:1,prio:3}),to(i,(t,e,n)=>e<Qs&&py(t,e,n),{kind:1,prio:3}),to(i,qa(13,-5.1,0,3.2,.85,1.7),{prio:2,tone:eo.TONGUE,zone:4})]}var ly=3.3,K2=5.5,j2=.2,Q2=1.22;function tC(i,t){let[e,n,r]=i,s={tone:null,zone:0,u:0,v:0,side:0};if(t===Le.jaw)return n>Qs-1.3&&e>4&&Math.abs(r)<4.9&&(s.zone=3),s;if(e>4.5){let o=r>=0?1:-1,a=(r-o*K2)*o/(ly*Q2),l=(n-j2)/ly;if(Math.hypot(a,l)<1.3)return s.zone=1,s.u=a,s.v=l,s.side=o,s}if(e>5&&n>=Qs&&n<Qs+1&&Math.abs(r)<5)return s.zone=2,s;if(e>5.5&&e<11&&n>Qs-4.5&&n<Qs+.5&&Math.abs(r)<4.2)return s.zone=6,s;if(e>9.6&&n<-2.2&&n>-5&&Math.abs(r)<3.6){let o=-3.2-.95*Math.abs(Math.sin(r*.9));if(Math.abs(n-o)<.55||Math.abs(r)<.55&&n>o-.2&&n<-2.4)return s.tone=eo.PUPIL,s}return e>-2&&n>4.6&&n<8.4&&e<9&&Math.abs(r)<.7&&(s.tone=eo.FUR_DARK),s}function eC(i,t){let e=[],n=s=>i[Math.max(0,Math.min(i.length-1,s))],r=i.length-1;for(let s=0;s<=t;s++){let o=s/t*r,a=Math.min(r-1,Math.floor(o)),l=o-a,c=n(a-1),u=n(a),d=n(a+1),h=n(a+2);e.push([0,1,2].map(f=>.5*(2*u[f]+(-c[f]+d[f])*l+(2*c[f]-5*u[f]+4*d[f]-h[f])*l*l+(-c[f]+3*u[f]-3*d[f]+h[f])*l*l*l)))}return e}var nC=[[-17,8,0],[-25,9,2],[-30,14,3.5],[-30,22,3],[-25,29,1.5],[-21,31.5,.5]],_0=[3.8,2.1],Zf=5,my=eC(nC,60),iC=i=>my[Math.round(i*60)],x0=i=>zr.toWorld(i),cy=i=>[6.8,14.5,i*5.7],uy=i=>[7.7,7.9,i*5.7],$i=[{n:"hips",par:null,piv:[-8,6,0]},{n:"torso",par:"hips",piv:[-3,12,0]},{n:"chest",par:"torso",piv:[3,19,0]},{n:"head",par:"chest",piv:[5,25.5,0]},{n:"earN",par:"head",piv:x0([1.5,7,-6])},{n:"earP",par:"head",piv:x0([1.5,7,6])},{n:"jaw",par:"head",piv:x0([3.5,Qs,0])},{n:"upperN",par:"torso",piv:cy(-1)},{n:"lowerN",par:"upperN",piv:uy(-1)},{n:"upperP",par:"torso",piv:cy(1)},{n:"lowerP",par:"upperP",piv:uy(1)},{n:"thighN",par:"hips",piv:[-8,13,-9]},{n:"thighP",par:"hips",piv:[-8,13,9]},{n:"footN",par:"thighN",piv:[-1.5,3.4,-10]},{n:"footP",par:"thighP",piv:[-1.5,3.4,10]},...Array.from({length:Zf},(i,t)=>({n:"tail"+t,par:t===0?"hips":"tail"+(t-1),piv:iC(t/Zf)})),{n:"ball",par:null,piv:[34,3.1,0]}],Ai=$i.length,Le=Object.fromEntries($i.map((i,t)=>[i.n,t]));$i.forEach(i=>{i.par=i.par===null?-1:Le[i.par]});var gy=zr.pos.map(i=>i/Te),_y=[zr.pos[0]/Te,zr.toWorld([0,13.5,0])[1]/Te,zr.pos[2]/Te],eD=$i[Le.head].piv.map(i=>i/Te),xy=(zr.pos[0]+7.5)/Te;function rC(){let i=Array.from({length:Ai},()=>[]);i[Le.hips].push(Ks(-8,9.5,0,13.4,9.7,12.4,{prio:0})),i[Le.torso].push(Ks(3.6,15,0,10.2,10.8,10.6,{prio:0}),Ks(9.4,15.4,0,5.4,10.4,8.6,{prio:1,kind:1})),i[Le.chest].push(Ks(6.6,24.2,0,7.8,5.6,8,{prio:0})),i[Le.head].push(...$2(zr));for(let t of[-1,1]){let e=t<0?Le.upperN:Le.upperP,n=t<0?Le.lowerN:Le.lowerP,r=t<0?Le.thighN:Le.thighP,s=t<0?Le.earN:Le.earP;i[e].push(g0([6.8,13,t*5.7],[7.7,7.9,t*5.7],3.7,3.45,{prio:0})),i[n].push(g0([7.7,7.9,t*5.7],[8.6,2.8,t*5.7],3.45,3.2,{prio:0}),Ks(10.4,1.7,t*5.7,4.6,1.8,3.5,{prio:1,kind:1}));let o=t<0?Le.footN:Le.footP;i[r].push(Ks(-7.5,8.8,t*10,9.6,8.8,5.6,{prio:0})),i[o].push(g0([-5.5,6.6,t*10],[-.8,2.4,t*10.2],3,2.4,{prio:0}),Ks(2.6,1.6,t*10.2,6.2,1.9,3.1,{prio:1,kind:1})),i[s].push(...Z2(zr,t))}i[Le.jaw].push(...J2(zr)),i[Le.ball].push(Ks(34,3.1,0,3.1,3.1,3.1,{prio:5,tone:eo.BALL}));for(let[t,e,n]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){let r=34+t*3.1,s=3.1+e*3.1,o=n*3.1,a=1.55;i[Le.ball].push({prio:6,tone:eo.SPARK,box:[r-a,r+a,s-a,s+a,o-a,o+a],fn:(l,c,u)=>(l-r)**2+(c-s)**2+(u-o)**2<=a*a&&(l-34)**2+(c-3.1)**2+u**2<=3.1*3.1})}return i}var Jf=-42,sC=46,Kf=0,oC=60,jf=-26,aC=28,Ec=Math.ceil((sC-Jf)/Te),Ac=Math.ceil((oC-Kf)/Te),$f=Math.ceil((aC-jf)/Te),Hf=i=>Jf+(i+.5)*Te,Tc=i=>Kf+(i+.5)*Te,Wf=i=>jf+(i+.5)*Te,Xf=(i,t,e)=>(e*Ac+t)*Ec+i,Xa=(i,t,e,n)=>[Math.max(0,Math.floor((i-e)/Te)),Math.min(n-1,Math.ceil((t-e)/Te))],lC=(()=>{let i=Math.cos(Gr),t=Math.sin(Gr),e=Math.cos(Ya),n=Math.sin(Ya),r=[-.45,.8,.55],s=r[0],o=r[1]*e+r[2]*n,a=-r[1]*n+r[2]*e,l=[s*i-a*t,o,s*t+a*i],c=Math.hypot(...l);return l.map(u=>u/c)})(),vy=lC,no=Ec*Ac*$f,js=new Uint8Array(no),v0=new Uint8Array(no),y0=new Int8Array(no),zo=new Int8Array(no),hy=new Float32Array(no),M0=new Uint8Array(no),qf=new Int8Array(no),S0=new Float32Array(no);function cC(i,t,e,n,r){let s=1e9,o=-1,a=1e9,l=-1,c=1e9,u=-1,d=[],h=(p,x,g,_,S,w)=>{s=Math.min(s,p),o=Math.max(o,x),a=Math.min(a,g),l=Math.max(l,_),c=Math.min(c,S),u=Math.max(u,w)};for(let p of t){let[x,g]=Xa(p.box[0],p.box[1],Jf,Ec),[_,S]=Xa(p.box[2],p.box[3],Kf,Ac),[w,v]=Xa(p.box[4],p.box[5],jf,$f);h(x,g,_,S,w,v);let y=p.prio??0;for(let b=w;b<=v;b++)for(let m=_;m<=S;m++)for(let M=x;M<=g;M++){let A=Xf(M,m,b);js[A]&&y0[A]>y||p.fn(Hf(M),Tc(m),Wf(b))&&(js[A]||d.push(A),js[A]=1,v0[A]=p.kind??0,y0[A]=y,zo[A]=p.tone??-1,hy[A]=0,M0[A]=0,qf[A]=p.zone??0,S0[A]=0)}}if(e)for(let p of e){let[x,g]=Xa(p.x-p.r,p.x+p.r,Jf,Ec),[_,S]=Xa(p.y-p.r,p.y+p.r,Kf,Ac),[w,v]=Xa(p.z-p.r,p.z+p.r,jf,$f);h(x,g,_,S,w,v);for(let y=w;y<=v;y++)for(let b=_;b<=S;b++)for(let m=x;m<=g;m++){if(Tc(b)<.4||(Hf(m)-p.x)**2+(Tc(b)-p.y)**2+(Wf(y)-p.z)**2>p.r*p.r)continue;let M=Xf(m,b,y);js[M]||d.push(M),js[M]=1,v0[M]=p.s>.9?1:0,y0[M]=0,zo[M]=-1,hy[M]=p.s,M0[M]=Math.floor(p.s*9)%2===1?1:0,qf[M]=0,S0[M]=.7+.3*p.s}}let f=(p,x,g)=>p<0||x<0||g<0||p>=Ec||x>=Ac||g>=$f?0:js[Xf(p,x,g)];for(let p=c;p<=u;p++)for(let x=a;x<=l;x++)for(let g=s;g<=o;g++){let _=Xf(g,x,p);if(!js[_]||f(g+1,x,p)&&f(g-1,x,p)&&f(g,x+1,p)&&f(g,x-1,p)&&f(g,x,p+1)&&f(g,x,p-1))continue;let S=0,w=0,v=0;for(let L=-2;L<=2;L++)for(let O=-2;O<=2;O++)for(let Y=-2;Y<=2;Y++)!Y&&!O&&!L||f(g+Y,x+O,p+L)&&(S-=Y,w-=O,v-=L);let y=Math.hypot(S,w,v)||1,b=zo[_]>=0?zo[_]:v0[_]?W2:H2,m=qf[_],M=0,A=0,T=0;if((i===Le.head||i===Le.jaw)&&zo[_]<0&&m===0){let L=tC(zr.toLocal(Hf(g),Tc(x),Wf(p)),i);L.tone!==null&&(b=L.tone),m=L.zone,M=L.u,A=L.v,T=L.side}else i===Le.head&&zo[_]<0;n.pos.push(Hf(g)/Te,Tc(x)/Te,Wf(p)/Te),n.bone.push(i),n.nrm.push(S/y,w/y,v/y,M0[_]),n.code.push(b),n.zone.push(m),n.puff.push(S0[_]),n.rnd.push(r()),n.face.push(M,A,T,0)}for(let p of d)js[p]=0,zo[p]=-1,qf[p]=0}async function yy(i){let t=bs(7),e=rC(),n={pos:[],bone:[],nrm:[],code:[],zone:[],puff:[],face:[],rnd:[]};for(let s=0;s<Ai;s++){let o=null;if($i[s].n.startsWith("tail")){let a=+$i[s].n.slice(4),l=Math.max(0,a/Zf-.03),c=Math.min(1,(a+1)/Zf+.03);o=[];for(let u=Math.round(l*60);u<=Math.round(c*60);u++){let d=u/60,[h,f,p]=my[u];o.push({x:h,y:f,z:p,s:d,r:_0[0]+(_0[1]-_0[0])*d})}}cC(s,e[s],o,n,t),i&&i(),await new Promise(a=>setTimeout(a,0))}return{n0:n.bone.length,pos:Float32Array.from(n.pos),bone:Float32Array.from(n.bone),nrm:Float32Array.from(n.nrm),code:Float32Array.from(n.code),zone:Float32Array.from(n.zone),puff:Float32Array.from(n.puff),face:Float32Array.from(n.face),rnd:Float32Array.from(n.rnd)}}var Cc=Math.PI/180,pi=7,Rc=(i,t,e)=>Math.min(e,Math.max(t,i)),T0={open:1,happy:0,wide:0,dil:0,mouth:0,tongue:0,look:1,tail:1,breath:.12,wig:0,trem:0,flick:0,lick:0,shake:0,rub:0,puff:0,blink:1,turn:0,walk:0,bfreq:1.5},uC=Object.keys(T0),My={tail0:[0,0,0,0,0,14],tail1:[0,0,0,0,0,8],tail2:[0,0,0,0,0,-4],tail3:[0,0,0,0,0,-34],tail4:[0,0,0,0,0,-48]},nd={tail0:[0,0,0,0,0,40],tail1:[0,0,0,0,0,14],tail2:[0,0,0,0,0,10],tail3:[0,0,0,0,0,6],tail4:[0,0,0,0,0,4]},Cy={tail0:[0,-2.4,0,0,-90,-20],tail1:[0,0,0,0,-30,70],tail2:[0,0,0,0,-80,70],tail3:[0,0,0,0,-50,0],tail4:[0,0,0,0,-25,0]},b0={tail0:[0,0,0,0,0,-14],tail1:[0,0,0,0,0,-12],tail2:[0,0,0,0,0,4]},hC={earN:[0,0,0,0,22,-6],earP:[0,0,0,0,-22,-6]},fC={tail0:[-1.2,-.3,1,0,-78.3,20.4],tail1:[0,0,0,0,-60.3,56.1],tail2:[0,0,0,0,-47.6,41.6],tail3:[0,0,0,0,10.2,53.2],tail4:[0,0,0,0,21.6,27.8]},Ry={hips:[0,0,0],torso:[-1,3.2,0,0,0,-60],chest:[0,0,0,0,0,18],head:[-3.9,-1.5,0,0,0,42],upperN:[1.4,3.8,1.6,0,0,60],upperP:[1.4,3.8,-1.6,0,0,60],lowerN:[0,0,0,0,0,72,.7],lowerP:[0,0,0,0,0,72,.7],thighN:[0,0,4,0,0,0,.55],thighP:[0,0,-4,0,0,0,.55],...fC},dC={hips:[0,-2.6,0],torso:[0,-2.2,0],chest:[0,-1.4,0],head:[0,-1,0,0,0,-4],upperN:[0,1.5,0,0,0,-6],upperP:[0,1.5,0,0,0,-6],lowerN:[0,0,0,0,0,-72],lowerP:[0,0,0,0,0,-72],thighN:[0,-.6,0],thighP:[0,-.6,0],...Cy},pC={tail0:[0,0,0,0,0,30],tail1:[0,0,0,0,0,14],tail2:[0,0,0,0,0,6],tail3:[0,0,0,0,0,-6],tail4:[0,0,0,0,0,-12]},Qf={hips:[-1,4.4,0,0,0,-8],torso:[0,-2,0,0,0,-14],chest:[0,-1.2,0,0,0,-8],head:[0,0,0,0,0,18],upperN:[0,0,0,0,0,20],upperP:[0,0,0,0,0,20],thighN:[0,-4.5,0,0,0,-30],thighP:[0,-4.5,0,0,0,-30],footN:[0,0,0,0,0,30],footP:[0,0,0,0,0,30],...pC},Za={walk:1,look:.35,tail:.4,breath:.2},Zi={sit:{b:{},t:{}},sleep:{b:{hips:[0,0,0],torso:[1.5,-6.5,0,0,0,-12],chest:[3,-5.5,0,0,0,-8],head:[1.5,-3.5,2.2,8,20,-10],upperN:[0,-4,3.4,0,0,80],upperP:[0,-4,-1.2,0,0,80],thighN:[0,0,1],thighP:[0,0,-1],...Cy,...hC},t:{open:0,happy:-1,mouth:0,tongue:0,look:0,tail:.12,breath:1.5,bfreq:1.9,blink:0}},slow:{b:{head:[0,-.6,0,0,0,-8],torso:[0,0,0,0,0,-2]},t:{open:.3,blink:0,tail:.7}},lookA:{b:{head:[0,0,0,12,40,4],torso:[0,0,0,0,6,0],earN:[0,0,0,0,30,0],earP:[0,0,0,0,8,6],...My},t:{look:.1,tail:.5}},lookB:{b:{head:[0,0,0,-12,-38,5],torso:[0,0,0,0,-6,0],earN:[0,0,0,0,-6,6],earP:[0,0,0,0,-30,0],...My},t:{look:.1,tail:.5}},groomA:{b:{torso:[0,-.5,0,0,0,-8],chest:[0,-.5,0,0,0,-4],head:[0,-.5,0,0,14,-12],upperN:[0,0,0,0,0,84],lowerN:[0,0,0,0,0,96]},t:{open:.42,tongue:1,mouth:.18,lick:1,look:.3,blink:0}},groomB:{b:{torso:[0,-1,0,0,-6,-8],head:[0,-1,0,-16,6,-6],upperN:[0,0,0,0,0,98],lowerN:[0,0,0,0,0,70],earN:[0,0,0,0,0,0]},t:{open:.4,look:.1,blink:0}},groomC:{b:{torso:[0,-1,0,0,-6,-8],head:[0,-1,0,-22,6,-6],upperN:[0,0,0,0,0,104],lowerN:[0,0,0,0,0,108],earN:[0,0,0,0,0,-24]},t:{open:.4,look:.1,blink:0}},yawnA:{b:{torso:[0,0,0,0,0,4],chest:[0,.5,0,0,0,6],head:[0,.5,0,0,0,16],earN:[0,0,0,0,32,-14],earP:[0,0,0,0,-32,-14]},t:{open:0,mouth:1,look:0,tail:.5,blink:0}},yawnB:{b:{head:[0,0,0,0,0,-3],earN:[0,0,0,0,18,-6],earP:[0,0,0,0,-18,-6]},t:{open:.4,shake:1,look:0,blink:0}},stretchA:{b:{hips:[-1.5,4.4,0,0,0,-6],torso:[0,0,0,0,0,-14],chest:[0,-1,0,0,0,-10],head:[0,-1,0,0,0,20],upperN:[0,0,0,0,0,66],upperP:[0,0,0,0,0,66],lowerN:[0,0,0,0,0,10],lowerP:[0,0,0,0,0,10],thighN:[0,0,0,0,0,-6],thighP:[0,0,0,0,0,-6],tail0:[0,0,0,0,0,32]},t:{open:0,mouth:.18,look:0,tail:.4,blink:0}},loaf:{b:Ry,t:{open:1,look:.6,tail:.1,breath:.34,blink:1}},playA:{b:{hips:[-1,3.6,0,0,0,-4],torso:[0,-3.5,0,0,0,-22],chest:[0,-3,0,0,0,-14],head:[0,-3,0,0,0,10],upperN:[0,0,0,0,0,28],upperP:[0,0,0,0,0,28],lowerN:[0,0,0,0,0,-6],lowerP:[0,0,0,0,0,-6],thighN:[0,-2,0],thighP:[0,-2,0],...b0,earN:[0,0,0,0,-6,14],earP:[0,0,0,0,6,14],ball:[0,0,0,0,0,0,1]},t:{dil:1,wide:.3,wig:1,tail:2,flick:.7,look:.9,blink:0,walk:0}},swatWind:{b:{hips:[-1,3.8,0,0,0,-4],torso:[-.6,-3.5,0,0,0,-20],chest:[-.3,-3,0,0,0,-12],head:[0,-3,0,0,0,10],upperN:[0,0,0,0,0,28],upperP:[0,0,0,-12,0,45],lowerN:[0,0,0,0,0,-6],lowerP:[0,0,0,0,0,-130],thighN:[0,-2,0],thighP:[0,-2,0],...b0,tail2:[0,0,0,0,0,10],earN:[0,0,0,0,-6,14],earP:[0,0,0,0,6,14],ball:[0,0,0,0,0,0,1]},t:{dil:1,wide:.3,wig:.3,tail:2,flick:1,look:.9,blink:0,walk:0}},swatHit:{b:{hips:[-1,4,0,0,0,-4],torso:[1.6,-4.4,0,0,0,-28],chest:[.8,-3.4,0,0,0,-16],head:[0,-3.5,0,0,0,12],upperN:[0,0,0,0,0,28],upperP:[0,0,0,-12,0,44],lowerN:[0,0,0,0,0,-6],lowerP:[0,0,0,0,0,16],thighN:[0,-2,0],thighP:[0,-2,0],...b0,tail2:[0,0,0,0,0,10],earN:[0,0,0,0,-6,14],earP:[0,0,0,0,6,14],ball:[0,0,0,0,0,0,1]},t:{dil:1,wide:.3,wig:0,tail:1.5,flick:1,look:.9,blink:0,walk:0}},purr:{b:{head:[0,-.4,0,0,0,-4],torso:[0,-.6,0],earN:[0,0,0,0,26,-10],earP:[0,0,0,0,-26,-10],...nd},t:{open:0,happy:1,look:1,rub:1,trem:1,tail:.25,breath:.2,blink:0}},meowA:{b:{head:[0,.8,0,0,0,16],torso:[0,0,0,0,0,5],chest:[0,.4,0,0,0,4],earN:[0,0,0,0,-4,14],earP:[0,0,0,0,4,14]},t:{open:.92,mouth:.8,look:.85,blink:0}},meowB:{b:{head:[0,.4,0,0,0,10],torso:[0,0,0,0,0,3],earN:[0,0,0,0,-4,12],earP:[0,0,0,0,4,12]},t:{open:.94,mouth:.4,look:.85,blink:0}},startA:{b:{hips:[-5,6.6,0,0,0,4],torso:[-1,1,0,0,0,6],head:[0,.5,0,0,0,10],upperN:[0,0,0,0,0,-12],upperP:[0,0,0,0,0,-12],thighN:[0,0,0,0,0,-10],thighP:[0,0,0,0,0,-10],earN:[0,0,0,0,44,-18],earP:[0,0,0,0,-44,-18],...nd,tail0:[0,0,0,0,0,46]},t:{wide:1,dil:.55,puff:1,look:.7,tail:.3,blink:0}},startB:{b:{hips:[-5,-.4,0,0,0,2],torso:[-1,-.4,0,0,0,4],head:[0,0,0,0,0,8],upperN:[0,0,0,0,0,-8],upperP:[0,0,0,0,0,-8],earN:[0,0,0,0,44,-18],earP:[0,0,0,0,-44,-18],...nd,tail0:[0,0,0,0,0,44]},t:{wide:1,dil:.55,puff:1,look:.7,tail:.3,blink:0}},walkL:{b:{...Qf},t:{...Za,turn:-28}},walkR:{b:{...Qf},t:{...Za,turn:112}},standL:{b:{...Qf},t:{...Za,walk:0,turn:-28}},standR:{b:{...Qf},t:{...Za,walk:0,turn:112}},sitL:{b:{},t:{turn:-28,look:.6}},sitR:{b:{},t:{turn:112,look:.6}}},E0=(i,t,e={})=>{let n={b:{},t:e};for(let[r,s]of Object.entries(i))n.b[r]=s.map((o,a)=>a<6?o*t:o);return n},id=(i,t,e={})=>E0(Zi[i].b,t,e);Zi.riseL={...id("walkL",.5),t:{...Za,walk:0,turn:-14,look:.7}};Zi.riseR={...id("walkR",.5),t:{...Za,walk:0,turn:56,look:.7}};Zi.down={...E0(dC,.55),t:{open:.35,look:.3,tail:.5,breath:.25,blink:0}};var mC=(i,t)=>{let e={b:{},t:{}};for(let[n,r]of Object.entries(i))e.b[n]=r.map((s,o)=>o<6?s*t:o===6?1+(s-1)*t:s);return e};Zi.loafDown={...mC(Ry,.5),t:{open:1,look:.5,tail:.4,breath:.25,blink:1}};Zi.leanF={...id("stretchA",.45),t:{open:.7,look:.5,tail:.7,blink:0}};Zi.crouchPre={...id("playA",.5),t:{dil:.5,look:.9,tail:1.2,blink:0}};Zi.hopA={...E0({...Zi.stretchA.b,head:[0,.6,0,0,0,12],earN:[0,0,0,0,-4,14],earP:[0,0,0,0,4,14],...nd},.45),t:{open:1,wide:.7,dil:.4,look:.8,tail:.6,blink:0}};var gC={ball:[0,0,0,0,0,0,1]};for(let[i,t]of[["chaseUpL","riseL"],["chaseUpR","riseR"],["chaseL","walkL"],["chaseR","walkR"]])Zi[i]={b:{...Zi[t].b,...gC},t:{...Zi[t].t,look:.5}};function Py(i){let t=new Float32Array(Ai*pi);for(let e=0;e<Ai;e++)t[e*pi+6]=$i[e].n==="ball"?0:1;for(let[e,n]of Object.entries(i.b)){let r=Le[e];if(r===void 0)throw new Error("no bone "+e);n.forEach((s,o)=>{t[r*pi+o]=s})}return{a:t,t:{...T0,...i.t}}}var Vr=Object.fromEntries(Object.entries(Zi).map(([i,t])=>[i,Py(t)])),Iy=Object.keys(Vr);function rd(i,t){Vr[i]=Py(t)}var _C={hips:0,torso:.03,chest:.06,head:.12,earN:.16,earP:.18,jaw:.14,upperN:.05,upperP:.09,lowerN:.1,lowerP:.14,thighN:.02,thighP:.04,footN:.05,footP:.07,tail0:.08,tail1:.12,tail2:.16,tail3:.2,tail4:.24,ball:.1},xC={head:.35,upperN:.2,upperP:.3,lowerN:.3,lowerP:.4,earN:.3,earP:.3,tail0:.25,tail1:.3,tail2:.35,tail3:.4,tail4:.45},Sy=.26,td=.4,by=.34,ed=.34,wy=.95,Ty=1.8,$a=[-2.5/Te,0,0],vC=i=>{for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return i},Ly=i=>i*i*(3-2*i),yC=$i.map(i=>i.n.startsWith("tail")?.25:i.n.startsWith("ear")?.3:i.n==="jaw"||i.n==="ball"?0:1),MC=i=>Rc(.3+i/380,.3,.9);function Ey(i,t){let e=Ly(i);if(!t)return e;let n=1.2,r=n+1,s=1+r*Math.pow(i-1,3)+n*Math.pow(i-1,2);return e+(s-e)*t*.5}var w0=(i,t)=>{let e=new Array(9);for(let n=0;n<3;n++)for(let r=0;r<3;r++)e[n*3+r]=i[n*3]*t[r]+i[n*3+1]*t[3+r]+i[n*3+2]*t[6+r];return e};function Ay(i,t,e){let n=Math.cos(i),r=Math.sin(i),s=Math.cos(t),o=Math.sin(t),a=Math.cos(e),l=Math.sin(e),c=[s,0,o,0,1,0,-o,0,s],u=[a,-l,0,l,a,0,0,0,1],d=[1,0,0,0,n,-r,0,r,n];return w0(w0(c,u),d)}function A0(){let i=new Float32Array(Ai*pi),t=new Float32Array(Ai*pi),e=new Float32Array(Ai*pi),n={...T0},r={...n},s={...n},o=new Float32Array(Ai*12),a=1,l=1,c="sit",u=Vr.sit,d={phase:0,amp:0},h=0;i.set(Vr.sit.a),t.set(i),e.set(i);function f(y,b){let m=0;for(let M=0;M<Ai;M++){let A=yC[M];if(!A)continue;let T=M*pi;m+=A*(3*(Math.abs(i[T]-y[T])+Math.abs(i[T+1]-y[T+1])+Math.abs(i[T+2]-y[T+2]))+Math.abs(i[T+3]-y[T+3])+Math.abs(i[T+4]-y[T+4])+Math.abs(i[T+5]-y[T+5]))}return m+Math.abs(n.turn-b.turn)*.8}function p(y,b){if(!Vr[y])return!1;let m=Vr[y];return b==null&&(b=MC(f(m.a,m.t))),t.set(i),Object.assign(r,n),c=y,u=m,e.set(u.a),Object.assign(s,u.t),a=0,l=Math.max(.05,b),!0}function x(y){Vr[y]&&(c=y,u=Vr[y],i.set(u.a),t.set(i),e.set(i),a=1,Object.assign(n,u.t),Object.assign(r,u.t),Object.assign(s,u.t))}function g(y){a<1&&(a=Math.min(1,a+y/l));for(let m=0;m<Ai;m++){let M=$i[m].n,A=Rc((a-(_C[M]||0))/(1-Sy),0,1),T=Ey(A,xC[M]||0);for(let L=0;L<pi;L++)i[m*pi+L]=t[m*pi+L]+(e[m*pi+L]-t[m*pi+L])*T}let b=Ey(Rc((a-.1)/(1-Sy),0,1),0);for(let m of uC)n[m]=r[m]+(s[m]-r[m])*b;h+=y*n.bfreq}function _(y){let b=y.t||0,m=y.motion?1:0,M=Math.sin(b*13)*n.wig,A=Math.sin(b*13-.9)*n.wig,T=Math.max(0,Math.sin(b*3.3))**2*n.flick,L=n.walk*d.amp,O=d.phase,Y=Math.PI*2,F=z=>{let et=(O-z)%1;if(et<0&&(et+=1),et<td){let J=et/td;return[-1+2*Ly(J),Math.sin(Math.PI*J)]}return[1-2*(et-td)/(1-td),0]},H=L>.001?{N:F(.25),P:F(.75),hN:F(0),hP:F(.5)}:null,W=n.turn*Cc;for(let z=0;z<Ai;z++){let et=z*pi,J=i[et],D=i[et+1],rt=i[et+2],it=i[et+3]*Cc,ft=i[et+4]*Cc,G=i[et+5]*Cc,xt=i[et+6],dt=$i[z].n;if(m){let ht=Math.sin(h)*n.breath;if(dt==="torso"?D+=ht*.35:dt==="chest"&&(D+=ht*.65),dt.startsWith("tail")){let at=+dt.slice(4);ft+=Math.sin(b*1.7+at*.9)*n.tail*.075,G+=Math.sin(b*1.1+at*.7)*n.tail*.05,ft+=A*(at<3?.07:.1),at>=3&&(ft+=Math.sin(b*15+at)*T*.34,G+=Math.sin(b*11+at)*T*.12),at>=3&&(ft+=Math.sin(b*41+at*2)*n.trem*.06,G+=Math.sin(b*37+at)*n.trem*.1)}if(dt==="hips"&&(ft+=M*.13),dt==="torso"&&(ft-=M*.11,D+=Math.sin(b*43)*n.trem*.09),dt==="chest"&&(D+=Math.sin(b*43+1)*n.trem*.09),dt==="head"&&(ft+=Math.sin(b*17)*n.shake*.2+Math.sin(b*2.6)*n.rub*.13,G+=Math.sin(b*8.5)*n.lick*.06,it+=Math.sin(b*2.6+1.5)*n.rub*.1),dt==="lowerN"&&(G+=Math.sin(b*8.5+1)*n.lick*.07),H){let at=Math.sin(O*Y*2);if(dt==="upperN")G+=H.N[0]*L*by;else if(dt==="upperP")G+=H.P[0]*L*by;else if(dt==="lowerN")G-=H.N[1]*L*wy;else if(dt==="lowerP")G-=H.P[1]*L*wy;else if(dt==="thighN")G+=H.hN[0]*L*ed,D+=H.hN[1]*L*Ty;else if(dt==="thighP")G+=H.hP[0]*L*ed,D+=H.hP[1]*L*Ty;else if(dt==="footN")G+=-H.hN[0]*L*ed-H.hN[1]*L*.35,D+=H.hN[1]*L*1;else if(dt==="footP")G+=-H.hP[0]*L*ed-H.hP[1]*L*.35,D+=H.hP[1]*L*1;else if(dt==="hips")ft+=Math.sin(O*Y)*L*.06,D+=at*L*.22;else if(dt==="torso")ft-=Math.sin(O*Y)*L*.05,D+=at*L*.18;else if(dt==="chest")D+=at*L*.16;else if(dt==="head")ft+=Math.sin(O*Y+.6)*L*.06,G+=at*L*.03,D-=at*L*.1;else if(dt.startsWith("tail")){let wt=+dt.slice(4);ft+=Math.sin(O*Y-.5-wt*.55)*L*.15,G+=Math.sin(O*Y*2-wt*.6)*L*.04}}}dt==="jaw"&&(G-=n.mouth*30*Cc);let Nt=Ay(it,ft,G);if(dt==="head"){let ht=W===0?y.yaw:Rc(vC(y.yaw-W),-.95,1.7),at=y.yaw0*Rc(1-Math.abs(W)/.8,0,1);Nt=w0(Ay(0,at+(ht-at)*n.look,y.pitch*n.look),Nt)}let Rt=$i[z].piv,Gt=Rt[0]/Te,$t=Rt[1]/Te,zt=Rt[2]/Te,E=Nt.map(ht=>ht*xt),R=Gt+J/Te-(E[0]*Gt+E[1]*$t+E[2]*zt),$=$t+D/Te-(E[3]*Gt+E[4]*$t+E[5]*zt),lt=zt+rt/Te-(E[6]*Gt+E[7]*$t+E[8]*zt),vt=$i[z].par,B=z*12;if(vt<0){if(o[B]=E[0],o[B+1]=E[1],o[B+2]=E[2],o[B+3]=R,o[B+4]=E[3],o[B+5]=E[4],o[B+6]=E[5],o[B+7]=$,o[B+8]=E[6],o[B+9]=E[7],o[B+10]=E[8],o[B+11]=lt,W!==0){let ht=Math.cos(W),at=Math.sin(W);for(let wt=0;wt<4;wt++){let gt=o[B+wt],X=o[B+8+wt];o[B+wt]=ht*gt+at*X,o[B+8+wt]=-at*gt+ht*X}o[B+3]+=$a[0]-(ht*$a[0]+at*$a[2]),o[B+11]+=$a[2]-(-at*$a[0]+ht*$a[2])}}else{let ht=vt*12;for(let at=0;at<3;at++){let wt=o[ht+at*4],gt=o[ht+at*4+1],X=o[ht+at*4+2],nt=o[ht+at*4+3];o[B+at*4]=wt*E[0]+gt*E[3]+X*E[6],o[B+at*4+1]=wt*E[1]+gt*E[4]+X*E[7],o[B+at*4+2]=wt*E[2]+gt*E[5]+X*E[8],o[B+at*4+3]=wt*R+gt*$+X*lt+nt}}}return o}let S=[34/Te,3.1/Te,0];function w(y,b){let m=Le.ball,M=i[m*pi+6],A=m*12,T=y.map(L=>L*M);o[A]=T[0],o[A+1]=T[1],o[A+2]=T[2],o[A+3]=b[0]-(T[0]*S[0]+T[1]*S[1]+T[2]*S[2]),o[A+4]=T[3],o[A+5]=T[4],o[A+6]=T[5],o[A+7]=b[1]-(T[3]*S[0]+T[4]*S[1]+T[5]*S[2]),o[A+8]=T[6],o[A+9]=T[7],o[A+10]=T[8],o[A+11]=b[2]-(T[6]*S[0]+T[7]*S[1]+T[8]*S[2])}function v(y,b,m=[0,0,0]){let M=y*12;return m[0]=o[M]*b[0]+o[M+1]*b[1]+o[M+2]*b[2]+o[M+3],m[1]=o[M+4]*b[0]+o[M+5]*b[1]+o[M+6]*b[2]+o[M+7],m[2]=o[M+8]*b[0]+o[M+9]*b[1]+o[M+10]*b[2]+o[M+11],m}return{target:p,snap:x,step:g,solve:_,carry:v,placeBall:w,get ballScale(){return i[Le.ball*pi+6]},glob:n,gait:d,get dur(){return l},get moving(){return a<1},get name(){return c},get k(){return a},W:o}}var _s=3.1/Te,Ny=240,SC=.42,Fy=78,Dy=.55,Oy=.7,bC=(i,t)=>{let e=new Array(9);for(let n=0;n<3;n++)for(let r=0;r<3;r++)e[n*3+r]=i[n*3]*t[r]+i[n*3+1]*t[3+r]+i[n*3+2]*t[6+r];return e};function wC(i,t){let e=Math.cos(t),n=Math.sin(t),r=1-e,[s,o,a]=i;return[r*s*s+e,r*s*o-n*a,r*s*a+n*o,r*s*o+n*a,r*o*o+e,r*o*a-n*s,r*s*a-n*o,r*o*a+n*s,r*a*a+e]}function Uy(i){let t={on:!1,s:0,v:0,y:0,vy:0,R:[1,0,0,0,1,0,0,0,1],om:[0,0,0],walk0:0,armed:!1,v0:0,hits:0,shown:!1,start(e){t.on=!0,t.s=0,t.v=0,t.y=0,t.vy=0,t.om=[0,0,0],t.walk0=e,t.armed=!1,t.shown=!1,t.hits=0},arm(e){t.armed=!0,t.v0=e},hit(){t.armed=!1,t.v=t.v0,t.vy=Oy*t.v0,t.hits++},get onFloor(){return t.y<=.001&&Math.abs(t.vy)<.5},step(e,n,r){t.vy-=Ny*e,t.y+=t.vy*e,t.y<=0&&(t.y=0,t.vy=t.vy<-8?-t.vy*SC:0);let s=t.y<=.001&&Math.abs(t.vy)<.5;if(s){let a=Fy*e;Math.abs(t.v)<=a?t.v=0:t.v-=Math.sign(t.v)*a}t.s+=t.v*e,t.s>r&&(t.s=r,t.v>0&&(t.v=-t.v*Dy)),t.s<n&&(t.s=n,t.v<0&&(t.v=-t.v*Dy)),s&&(t.om=[t.v*i[2]/_s,0,-t.v*i[0]/_s]);let o=Math.hypot(...t.om);o>1e-4&&(t.R=bC(wC([t.om[0]/o,t.om[1]/o,t.om[2]/o],o*e),t.R))}};return t}var By=i=>Math.sqrt(i/(1/(2*Fy)+2*Oy/Ny));var ky=" .:-=+*#%@",C0=660,sd=6,TC=3,EC=56,R0=112,AC=2600,zy=18,Gy=6.5,xs=-2-Gr,od=460,Vy=17,Pc=[-Math.cos(Gr),0,-Math.sin(Gr)],P0=[12.5/Te,1.7/Te,5.7/Te],I0=3/Te,zn=(i,t,e,n)=>[Le[i],[t/Te,e/Te,n/Te]],CC=[zn("head",25,32,0),zn("head",9,31,10.8),zn("head",9,31,-10.8),zn("head",10.5,44.3,0),zn("head",-1,33.6,0),zn("chest",14.4,24,0),zn("hips",-21.4,9.5,0),zn("hips",-8,9.5,12.4),zn("hips",-8,9.5,-12.4),zn("hips",-8,.5,0),zn("tail1",-30,14,3.5),zn("tail2",-30,22,3),zn("tail4",-21,31.5,.5),zn("lowerN",12,.4,-5.7),zn("lowerP",12,.4,5.7),zn("footN",8.8,.8,-10.2),zn("footP",8.8,.8,10.2)],RC=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= .5; } return v; }
float bayer2(vec2 a){ a = floor(a); return fract(a.x * .5 + a.y * a.y * .75); }
float bayer4(vec2 a){ return bayer2(.5 * a) * .25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(.5 * a) * .25 + bayer2(a); }
`,PC="void main(){ gl_Position = vec4(position.xy, 0., 1.); }",IC=`
precision highp float;
uniform vec2 uRes; uniform vec2 uCss; uniform float uDpr; uniform float uTime; uniform float uScroll; uniform vec2 uPar;
uniform sampler2D uTrail; uniform sampler2D uAtlas;
uniform vec3 uInk; uniform vec3 uAccent; uniform float uFarA; uniform float uMidA; uniform float uTrA;
uniform vec4 uStar[3]; uniform vec4 uStarP[3]; uniform vec3 uStarCol; uniform vec3 uStarCol2;
${RC}
float glyph(vec2 cu, float idx){ return texture2D(uAtlas, vec2((idx + cu.x) / 10., 1. - cu.y)).a; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;          // css px, y down

  // far: fine soft dither. The Bayer cells are anchored to the screen; the noise field underneath drifts and shifts with depth.
  vec2 fc = floor(p / 2.);
  vec2 fp = (fc + .5) * 2. + vec2(uPar.x * -5., uScroll * .05 + uPar.y * -5.);
  float f = fbm(fp * .0042 + vec2(uTime * .010, uTime * .006));
  float dens = smoothstep(.30, .82, f) * .55;
  float farA = step(bayer8(fc), dens) * uFarA;

  // pointer path: dither under it becomes faint ASCII glyphs
  vec2 gcell = vec2(8., 14.);
  vec2 gc = floor(p / gcell); vec2 gcen = (gc + .5) * gcell;
  float tr = texture2D(uTrail, vec2(gcen.x / uCss.x, 1. - gcen.y / uCss.y)).a;
  float inTr = smoothstep(.07, .32, tr);
  farA *= 1. - inTr;
  float trA = 0.;
  if (tr > .07) {
    float n = hash(gc + floor(uTime * 2.5));
    float idx = floor(clamp(tr * 1.25 + (n - .5) * .3, .08, 1.) * 8.99) + 1.;
    trA = glyph(fract(p / gcell), idx) * inTr * uTrA;
  }

  // mid: faint ASCII glyph field
  vec2 mc = vec2(9., 16.);
  vec2 mp = p + vec2(uPar.x * -14., uScroll * .14 + uPar.y * -14.);
  vec2 mcell = floor(mp / mc);
  float mf = fbm(mcell * vec2(.034, .048) + vec2(uTime * .02, -uTime * .012));
  float mh = hash(mcell * 1.7);
  float show = smoothstep(.5, .7, mf) * step(.34, mh);
  float midIdx = min(floor(clamp((mf - .5) / .42, 0., 1.) * 7. + 1. + mh * 1.6), 9.);
  float midA = glyph(fract(mp / mc), midIdx) * show * uMidA;
  vec3 mcol = mix(uInk, uAccent, step(.94, hash(mcell + 3.1)));

  vec4 c = vec4(uInk * farA, farA);
  c = vec4(mcol * midA, midA) + c * (1. - midA);
  c = vec4(uInk * trA, trA) + c * (1. - trA);

  // Comets: up to three at once. Each is whole 3 px cells, a short bright head and a tail thinned by a Bayer threshold along its length; its head position
  // and direction (uStar), whether it is on, its tail's current length and its fade (uStarP = on, length, fade) come from the scheduler
  vec2 sc = floor(p / 3.);
  for (int k = 0; k < 3; k++) {
    if (uStarP[k].x > 0.) {
      vec2 v = (sc + .5) * 3. - uStar[k].xy;
      float along = -dot(v, uStar[k].zw);
      float perp = abs(v.x * uStar[k].w - v.y * uStar[k].z);
      float len = max(uStarP[k].y, 1.);
      if (along > -4. && along < len) {
        float tn = clamp(along / len, 0., 1.);
        float wd = mix(3.0, .4, tn);
        float b = (along < 5. ? 1. : exp(-tn * 2.8)) * uStarP[k].z;
        if (perp < wd && b > bayer4(sc) * .96) {
          float sa = along < 5. ? 1. : .9 * (1. - tn * .5);
          vec3 scol = mix(uStarCol, uStarCol2, smoothstep(0., .45, tn));
          c = vec4(scol * sa, sa) + c * (1. - sa);
        }
      }
    }
  }
  gl_FragColor = c;
}`,LC=`
precision highp float;
attribute vec4 aPos; attribute vec4 aNrm; attribute vec4 aTone; attribute vec4 aSeed; attribute vec4 aMisc; attribute vec4 aDyn; attribute vec4 aFace;
uniform vec2 uCss; uniform float uDpr; uniform float uTime; uniform float uScroll;
uniform vec2 uOrigin; uniform vec2 uPar; uniform vec2 uSq; uniform float uShow; uniform float uVox;
uniform float uYaw0; uniform float uPitch0; uniform vec3 uL;
uniform vec4 uEye; uniform vec2 uPup; uniform float uDil; uniform float uMouth; uniform float uTongue; uniform float uTongueX; uniform float uPuff;
uniform float uCometK[6]; uniform float uCometVis[6];
uniform vec4 uBones[${Ai*3}];
uniform vec3 uPal[15]; uniform vec3 uAmb[4];
varying vec3 vCol; varying float vA;
vec3 ry(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
vec3 rx(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
void main(){
  float zone = aTone.y;
  bool isCat = aPos.w > -0.5;
  // ---- the cat: the voxel belongs to one bone and is carried by that bone's matrix, nothing else
  vec3 m = vec3(0.); vec3 nrm = vec3(0., 1., 0.); float bs = 1.; float present = 0.;
  if (isCat) {
    int bi = int(aPos.w + .5) * 3;
    vec4 r0 = uBones[bi]; vec4 r1 = uBones[bi + 1]; vec4 r2 = uBones[bi + 2];
    vec3 pp = aPos.xyz;
    if (aTone.z > 0.) pp += aNrm.xyz * aTone.z * uPuff * (0.7 + aTone.w * 1.7) * 3.4;            // a puffed tail: its voxels spread, each by its own amount
    if (zone > 3.5 && zone < 4.5) pp.x = mix(uTongueX, pp.x, uTongue);                           // the tongue slides back into the mouth
    vec4 p4 = vec4(pp, 1.);
    m = vec3(dot(r0, p4), dot(r1, p4), dot(r2, p4));
    bs = max(length(r0.xyz), 1e-4);
    nrm = vec3(dot(r0.xyz, aNrm.xyz), dot(r1.xyz, aNrm.xyz), dot(r2.xyz, aNrm.xyz)) / bs;
    present = bs > .05 ? 1. : 0.;
  }
  vec3 r = rx(ry(m, uYaw0), uPitch0);
  // the cat's place on screen (uOrigin is the hero's own box, read every frame) and its squash (uSq: scaled about the floor point, the origin)
  vec2 cat = uOrigin + vec2(r.x * uSq.x, -r.y * uSq.y) * uVox;

  // ---- the near layer: its drifting position comes from the flow-field simulation (CPU), plus parallax
  vec2 amb = aDyn.xy;
  amb += uPar * -34.;
  amb.y -= uScroll * .30;
  amb.y = mod(amb.y + 30., uCss.y + 60.) - 30.;
  amb += aDyn.zw;                                  // the pointer's push (and its spring back)

  vec2 pos = isCat ? cat : amb;
  float size;
  if (isCat) {
    // a voxel is drawn once the cat's entrance has reached its own threshold (uShow 0 to 1: the cat dissolves in, voxel by voxel, as it starts to fall)
    size = (aSeed.w < uShow ? 1. : 0.) * present * uVox * 1.06 * bs * max(uSq.x, 1.);
    if (aTone.z > 0.) size *= 1. + .3 * uPuff;
    if (zone > 3.5 && zone < 4.5) size *= smoothstep(.03, .3, uTongue);
  } else size = mix(2.2, 4.6, aSeed.y);
  pos = floor(pos * uDpr + .5) / uDpr;

  // ---- colour: lit from the voxel's turned normal in three tones. The eyes are painted here from each voxel's own eye coordinates (u across,
  // outward positive; v up; in eye radii): a flat lid that closes the eye from the top, the ^ ^ arcs of a happy cat, the down-curved lenses of a sleeping one, a round pupil that widens,
  // a round wide-eyed look, two catch-lights. The inside of the mouth shows only while the jaw is open.
  float code = aTone.x;
  if (zone > .5 && zone < 1.5) {
    float side = aFace.z; float open = side < 0. ? uEye.x : uEye.y;
    vec2 e = aFace.xy; float sc = 1. + uEye.w * .22; float ring = length(e);
    float lid = mix(-.25, 1.3, open);
    if (ring < sc) {
      float lower = max(-.15 - .9 * open * open, -1.3);                     // the lower lid rises as the eye closes: a relaxed lens, not a droop
      if (uEye.z > .5) {
        code = (abs(e.y - (.36 - .6 * e.x * e.x)) < .21 && abs(e.x) < 1.02 * sc) ? 6. : code;
      } else if (uEye.z < -.5) {                                             // a sleeping cat: the closed eye is a relaxed lens, curved down like a smile (a yawn's squeezed eye is a flat line)
        code = (abs(e.y - (-.45 + .55 * e.x * e.x)) < .19 && abs(e.x) < .95 * sc) ? 6. : code;
      } else if (e.y > lid) {
      } else if (e.y > lid - .3 && open < .94) {
        code = open < .12 ? 6. : 0.;                    // a closed eye is a dark line, a half-open one has a soft lid edge
      } else if (e.y < lower) {
      } else {
        vec2 pq = e - vec2(side * uPup.x, uPup.y);
        float pr = mix(.38, .6, uDil) * mix(1., sc, .5);
        code = ring > sc * .8 ? 8. : 7.;
        if (length(pq) < pr) code = 6.;
        if (length(e - vec2(-.3, .4) * sc) < .27 * sc) code = 9.;
        else if (length(e - vec2(.34, -.38) * sc) < .16 * sc) code = 9.;
      }
    }
  } else if (zone > 1.5 && zone < 3.5 || zone > 5.5) {
    if (uMouth > .12) code = (zone > 2.5 && zone < 3.5) ? 13. : 14.;
  }
  float lam = dot(nrm, uL) + (aTone.w - .5) * .26;
  float lvl = lam > .4 ? 2. : lam > -.1 ? 1. : 0.;
  float tix = code;
  if (code > 19.5) { tix = (code > 20.5 ? 3. : 0.) + lvl; if (aNrm.w > .5 && code < 20.5) tix = max(0., tix - 1.); }
  vec3 catCol = uPal[int(tix + .5)];
  float cs = fract(aSeed.x * 37.7 + aSeed.y * 91.3); vec3 ambCol = cs < .38 ? uAmb[0] : cs < .7 ? uAmb[3] : cs < .87 ? uAmb[1] : uAmb[2];
  vCol = isCat ? catCol : ambCol;
  vA = isCat ? 1. : .55;

  // the comet's own particle: it brightens and swells before it falls, is gone while the comet flies, and returns by fading in
  if (aMisc.w > .5) {
    int slot = int(aMisc.w + .5) - 1; float ck = uCometK[slot]; float cv = uCometVis[slot];
    size *= 1. + ck * 3.2; vCol = mix(vCol, vec3(.95, .93, .88), ck * .85); vA = mix(vA, 1., ck) * cv;
    if (cv < .01) size = 0.;
  }

  float zc = isCat ? clamp(-r.z * .01, -.5, .5) : .6;
  if (size < .6) zc = 2.;
  gl_Position = vec4(pos.x / uCss.x * 2. - 1., 1. - pos.y / uCss.y * 2., zc, 1.);
  gl_PointSize = size * uDpr;
}`,DC=`precision highp float; varying vec3 vCol; varying float vA;
void main(){ gl_FragColor = vec4(vCol * vA, vA); }`;function NC(){let e=document.createElement("canvas");e.width=20*ky.length,e.height=36;let n=e.getContext("2d");n.clearRect(0,0,e.width,e.height),n.fillStyle="rgb(255 255 255)",n.font='500 30px "JetBrains Mono", ui-monospace, monospace',n.textAlign="center",n.textBaseline="alphabetic",[...ky].forEach((s,o)=>{s!==" "&&n.fillText(s,o*20+20/2,28)});let r=new Na(e);return r.minFilter=Cn,r.magFilter=Cn,r.generateMipmaps=!1,r}var FC=["oklch(0.47 0.008 70)","oklch(0.62 0.008 70)","oklch(0.76 0.008 75)","oklch(0.66 0.008 80)","oklch(0.8 0.008 82)","oklch(0.91 0.01 85)","#120E0C","oklch(0.82 0.16 72)","oklch(0.7 0.16 58)","#EBE7DF","oklch(0.72 0.09 20)","oklch(0.66 0.2 27)","oklch(0.5 0.025 25)","oklch(0.74 0.12 10)","oklch(0.34 0.075 22)"];function Hy(i,t,e){let n=new zf({canvas:i,alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance"});n.setClearColor(0,0);let r=new ec,s=new Oa(-1,1,1,-1,0,1),o={blending:Jh,blendEquation:ds,blendSrc:fc,blendDst:za,blendSrcAlpha:fc,blendDstAlpha:za,transparent:!0},a=document.createElement("canvas"),l=a.getContext("2d"),c=new Na(a);c.minFilter=Cn,c.generateMipmaps=!1;let u=4,d=0,h=null,f=NC(),p={uRes:{value:new Se(1,1)},uCss:{value:new Se(1,1)},uDpr:{value:1},uTime:{value:0},uScroll:{value:0},uPar:{value:new Se},uTrail:{value:c},uAtlas:{value:f},uInk:{value:new At},uAccent:{value:new At},uFarA:{value:.14},uMidA:{value:.1},uTrA:{value:.3},uStar:{value:[new Be,new Be,new Be]},uStarP:{value:[new Be(0,100,1,0),new Be(0,100,1,0),new Be(0,100,1,0)]},uStarCol:{value:new At},uStarCol2:{value:new At}},x=new lr(new Fo(2,2),new Xi({vertexShader:PC,fragmentShader:IC,uniforms:p,depthTest:!1,depthWrite:!1,...o}));x.frustumCulled=!1,x.renderOrder=0,r.add(x);let g=e.n0,_=g+C0,S=bs(41),w=A0(),v=Uy(Pc),y=A0(),b=null,m=0,M=!1,A=0,T=[],L=[0,0,0],O=[0,0,0],Y={x:0,y:0},F=new vr,H=new Float32Array(_*4),W=new Float32Array(_*4),z=new Float32Array(_*4),et=new Float32Array(_*4),J=new Float32Array(_*4),D=new Float32Array(_*4),rt=new Float32Array(_*4);for(let I=0;I<_;I++)et[I*4]=S(),et[I*4+1]=S(),et[I*4+2]=S(),et[I*4+3]=S(),I<g?(H.set([e.pos[I*3],e.pos[I*3+1],e.pos[I*3+2],e.bone[I]],I*4),W.set([e.nrm[I*4],e.nrm[I*4+1],e.nrm[I*4+2],e.nrm[I*4+3]],I*4),z.set([e.code[I],e.zone[I],e.puff[I],e.rnd[I]],I*4),rt.set([e.face[I*4],e.face[I*4+1],e.face[I*4+2],0],I*4),S()):H[I*4+3]=-1;let it=new An(D,4);it.setUsage(Ym),F.setAttribute("position",new An(new Float32Array(_*3),3)),F.setAttribute("aPos",new An(H,4)),F.setAttribute("aNrm",new An(W,4)),F.setAttribute("aTone",new An(z,4)),F.setAttribute("aSeed",new An(et,4));let ft=new An(J,4);F.setAttribute("aMisc",ft),F.setAttribute("aFace",new An(rt,4)),F.setAttribute("aDyn",it);let G={uCss:p.uCss,uDpr:p.uDpr,uTime:p.uTime,uScroll:p.uScroll,uPar:p.uPar,uShow:{value:0},uSq:{value:new Se(1,1)},uVox:{value:8},uOrigin:{value:new Se},uYaw0:{value:Gr},uPitch0:{value:Ya},uL:{value:new At(...vy)},uEye:{value:new Be(1,1,0,0)},uPup:{value:new Se},uDil:{value:0},uMouth:{value:0},uTongue:{value:0},uTongueX:{value:xy},uPuff:{value:0},uCometK:{value:new Array(sd).fill(0)},uCometVis:{value:new Array(sd).fill(1)},uBones:{value:w.W},uPal:{value:Array.from({length:15},()=>new At)},uAmb:{value:Array.from({length:4},()=>new At)}},xt=new sc(F,new Xi({vertexShader:LC,fragmentShader:DC,uniforms:G,depthTest:!0,depthWrite:!0,...o}));xt.frustumCulled=!1,xt.renderOrder=1,r.add(xt),w.solve({t:0,motion:!1,yaw:xs,pitch:0,yaw0:xs});let dt=new Float32Array(_),Nt=new Float32Array(_),Rt=new Float32Array(_),Gt=new Float32Array(_),$t=new Float32Array(_),zt=new Float32Array(_),E=new Float32Array(_),R=new Float32Array(_);for(let I=0;I<_;I++)E[I]=S()*2-1,R[I]=.4+S();let $=!1;function lt(){for(let I=g;I<_;I++)dt[I]=et[I*4]*at,Nt[I]=et[I*4+1]*wt;$=!0,vt()}function vt(){for(let I=g;I<_;I++)D[I*4]=dt[I],D[I*4+1]=Nt[I],D[I*4+2]=Rt[I],D[I*4+3]=Gt[I];it.needsUpdate=!0}function B(I,Z,yt){let Ut=at,Lt=wt,qt=Ut+60,Wt=Lt+60,Qt=yt?te.x:0,se=yt?te.y:0,Jt=-34*p.uPar.value.x,he=p.uScroll.value*.3,Ve=R0*R0;for(let ie=g;ie<_;ie++){let me=dt[ie],Xe=Nt[ie],Kt=Math.sin(me*.0045+Z*.11)*2.2+Math.cos(Xe*.0052-Z*.09)*2.2+Math.sin((me+Xe)*.0025+Z*.05)*1.4+E[ie]*.6,vn=(7+R[ie]*16)*I*.62;me+=Math.cos(Kt)*vn,Xe+=Math.sin(Kt)*vn,me>Ut+30?me-=qt:me<-30&&(me+=qt),Xe>Lt+30?Xe-=Wt:Xe<-30&&(Xe+=Wt),dt[ie]=me,Nt[ie]=Xe;let be=Rt[ie],vi=Gt[ie],un=$t[ie],wr=zt[ie];if(yt){let ji=Xe-he;ji=((ji+30)%Wt+Wt)%Wt-30;let hr=me+Jt+be-Qt,Ee=ji+vi-se,yn=hr*hr+Ee*Ee;if(yn<Ve){let ei=Math.sqrt(yn)+.001,je=1-ei/R0,gn=je*je*AC*I;un+=hr/ei*gn,wr+=Ee/ei*gn}}un+=(-be*zy-un*Gy)*I,wr+=(-vi*zy-wr*Gy)*I,be+=un*I,vi+=wr*I,Rt[ie]=be,Gt[ie]=vi,$t[ie]=un,zt[ie]=wr}vt()}function ht(){Rt.fill(0),Gt.fill(0),$t.fill(0),zt.fill(0),vt()}let at=1,wt=1,gt=1,X=0,nt=0,U=null,Ot=2.4,tt={show:0,dy:0,sx:1,sy:1,landed:!1},Mt={nx:0,ny:0},ct=0,Yt=0,Vt=3.5,Ht=0,N=!0,C=!1,ot=-1,K=matchMedia("(min-width: 1024px)"),pt=K.matches?1:0,Pt=0,Dt=0,j=8,St=0,Bt=0,V={head:{x:0,y:0},bubble:{x:0,y:0},ball:{x:0,y:0},rect:{l:0,t:0,w:0,h:0},formed:0,on:!1,landed:!1,vox:8},k={x:0,v:0,tx:0,vmax:110,free:!1,stride:1},q={l:0,r:0},st=1+Math.random()*2,ut=Array.from({length:sd},()=>({c:null,i:-1,back:0})),Tt=[],mt={x:0,y:0};function It(I,Z){let yt=p.uPar.value,Ut=wt+60,Lt=Nt[I]-34*yt.y-p.uScroll.value*.3;return Lt=((Lt+30)%Ut+Ut)%Ut-30,Z.x=dt[I]-34*yt.x+Rt[I],Z.y=Lt+Gt[I],Z}let Ct=()=>we(at*.14,100,210);function bt(I,Z){let yt=Ct();for(let Ut of Tt)if(Math.hypot(I-Ut.x,Z-Ut.y)<yt)return!1;for(let Ut of ut){if(!Ut.c)continue;let Lt=Ut.c;if(Math.hypot(I-Lt.sx,Z-Lt.sy)<yt||Math.hypot(I-Lt.hx,Z-Lt.hy)<yt)return!1}return!0}function Ft(){for(let I=0;I<160;I++){let Z=g+(Math.random()*C0|0);if(ut.some(Ut=>Ut.i===Z)||(It(Z,mt),!(mt.x>at*.5&&mt.x<at-50&&mt.y>90&&mt.y<wt*.72)))continue;let yt=V.rect;if(!(V.formed>.5&&mt.x>yt.l-14&&mt.x<yt.l+yt.w+14&&mt.y>yt.t-14&&mt.y<yt.t+yt.h+14)&&bt(mt.x,mt.y))return Z}return-1}function _t(I,Z){J[I*4+3]=Z+1,ft.needsUpdate=!0}function Xt(I){I>=0&&(J[I*4+3]=0,ft.needsUpdate=!0)}let ae=()=>ut.reduce((I,Z)=>I+(Z.c?1:0),0);function ne(I){if(I!=null&&ut.forEach((Qt,se)=>{Qt.c&&Qt.c.hold&&ge(se)}),ae()>=TC&&I==null)return!1;let Z=ut.findIndex(Qt=>!Qt.c&&Qt.back<=0&&Qt.i<0);if(Z<0)return!1;let yt=Ft();if(yt<0)return!1;let Ut=(11+Math.random()*10)*Math.PI/180;_t(yt,Z),G.uCometVis.value[Z]=1,It(yt,mt);let Lt=-Math.cos(Ut),qt=Math.sin(Ut),Wt=Math.min((mt.x+40)/-Lt,(wt+40-mt.y)/qt);return ut[Z].i=yt,ut[Z].c={i:yt,t:I??0,hold:I!=null,glow:.75,dur:3.7+Math.random()*.9,dx:Lt,dy:qt,dist:Math.min(1250+Math.random()*600,Wt),L:170+Math.random()*90,sx:mt.x,sy:mt.y,hx:mt.x,hy:mt.y},Tt.push({x:mt.x,y:mt.y,t:X}),!0}function ge(I){let Z=ut[I];Z.c=null,G.uCometK.value[I]=0,G.uCometVis.value[I]=0,Z.back=1.6}function ke(){ut.forEach((I,Z)=>{I.c=null,I.back=0,Xt(I.i),I.i=-1,G.uCometK.value[Z]=0,G.uCometVis.value[Z]=1}),p.uStarP.value.forEach(I=>{I.x=0}),Tt.length=0}function Ce(I,Z){let yt=ut.some(Lt=>Lt.c||Lt.i>=0);if(!Z){yt&&ke();return}let Ut=0;for(let Lt=0;Lt<sd;Lt++){let qt=ut[Lt],Wt=qt.c;if(Wt)if(Wt.hold||(Wt.t+=I),Wt.t<Wt.glow)It(Wt.i,mt),Wt.sx=Wt.hx=mt.x,Wt.sy=Wt.hy=mt.y,G.uCometK.value[Lt]=$c(0,.45,Wt.t)*(.8+.2*Math.sin(Wt.t*22));else{let Qt=we((Wt.t-Wt.glow)/Wt.dur,0,1),se=Wt.dist*(.22*Qt+.78*Qt*Qt);Wt.hx=Wt.sx+Wt.dx*se,Wt.hy=Wt.sy+Wt.dy*se,Ut<3&&(p.uStar.value[Ut].set(Wt.hx,Wt.hy,Wt.dx,Wt.dy),p.uStarP.value[Ut].set(1,Math.min(Wt.L,5+se*.5),1-$c(.84,1,Qt),0),Ut++),G.uCometK.value[Lt]=0,G.uCometVis.value[Lt]=0,Qt>=1&&!Wt.hold&&ge(Lt)}else qt.back>0&&(qt.back-=I,G.uCometVis.value[Lt]=$c(0,1.6,1.6-qt.back),qt.back<=0&&(G.uCometVis.value[Lt]=1,Xt(qt.i),qt.i=-1))}for(let Lt=Ut;Lt<3;Lt++)p.uStarP.value[Lt].x=0;for(;Tt.length&&X-Tt[0].t>6;)Tt.shift();!document.hidden&&nt>.2&&$&&(st-=I,st<=0&&(ne()?st=1+Math.random()*2:st=.15))}function Re(){FC.forEach((Z,yt)=>G.uPal.value[yt].set(...ve(Z))),[Oe("--ink-dim"),Oe("--red"),Oe("--orange"),Oe("--ink-mute")].forEach((Z,yt)=>G.uAmb.value[yt].set(...ve(Z))),p.uInk.value.set(...ve(Oe("--ink"))),p.uAccent.value.set(...ve(Oe("--red"))),p.uStarCol.value.set(...ve(Oe("--ink"))),p.uStarCol2.value.set(...ve(Oe("--orange"))),p.uFarA.value=.15,p.uMidA.value=.11,p.uTrA.value=.3}function pe(){let I=at,Z=wt;if(at=i.clientWidth||innerWidth,wt=innerHeight,gt=Math.min(window.devicePixelRatio||1,2),n.setPixelRatio(gt),n.setSize(at,wt,!1),p.uRes.value.set(at*gt,wt*gt),p.uCss.value.set(at,wt),p.uDpr.value=gt,a.width=Math.ceil(at/u),a.height=Math.ceil(wt/u),c.needsUpdate=!0,!$)lt();else if(I>1){for(let yt=g;yt<_;yt++)dt[yt]*=at/I,Nt[yt]*=wt/Z;vt()}N=!0}function nn(I,Z){let yt=EC/u,Ut=I/u,Lt=Z/u,qt=l.createRadialGradient(Ut,Lt,0,Ut,Lt,yt);qt.addColorStop(0,"rgb(255 255 255 / 0.5)"),qt.addColorStop(.55,"rgb(255 255 255 / 0.26)"),qt.addColorStop(1,"rgb(255 255 255 / 0)"),l.globalCompositeOperation="lighter",l.fillStyle=qt,l.fillRect(Ut-yt,Lt-yt,yt*2,yt*2)}function De(I){if(re()&&ni.matches&&te.inside&&te.type==="mouse"){if(!h||Math.hypot(te.x-h.x,te.y-h.y)>7){if(h){let yt=Math.hypot(te.x-h.x,te.y-h.y),Ut=Math.min(12,Math.ceil(yt/12));for(let Lt=1;Lt<=Ut;Lt++)nn(h.x+(te.x-h.x)*(Lt/Ut),h.y+(te.y-h.y)*(Lt/Ut))}else nn(te.x,te.y);h={x:te.x,y:te.y},d=140}}else h=null;d>0&&(d--,l.globalCompositeOperation="destination-out",l.fillStyle=`rgb(0 0 0 / ${we(I*2.2,.01,.12)})`,l.fillRect(0,0,a.width,a.height),c.needsUpdate=!0)}let mn=()=>Math.cos(Gr),On=()=>Math.sin(Gr),Je=Math.cos(Ya),Ye=Math.sin(Ya);function Ke(I,Z){let yt=mn(),Ut=On(),Lt=I[0]*yt+I[2]*Ut,qt=-I[0]*Ut+I[2]*yt,Wt=I[1]*Je-qt*Ye;return Z.x=St+Lt*j*tt.sx,Z.y=Bt-Wt*j*tt.sy,Z}let wn={x:0,y:0},qr=[0,0,0],rn=[0,0,0];function $e(){let I=qt=>(y.snap(qt),y.solve({t:0,motion:!1,yaw:xs,pitch:0,yaw0:xs}),y.carry(Le.lowerP,P0,[0,0,0]));m=I("playA")[1]-1.8/Te;let Z=I("swatHit"),yt=.93*(_s+I0),Ut=Z[1]-(m+_s),Lt=Math.sqrt(Math.max(.2,yt*yt-Ut*Ut));return b=[Z[0]+Pc[0]*Lt,m+_s,Z[2]+Pc[2]*Lt],{paw:Z,S0:b,floorY:m}}function xi(I){let Z=v.s+(k.x-v.walk0)/j;return I[0]=b[0]+Pc[0]*Z,I[1]=m+_s+v.y,I[2]=b[2]+Pc[2]*Z,I}function ao(I){if(!v.on)return;b||$e(),Pi(),Ke(b,Y);let Z=Y.x-(k.x-v.walk0);v.step(I,(Z-(q.r-14))/j,(Z-(q.l+14))/j),xi(O),w.placeBall(v.R,O),Ke(O,V.ball),w.carry(Le.lowerP,P0,L),A=Math.hypot(L[0]-O[0],L[1]-O[1],L[2]-O[2])-_s-I0,v.armed&&A<=.3&&(T.push({t:X,gap:+A.toFixed(3),dist:+(A+_s+I0).toFixed(3),v:+v.v0.toFixed(2)}),v.hit()),w.ballScale>.02?v.shown=!0:v.shown&&(v.on=!1)}function Xo(){let I=t.closest(".hero-grid")&&t.closest(".hero-grid").querySelector(".hero-copy");if(!I)return 0;let Z=document.createRange(),yt=0;for(let Ut of I.children){Z.selectNodeContents(Ut);let Lt=Z.getBoundingClientRect();Lt.width>0&&(yt=Math.max(yt,Lt.right))}return yt}function Pi(){q.l=Xo()+36,q.r=at-28}function P(I){let Z=k.tx-k.x,Ut=Math.sign(Z)*Math.min(k.vmax,Math.sqrt(2*od*Math.abs(Z)));k.v+=we(Ut-k.v,-od*I,od*I),!k.free&&(k.v<0&&V.rect.l<=q.l||k.v>0&&V.rect.l+V.rect.w>=q.r)&&(k.tx=k.x,k.v*=Math.exp(-I*30)),k.x+=k.v*I,Math.abs(k.tx-k.x)<.6&&Math.abs(k.v)<10&&(k.x=k.tx,k.v=0);let Lt=Math.abs(k.v);w.gait.amp=we(Lt/(k.vmax*.6),0,1)*Math.pow(k.stride,.75),w.gait.phase=(w.gait.phase+Lt*I/(Vy*j*k.stride))%1,Gn.gait&&(w.gait.amp=Gn.gait.amp,w.gait.phase=Gn.gait.phase)}function Q(I,Z){let yt=re(),Ut=t.getBoundingClientRect();j=we(Ut.height/(fy+4),3,12),yt&&(X+=I),U!==null&&(nt=we((Z-U)/Ot,0,1));let Lt=window.scrollY;pt=yt?Tr(pt,K.matches?1:0,3.5,I):K.matches?1:0;let Wt=Ut.bottom+4*j>0&&Ut.top-4*j<wt&&tt.show>0&&pt>.01;!yt||pt<=.9?(k.x=k.tx=k.v=0,w.gait.amp=Gn.gait?Gn.gait.amp:0,Gn.gait&&(w.gait.phase=Gn.gait.phase)):Wt&&P(I),St=Ut.left+Ut.width*.5+1.5*j+k.x,Bt=Ut.bottom-2.2*j+tt.dy,G.uShow.value=tt.show*pt,G.uSq.value.set(tt.sx,tt.sy),F.setDrawRange(Wt?0:g,Wt?_:C0),p.uTime.value=X,p.uScroll.value=yt?Lt:0,G.uVox.value=j,G.uOrigin.value.set(St,Bt);let Qt=yt&&ni.matches&&te.inside&&te.type==="mouse";if(Mt.nx=Tr(Mt.nx,Qt?te.nx:0,3,I),Mt.ny=Tr(Mt.ny,Qt?te.ny:0,3,I),p.uPar.value.set(yt?Mt.nx:0,yt?Mt.ny:0),yt&&$?B(I,X,Qt):!yt&&(Rt[g]!==0||Gt[g]!==0)&&ht(),Wt){w.carry(Le.head,gy,qr),Ke(qr,V.head);let se=xs,Jt=0,he=yt&&M&&v.on,Ve=yt&&(he||(te.type==="mouse"?te.inside:te.x>-1e3))&&Number.isFinite(V.head.x+V.head.y);if(Ve){let vn=(he?V.ball.x:te.x)-V.head.x,be=(he?V.ball.y:te.y)-V.head.y,vi=-Math.PI/2+we(Math.atan2(vn,430),-1.2,1.2);se=we(vi-Gr,-.95,1.7),Jt=we(-be/650,-.3,.42)}let ie=w.glob;ct=Tr(ct,se,yt?5:60,I),Yt=Tr(Yt,Jt,yt?5:60,I),Number.isFinite(ct)||(ct=xs),Number.isFinite(Yt)||(Yt=0),yt?w.step(I):w.moving&&w.snap(w.name),w.solve({t:X,motion:yt,yaw:ct,pitch:Yt,yaw0:xs}),ao(yt?I:0),w.carry(Le.head,_y,rn),Ke(rn,V.bubble);let me=yt&&Ve?we(ie.look+ie.dil*.4,0,1.3):0;Pt=Tr(Pt,we(-(se-ct)*.5,-.3,.3)*me,10,I),Dt=Tr(Dt,we((Jt-Yt)*1.5,-.28,.28)*me,10,I),yt&&ie.blink>.5&&ie.open>.6&&!Gn.noBlink&&(Vt-=I,Vt<=0&&(Ht=.17,Vt=3+Math.random()*3)),Ht>0&&(Ht-=I);let Xe=Ht>0?Math.sin(Math.PI*(1-Ht/.17)):0,Kt=ie.open*(1-Xe);G.uEye.value.set(Kt,Kt,ie.happy,ie.wide),G.uPup.value.set(Pt,Dt),G.uDil.value=ie.dil,G.uMouth.value=ie.mouth,G.uTongue.value=ie.tongue,G.uPuff.value=ie.puff}if(De(I),Ce(I,yt),Wt){let se=1e9,Jt=1e9,he=-1e9,Ve=-1e9;for(let[ie,me]of CC)w.carry(ie,me,rn),Ke(rn,wn),se=Math.min(se,wn.x),he=Math.max(he,wn.x),Jt=Math.min(Jt,wn.y),Ve=Math.max(Ve,wn.y);V.rect.l=se-2*j,V.rect.t=Jt-2*j,V.rect.w=he-se+4*j,V.rect.h=Ve-Jt+4*j}V.on=Wt,V.landed=tt.landed,V.vox=j,V.formed=Wt?tt.show*pt:0,(yt||N)&&(Gn.skip||n.render(r,s),N=!1)}function Et(I,Z){if(C){if(re()){Q(I,Z);return}(N||window.scrollY!==ot)&&(ot=window.scrollY,Q(I,Z))}}return{start(){Re(),pe(),C=!0,hn.add(Et),addEventListener("resize",pe)},live(){U=$r(),re()||(nt=1,N=!0)},cat:{fx:tt,now(){tt.show=1,tt.dy=0,tt.sx=tt.sy=1,tt.landed=!0,w.snap("sit"),N=!0},get vox(){return j}},refresh(){Re(),N=!0,Q(.016,$r())},touch(){N=!0},setPose(I,Z){return w.target(I,Z)?w.dur:0},snapPose(I){w.snap(I),N=!0},get pose(){return w.name},get moving(){return w.moving},get morphing(){return w.moving},debugView(I,Z){return G.uYaw0.value=I,G.uPitch0.value=Z,N=!0,{ox:St,oy:Bt,vox:j}},shootingStar(I){return ne(I)},get cometInfo(){return{flying:ut.filter(I=>I.c&&I.c.t>=I.c.glow).length,all:ut.map(I=>I.c?{i:I.c.i,t:+I.c.t.toFixed(2),sx:Math.round(I.c.sx),sy:Math.round(I.c.sy),hx:Math.round(I.c.hx),hy:Math.round(I.c.hy)}:null),recent:Tt.map(I=>({x:Math.round(I.x),y:Math.round(I.y),t:+I.t.toFixed(2)})),starP:p.uStarP.value.map(I=>I.toArray())}},walkRoom(){return Pi(),{left:Math.max(0,V.rect.l-q.l-40),right:Math.max(0,q.r-(V.rect.l+V.rect.w)-40)}},walkBy(I,Z=110,yt=!1,Ut=!1){Pi(),k.free=yt,k.stride=Ut?we(Math.abs(I)/(1.15*Vy*j),.3,1):1,k.vmax=Z*(Ut?Math.pow(k.stride,.75):1),k.tx=k.x+I,Ut&&Math.abs(k.v)<5&&(w.gait.phase=0)},stopWalk(){let I=k.v*Math.abs(k.v)/(2*od);k.tx=k.x+I},get walking(){return Math.abs(k.tx-k.x)>.6||Math.abs(k.v)>10},get walkX(){return k.x},get walkState(){return{x:k.x,tx:k.tx,v:k.v,vmax:k.vmax,l:V.rect.l,r:V.rect.l+V.rect.w,limL:q.l,limR:q.r}},ball:{start(){b||$e(),v.start(k.x),M=!0},arm(I){v.arm(By(Math.max(1,I)/j))},get room(){return b||$e(),Pi(),Ke(b,Y),Math.max(0,(v.on?V.ball.x:Y.x)-(q.l+14))},release(){M=!1},disarm(){v.armed=!1},followDx(){return v.walk0-v.s*j-k.x},get on(){return v.on},get armed(){return v.armed},get hits(){return v.hits},get speed(){return Math.abs(v.v)*j},get settled(){return v.v===0&&v.onFloor},get contacts(){return T},get gap(){return A},get state(){return{s:v.s,v:v.v,y:v.y,om:v.om.slice(),x:V.ball.x,yy:V.ball.y}},get strike(){return $e()},pawAt(I){let Z=I;return typeof I=="object"&&(Z="__try",rd(Z,I)),y.snap(Z),y.solve({t:0,motion:!1,yaw:xs,pitch:0,yaw0:xs}),y.carry(Le.lowerP,P0,[0,0,0])}},simAt(I){return{x:dt[I],y:Nt[I],ox:Rt[I],oy:Gt[I]}},placeOf(I){return It(I,{x:0,y:0})},bench(I=20){let Z=n.getContext(),yt=new Uint8Array(4),Ut=performance.now();for(let Lt=0;Lt<I;Lt++)n.render(r,s);return Z.readPixels(0,0,1,1,Z.RGBA,Z.UNSIGNED_BYTE,yt),(performance.now()-Ut)/I},get canvas(){return i},get rig(){return w},get out(){return V},get ready(){return C},get poseNames(){return Iy}}}var We={cat:{aria:"Piloo's cat, a voxel Scottish Fold munchkin. Press it and it does something different each time.",sleep:"Piloo's cat, a voxel Scottish Fold munchkin, asleep. Press it to wake it.",play:"Piloo's cat, a voxel Scottish Fold munchkin, playing with a ball."},bub:{meow:"Meow",play:"Mrrp!",look:"Mrrp?",startle:"!",sleep:"Zzz\u2026",purr:"Prrr"},heart:"{heart}",says:{sit:["\u2026","*stares*"],slow:["{heart}","*blink*"],groom:["Mlem","*lick lick*"],yawn:["Hwaaa\u2026","*yawn*"],stretch:["Nnngh~","*streeetch*"],loaf:["Comfy.","*loafing*"],walk:["*trot trot*","Patrol."],wake:["Hm\u2026?","*rubs eyes*"]},car:{slide:"of",slot:"Slot",empty:"empty"}};var OC=5,Hr=(i,t)=>i+Math.random()*(t-i),ad={stare:{pri:1,say:[We.says.sit,.15],steps:[["sit",null,2.4]]},slow:{pri:1,say:[We.says.slow,.15],steps:[["slow",null,.35],["sit",null,0]]},slowH:{pri:1,say:[We.says.slow,.15,1.1],steps:[["slow",null,.15],["sit",null,0]]},look:{pri:1,say:[We.bub.look,.4],steps:[["lookA",null,1],["lookB",null,1],["lookA",null,.7],["sit",null,0]]},groom:{pri:1,say:[We.says.groom,1.5],steps:[["groomA",null,1.8],["groomB",null,.3],["groomC",null,.3],["groomB",null,.3],["groomC",null,.3],["sit",null,0]]},yawn:{pri:1,say:[We.says.yawn,.45],steps:[["yawnA",null,1.5],["yawnB",null,1],["sit",null,0]]},stretch:{pri:1,say:[We.says.stretch,.45],steps:[["leanF",null,0],["stretchA",null,1.8],["sit",null,0]]},loaf:{pri:1,say:[We.says.loaf,.9,2.2],steps:[["loafDown",null,.1],["loaf",null,()=>Hr(5,8)],["loafDown",null,.05],["sit",null,0]]},play:{pri:3,say:[We.bub.play,.4],steps:[]},meow:{pri:3,say:[We.bub.meow,.1],steps:[["meowA",.3,.45],["meowB",.2,.3],["meowA",.2,.35],["sit",null,0]]},startled:{pri:5,say:[We.bub.startle,0],steps:[["startA",.16,.28],["startB",.22,1.1],["sit",null,0]]},sleepIn:{pri:4,say:[We.says.yawn,.45],steps:[["yawnA",null,1.4],["down",null,.15],["sleep",null,0]]},wake:{pri:3,say:[We.says.wake,.3],steps:[["down",null,.1],["stretchA",null,1.5],["sit",null,0]]}},UC=[["stare",2],["slow",3],["look",3],["groom",2.5],["walk",3],["yawn",1.2],["stretch",1.5],["loaf",3.5],["play",1.5],["meow",.8]],BC=["slow","look","groom","stretch","loaf","play","meow","startled","purr","walk"],kC=2.6;function Wy(i){let t=kt("#cat-hit"),e=kt("#bubble"),n=kt("#bubble-t"),r=new URLSearchParams(location.search),s=r.has("idle")?Math.max(1,+r.get("idle")):OC,o=r.get("cat"),a="sit",l=null,c=0,u=o?1e9:Hr(3,6),d="",h=!1,f=0,p=0,x=!1,g={text:"",until:0,sticky:!1},_=0,S=0,w=0,v=!1,y=-9,b=0,m=te.x,M=te.y,A=0,T=0,L=!1,O=[],Y=[],F='<svg class="bh" viewBox="0 0 7 6" aria-hidden="true"><use href="#i-heart"/></svg>';function H(X,nt=1.8,U=!1){g={text:X,until:nt?$r()+nt:0,sticky:U},X===We.heart?n.innerHTML=F:n.textContent=X,e.classList.add("show")}let W=new Map;function z(X){if(!Array.isArray(X))return X;let nt=W.get(X),U=X.length>1?X.filter(tt=>tt!==nt):X,Ot=U[Math.floor(Math.random()*U.length)];return W.set(X,Ot),Ot}function et(X){X&&g.text!==X||(g={text:"",until:0,sticky:!1},e.classList.remove("show"))}let J=()=>re(),D=()=>t.setAttribute("aria-label",a==="sleep"?We.cat.sleep:l&&l.name==="play"?We.cat.play:We.cat.aria),rt=(X,nt)=>J()?i.setPose(X,nt):(i.snapPose("sit"),0);function it(X,nt={}){let U=i.walkRoom(),Ot=nt;if(nt=[],U.left>80&&(!X||X==="L")&&nt.push(["L",U.left]),U.right>80&&(!X||X==="R")&&nt.push(["R",U.right]),!nt.length)return null;let tt=Math.random()*nt.reduce((ct,Yt)=>ct+Yt[1],0),Mt=nt[0];for(let ct of nt)if(tt-=ct[1],tt<=0){Mt=ct;break}return{dir:Mt[0],dist:Ot.dist?Math.min(Mt[1],Ot.dist):Math.min(Mt[1],Hr(110,240)),speed:Hr(95,125)}}let ft=()=>{let X=i.walkRoom();return Math.max(X.left,X.right)>80};function G(X={}){let nt=i.walkRoom();if(!X.nochain&&i.ball.room<150&&nt.right>70&&dt("walk",{dir:"R",dist:Math.min(nt.right,170-i.ball.room),then:"play"}))return!0;let U=Math.max(0,Math.min(nt.left-10,i.ball.room-6)),Ot=U>=150?3:2,tt=we(U/Ot,48,92);return et(),l={name:"play",i:0,t:0,el:0,dur:1e9,said:!1,pri:3,hold:!1,b:ad.play,until:!1,plan:null,play:{n:Ot,d:tt,k:0,phase:"pre",pt:0,aim:.95,miss:0,h0:0,pre:0}},a==="purr"&&(a="sit"),i.ball.start(),l.play.pre=rt("crouchPre")+.1,D(),!0}function xt(X){let nt=l.play;nt.pt+=X;let U=Ot=>{nt.phase=Ot,nt.pt=0};if(nt.phase==="pre")nt.pt>=nt.pre&&(rt("playA"),U("aim"));else if(nt.phase==="aim")nt.pt>=nt.aim&&(rt("swatWind",.24),U("wind"));else if(nt.phase==="wind")nt.pt>=.34&&(i.ball.arm(nt.d*Hr(.92,1.08)),nt.h0=i.ball.hits,rt("swatHit",.14),U("strike"));else if(nt.phase==="strike")nt.pt>=.34&&(i.ball.hits===nt.h0&&(nt.miss++,i.ball.disarm()),rt("playA"),U("back"));else if(nt.phase==="back"){if(i.ball.settled&&nt.pt>.5||nt.pt>2.2)if(nt.k++,nt.k>=nt.n||nt.miss)U("done");else{let Ot=i.ball.followDx();Math.abs(Ot)<6?(nt.aim=.35,U("aim")):(nt.dir=Ot<0?"L":"R",nt.up=rt(nt.dir==="L"?"chaseUpL":"chaseUpR"),U("rise"))}}else nt.phase==="rise"?nt.pt>=nt.up&&(i.walkBy(i.ball.followDx(),Hr(100,118),!1,!0),rt(nt.dir==="L"?"chaseL":"chaseR"),U("follow")):nt.phase==="follow"?nt.pt>.3&&!i.walking&&(Math.abs(i.ball.followDx())>14&&nt.miss++,nt.miss?U("done"):(nt.crouch=rt("playA"),U("down"))):nt.phase==="down"?nt.pt>=nt.crouch&&(nt.aim=.35,U("aim")):nt.phase==="done"&&(nt.pt===X&&(i.ball.release(),rt("sit")),nt.pt>=.7&&Rt())}function dt(X,nt={}){if(X==="play")return G(nt);let U=ad[X],Ot=null;if(X==="walk"){if(Ot=it(nt.dir,nt),!Ot)return!1;let tt=Ot.dir==="L";U={pri:1,steps:[[tt?"riseL":"riseR",null,0],[tt?"walkL":"walkR",null,"walk"],[tt?"standL":"standR",null,.2],[tt?"sitL":"sitR",null,.5]]},nt.then||(U.say=[We.says.walk,.35,1.6]),nt.then&&U.steps.push(["sit",null,0])}if(X==="home"){let tt=i.walkX;if(Math.abs(tt)<2)return!1;let Mt=tt>0;Ot={dir:Mt?"L":"R",dist:Math.abs(tt),speed:Hr(95,125),home:!0},U={pri:1,steps:[[["standL","standR","walkL","walkR","chaseL","chaseR"].includes(i.pose)?Mt?"standL":"standR":Mt?"riseL":"riseR",null,0],[Mt?"walkL":"walkR",null,"walk"],[Mt?"standL":"standR",null,.2],[Mt?"sitL":"sitR",null,.35],["sit",null,0]]}}return U?(X!=="home"&&et(),l={name:X,i:-1,t:0,el:0,dur:0,said:!U.say,pri:U.pri,hold:!!nt.hold,b:U,until:!1,plan:Ot,then:nt.then||null},(a==="purr"||a==="sleep"&&X==="wake")&&(a="sit"),Nt(),D(),!0):!1}function Nt(){let X=l.b;if(l.i++,l.i>=X.steps.length){Rt();return}let[nt,U,Ot]=X.steps[l.i],tt=typeof Ot=="function"?Ot():Ot;l.t=0,l.until=Ot==="walk";let Mt=rt(nt,U);l.dur=l.until?12:(U??Mt)+tt,l.plan&&l.i===1&&(l.plan.home?i.walkBy(-i.walkX,l.plan.speed,!0,!0):i.walkBy((l.plan.dir==="L"?-1:1)*l.plan.dist,l.plan.speed)),l.hold&&l.i===X.steps.length-1&&(l.dur=1e9)}function Rt(){let X=l;if(l=null,X.name==="sleepIn"){a="sleep",_=1,D();return}a="sit",u=Hr(5,12),c=X.name==="wake"?0:c,D(),b=X.name==="home"?Math.abs(i.walkX)>2?4:0:X.name==="walk"?0:.5,X.then&&dt(X.then,{nochain:!0})}let Gt=X=>l?l.pri<X:a!=="sleep";function $t(X,nt){let U=ad[X];return!J()||U&&!Gt(U.pri)?!1:(a==="purr"&&(a="sit"),dt(X,nt))}function zt(){l=null,i.stopWalk(),i.ball.release(),a==="purr"&&(a="sit"),et()}function E(X=0){a="purr",l=null,w=0,S=X?$r()+X:0,rt("purr"),H(We.bub.purr,2.4),D()}function R(X){a="sit",rt("sit",X),u=Hr(5,12),b=.4,et(We.bub.purr),D()}function $(){return a==="sleep"?(a="sit",y=$r(),et(We.bub.sleep),dt("wake"),!0):(l&&l.name==="sleepIn"&&(l=null,a="sit",rt("sit"),et(),D()),!1)}let lt=()=>{c=0,$()};["pointermove","pointerdown","keydown","wheel","touchstart"].forEach(X=>addEventListener(X,lt,{passive:!0})),addEventListener("scroll",lt,{passive:!0});function vt(){if(c=0,$r()-y<.9)return;if(!J()){H(We.bub.meow,1.5);return}let X=BC.filter(U=>U!==d&&(U!=="walk"||ft())),nt=X[Math.floor(Math.random()*X.length)];d=nt,O.push(nt),zt(),nt==="purr"?E(kC):dt(nt)&&l&&(l.click=!0)}t.addEventListener("click",()=>{if(L){L=!1;return}vt()}),t.addEventListener("pointerenter",X=>{X.pointerType==="mouse"&&(h=!0,f=p=0,x=!1)}),t.addEventListener("pointerleave",()=>{h=!1}),t.addEventListener("pointerdown",X=>{X.pointerType==="touch"&&(clearTimeout(T),T=setTimeout(()=>{L=!0,c=0,!$()&&J()&&Gt(2)&&a==="sit"&&E(3.4)},550))}),["pointerup","pointercancel","pointerleave"].forEach(X=>t.addEventListener(X,()=>clearTimeout(T))),t.addEventListener("pointermove",X=>{X.pointerType==="touch"&&Math.hypot(X.movementX||0,X.movementY||0)>8&&clearTimeout(T)}),ys("piloo:motion",()=>{J()||(l=null,a="sit",i.stopWalk(),i.ball.release(),i.snapPose("sit"),D(),et())});let B=!1;hn.add(X=>{let nt=i.out,U=$r(),Ot=nt.on&&nt.landed&&nt.formed>.97;if(Ot!==B&&(B=Ot,t.hidden=!Ot,Ot||(et(),h=!1),D()),Ot&&(t.style.transform=`translate(${Math.round(nt.rect.l)}px, ${Math.round(nt.rect.t)}px)`,t.style.width=`${Math.round(nt.rect.w)}px`,t.style.height=`${Math.round(nt.rect.h)}px`),e.classList.contains("show")){let ct=e.offsetWidth,Yt=e.offsetHeight,Vt=we(nt.bubble.x-ct/2,8,innerWidth-ct-8),Ht=Math.max(70,nt.bubble.y-Yt-16);e.style.transform=`translate(${Math.round(Vt)}px, ${Math.round(Ht)}px)`,e.querySelector(".tail").style.left=`${we(nt.bubble.x-Vt,18,ct-18)}px`}if(g.until&&U>g.until&&et(),!J()||document.hidden||!Ot)return;let tt=X>0?Math.hypot(te.x-m,te.y-M)/X:0;m=te.x,M=te.y,A+=(Math.min(tt,6e3)-A)*(1-Math.exp(-X*12));let Mt=te.type==="mouse"&&te.inside;if(a==="sleep"&&!l){_-=X,_<=0&&(g.text===We.bub.sleep?(et(),_=1.1):i.morphing?_=.4:(H(We.bub.sleep,0,!0),_=2.6));return}if(!(l&&(l.t+=X,l.el+=X,!l.said&&l.el>=l.b.say[1]&&(l.said=!0,H(z(l.b.say[0]),l.b.say[2]||1.8)),l.play?xt(X):(l.until&&l.t>.25&&!i.walking||l.t>=l.dur)&&Nt(),a==="sleep"))){if(Mt&&h?(f+=A<450?X:0,p=A<140?p+X:0):(f=0,p=0),a==="purr"){S?U>S&&!v&&R():!v&&!(h&&Mt)?(w+=X,w>.45&&(w=0,R())):w=0,v||(c=0);return}if(Mt&&h){if(!x&&p>.5&&(!l||l.pri<=1&&!l.click))x=!0,ht(),dt("slowH");else if(f>=1.5&&(!l||l.pri<=1&&l.name!=="slowH"&&!l.click)){ht(),l=null,E();return}}if(!l&&a==="sit"){if(b-=X,b<=0&&Math.abs(i.walkX)>2&&!i.walking){if(dt("home"))return;b=4}if(c+=X,c>=s&&!o){dt("sleepIn");return}h||(u-=X,u<=0&&(u=Hr(5,12),at()))}else l&&(c+=X)}});function ht(){l&&l.plan&&!l.click&&(l=null,i.stopWalk())}function at(){let X=UC.filter(([nt])=>nt!==d);for(let nt=0;nt<4;nt++){let U=0;X.forEach(Mt=>{U+=Mt[1]});let Ot=Math.random()*U,tt=X[0][0];for(let[Mt,ct]of X)if(Ot-=ct,Ot<=0){tt=Mt;break}if($t(tt)){d=tt,Y.push(tt);return}if(X=X.filter(([Mt])=>Mt!==tt),!X.length)return}}D();function wt(X,nt={}){return J()?(v=!1,l=null,a="sit",i.stopWalk(),i.ball.release(),X==="sit"?(rt("sit"),et(),!0):X==="sleep"?(a="sleep",rt("sleep"),_=1,D(),!0):X==="purr"?(v=!0,E(),!0):X==="walkL"||X==="walkR"?dt("walk",{dir:X==="walkL"?"L":"R"}):ad[X]||X==="walk"||X==="home"?dt(X,{hold:X==="loaf",...nt}):!1):!1}let gt={force:wt,poke:vt,picks:O,sched:Y,get state(){return l?l.name:a},get phase(){return l&&l.play?l.play.phase:""},say:(X,nt)=>H(X,(nt||1800)/1e3),get idle(){return c},get last(){return d},names:["sit","stare","slow","look","groom","yawn","stretch","loaf","play","purr","meow","startled","walk","sleep"],lab(X){l=null,a="sit",u=1e9,c=-1e9,i.stopWalk(),i.snapPose(X)}};return o&&(gt.applyForced=()=>wt(o)),gt}var Ci=(i,t,e)=>Math.min(e,Math.max(t,i)),Ki=(i,t,e)=>i+(t-i)*e;var Vo=i=>{let t=Math.imul(i|0,374761393)^2654435769;return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/4294967296};var Ji=i=>ve(i).map(t=>Math.round(t*255)),Ic={black:Ji("#120E0C"),white:Ji("#EBE7DF"),red:Ji("oklch(0.68 0.2 27)"),redDim:Ji("oklch(0.4 0.12 27)"),orange:Ji("oklch(0.79 0.14 62)"),panel:Ji("oklch(0.225 0.008 55)"),panel2:Ji("oklch(0.27 0.009 55)"),line:Ji("oklch(0.4 0.01 60)"),lineDim:Ji("oklch(0.3 0.008 60)"),inkDim:Ji("oklch(0.77 0.012 80)"),inkMute:Ji("oklch(0.66 0.012 75)"),ditherA:Ji("oklch(0.275 0.035 40)"),ditherB:Ji("oklch(0.315 0.05 40)")},Ae=(i,t=1)=>{let e=Ic[i];return t>=1?`rgb(${e[0]} ${e[1]} ${e[2]})`:`rgb(${e[0]} ${e[1]} ${e[2]} / ${Math.max(0,t)})`},Yy=(i,t,e,n=1)=>{let r=Ic[i],s=Ic[t],o=a=>Math.round(r[a]+(s[a]-r[a])*Ci(e,0,1));return n>=1?`rgb(${o(0)} ${o(1)} ${o(2)})`:`rgb(${o(0)} ${o(1)} ${o(2)} / ${Math.max(0,n)})`},Lc=i=>{let t=Ic[i];return 255<<24|t[2]<<16|t[1]<<8|t[0]},$y='"Departure Mono", ui-monospace, Menlo, Consolas, monospace',zC="M400 1600H0V1200L400 800H1200V1200H400V1600ZM400 800H0V400H400V800ZM1600 400V800H1200V400H400V0H1200L1600 400Z",cd=new Path2D(zC),Go=(i,t)=>[[i,t],[i+400,t],[i+400,t+400],[i,t+400]],Ka=[{id:"r3c0",x:0,y:1200,poly:Go(0,1200),sub:0},{id:"bl",x:0,y:800,poly:[[0,1200],[400,800],[400,1200]],wedge:!0,sub:0},{id:"r2c1",x:400,y:800,poly:Go(400,800),sub:0},{id:"r2c2",x:800,y:800,poly:Go(800,800),sub:0},{id:"r1c0",x:0,y:400,poly:Go(0,400),sub:1},{id:"r0c1",x:400,y:0,poly:Go(400,0),sub:2},{id:"r0c2",x:800,y:0,poly:Go(800,0),sub:2},{id:"tr",x:1200,y:0,poly:[[1200,0],[1600,400],[1200,400]],wedge:!0,sub:2},{id:"r1c3",x:1200,y:400,poly:Go(1200,400),sub:2}];for(let i of Ka)i.path=new Path2D(`M${i.poly.map(t=>t.join(" ")).join("L")}Z`);var GC=[[[400,1600],[0,1600],[0,1200],[400,800],[1200,800],[1200,1200],[400,1200]],[[400,800],[0,800],[0,400],[400,400]],[[1600,400],[1600,800],[1200,800],[1200,400],[400,400],[400,0],[1200,0]]],Xy=[],Ja=[];{let i=0,t=null;GC.forEach((e,n)=>{if(t){let s=Math.hypot(e[0][0]-t[0],e[0][1]-t[1]);Ja.push({x0:t[0],y0:t[1],x1:e[0][0],y1:e[0][1],len:s,c0:i,up:!0,sub:n}),i+=s}let r=Xy.length;e.forEach(s=>Xy.push({x:s[0],y:s[1],sub:n})),e.forEach((s,o)=>{let a=e[(o+1)%e.length],l=Math.hypot(a[0]-s[0],a[1]-s[1]);Ja.push({x0:s[0],y0:s[1],x1:a[0],y1:a[1],len:l,c0:i,up:!1,sub:n,k:o,a:r+o,diag:Math.abs(a[0]-s[0])===Math.abs(a[1]-s[1]),close:o===e.length-1}),i+=l}),t=e[0]})}var yD=Ja[Ja.length-1].c0+Ja[Ja.length-1].len;function D0(i,t){let e=Math.min(window.devicePixelRatio||1,2),n=Math.round(i*e),r=Math.round(t*e),s=Math.min(i,t),o=i<t?.58:.5,a=4*Math.max(8,Math.round(s*o/16)),l=Math.round(a*e),c=4*l,u=Math.round((n-c)/2),d=Math.round((r-c)/2);return{W:i,H:t,dpr:e,Wd:n,Hd:r,C:l,Ld:c,k:l/400,X0:u,Y0:d,cx:u+c/2,cy:d+c/2,cellCss:a,narrow:i<560,portrait:i<t,u:h=>Math.round(h*e),lw:Math.max(1,Math.round(e))}}function N0(i,t){i.setTransform(1,0,0,1,0,0),i.globalCompositeOperation="source-over",i.globalAlpha=1,i.fillStyle=Ae("black"),i.fillRect(0,0,t.Wd,t.Hd),i.setTransform(t.k,0,0,t.k,t.X0,t.Y0),i.fillStyle=Ae("white"),i.fill(cd),i.setTransform(1,0,0,1,0,0)}var L0={};function Zy(i,t){let e=t;return L0[e]||(i.font=`400 ${t}px ${$y}`,L0[e]=i.measureText("M").width),L0[e]}function Dc(i,t,e,n,r,s,o="left",a=0){i.font=`400 ${r}px ${$y}`,i.textBaseline="alphabetic",i.fillStyle=s,i.textAlign="left";let l=Zy(i,r)+a,c=t.length*l-a;if(e=o==="center"?e-c/2:o==="right"?e-c:e,!a)return i.fillText(t,Math.round(e),Math.round(n)),c;for(let u=0;u<t.length;u++)t[u]!==" "&&i.fillText(t[u],Math.round(e+u*l),Math.round(n));return c}var Nc=(i,t,e,n=0)=>t.length*(Zy(i,e)+n)-n;var cr=i=>Math.max(2,Math.round(4*i.dpr));var F0={fd:.85,fr:1.25},qy=64,ld=Float32Array.from({length:qy*qy},(i,t)=>Vo(t*7+3)),O0=(i,t)=>{let e=Math.floor(i),n=Math.floor(t),r=i-e,s=t-n,o=r*r*(3-2*r),a=s*s*(3-2*s),l=e&63,c=e+1&63,u=(n&63)<<6,d=(n+1&63)<<6,h=ld[u+l],f=ld[u+c],p=ld[d+l],x=ld[d+c];return h+(f-h)*o+(p-h)*a+(h-f-p+x)*o*a};var bD=12/26;var Jy=(i,t,e,n,r,s)=>{let o=Math.cos(n)*e,a=Math.sin(n)*e;return[o,a,-a,o,i-(o*r-a*s),t-(a*r+o*s)]};var Ky=(i,t)=>i.setTransform(t[0],t[1],t[2],t[3],t[4],t[5]);var wD=document.createElement("canvas").getContext("2d");function hd(i,t,e,n){let r=[],s=o=>t*o[0]+e*o[1]-n;for(let o=0;o<i.length;o++){let a=i[o],l=i[(o+1)%i.length],c=s(a),u=s(l);if(c>=0&&r.push(a),c>=0!=u>=0){let d=c/(c-u);r.push([a[0]+(l[0]-a[0])*d,a[1]+(l[1]-a[1])*d])}}return r}function U0(i,t,e,n,r,s=null){if(n<=0)return;if(n>=1){r();return}let o=Math.floor(e[0]/t),a=Math.ceil(e[2]/t),l=Math.floor(e[1]/t),c=Math.ceil(e[3]/t),u=new Path2D;for(let d=l;d<c;d++){let h=ii[d&7],f=-1;for(let p=o;p<=a;p++)p<a&&n>(s?s(p,d,h[p&7]):h[p&7])?f<0&&(f=p):f>=0&&(u.rect(f*t,d*t,(p-f)*t,t),f=-1)}i.save(),i.setTransform(1,0,0,1,0,0),i.clip(u),r(),i.restore()}var ud=class{resize(t){this.cell=cr(t),this.fw=Math.ceil(t.Wd/this.cell),this.fh=Math.ceil(t.Hd/this.cell),this.K=.84/t.C,this.cv=document.createElement("canvas"),this.cv.width=this.fw,this.cv.height=this.fh,this.g=this.cv.getContext("2d"),this.img=this.g.createImageData(this.fw,this.fh),this.px=new Uint32Array(this.img.data.buffer),this.c={black:Lc("black"),panel:Lc("panel"),a:Lc("ditherA"),b:Lc("ditherB")}}paint(t,e,n){let{fw:r,fh:s,cell:o,px:a,K:l,c}=this,u=e*.1,d=!1;for(let h=0;h<s;h++){let f=(h+.5)*o,p=ii[h&7];for(let x=0;x<r;x++){let g=(x+.5)*o,_=n(g,f),S=c.black;if(_>.001){let w=p[x&7];if(_>w){d=!0,S=c.panel;let v=g*l+u,y=f*l-u*.6,b=Ci((O0(v,y)*.72+O0(v*3.1-u*2,y*3.1)*.28-.4)*2.3,0,1)*_;b>w&&(S=b>.62?c.b:c.a)}}a[h*r+x]=S}}d&&(this.g.putImageData(this.img,0,0),t.setTransform(1,0,0,1,0,0),t.imageSmoothingEnabled=!1,t.drawImage(this.cv,0,0,r*o,s*o))}};var fd=2,Qe=Ka.map(i=>[i.x,i.y]),jy={},io=i=>jy[i]||(jy[i]=ee.parseEase(i)),ue={hang:.02,fall:.42,hit:.96,ex0:1.3,ex1:1.75,enter:[1.35,1.8],click:1.88,pen1:{a:3.4,b:3.6,cut:3.62},pen2:{a:5.16,b:5.28,cut:5.3},away:[5.36,5.8],hold:[5.85,6.65],fade:[6.65,7.45],sink:[5.3,5.85]},tn=[{ids:[3],par:[2],t0:1.98,t1:2.28,ease:"power3.out"},{ids:[1],par:[2],t0:2.4,t1:2.66,ease:"expo.out"},{ids:[4],par:[1],t0:2.7,t1:2.92,ease:"expo.out"},{ids:[0],par:[1],t0:3.02,t1:3.24,ease:"expo.out"},{ids:[5,6],par:[2,3],t0:4.1,t1:4.6,ease:"power2.inOut",group:!0},{ids:[7],par:[6],t0:4.64,t1:4.82,ease:"expo.out"},{ids:[8],par:[7],t0:4.86,t1:5.04,ease:"expo.out"}],Fn=[{i:1,A:[0,400],B:[400,0],...ue.pen1,dir:[-1,-1],cutP:[-1,-1,-400],t0:3.26,t1:3.8},{i:7,A:[0,0],B:[400,400],...ue.pen2,dir:[1,-1],cutP:[1,-1,0],t0:5.06,t1:5.44}],ro={t0:3.88,t1:4.04,A:[390,780],B:[1210,1220]};ue.rest=ue.fade[1]+.35;var VC=[[1.88,1.98,[2]],[1.98,2.38,[3]],[2.38,2.99,[1]],[2.99,3.02,[1]],[3.02,3.26,[0]],[4.04,4.1,[2,3]],[4.1,4.64,[5,6]],[4.64,4.86,[7]],[4.86,5.06,[8]]],HC=[[1.9,3.28,"ALT","DRAG"],[3.26,3.8,"P","PEN"],[3.84,4.08,"V","SELECT"],[4.08,5.06,"ALT","DRAG"],[5.06,5.42,"P","PEN"]],WC=[[1.98,3.26],[4.08,5.06]],XC=[[1.35,"arrow"],[3.26,"pen"],[3.78,"arrow"],[5.06,"pen"],[5.38,"arrow"],[ue.away[1],"none"]],qC=[ro],YC=[ue.click,Fn[0].a,Fn[0].b,Fn[1].a,Fn[1].b];function B0(i){let t={z:1.75,r:0,fx:600,fy:1e3,fd:0,fr:0,lo:1},e=Ka.map((E,R)=>({a:0,ox:0,oy:0,c:R===fd?1:0,cut:E.wedge?0:1})),n=new ud;for(let E of tn)E.ids.forEach((R,$)=>{e[R].ox=Qe[E.par[$]][0]-Qe[R][0],e[R].oy=Qe[E.par[$]][1]-Qe[R][1]});let r=[fd,...tn.flatMap(E=>E.ids)],s=(E,R,$)=>[E[0]*R+E[2]*$+E[4],E[1]*R+E[3]*$+E[5]],o=E=>Math.abs(E[1])<1e-6&&Math.abs(E[2])<1e-6,a=E=>Jy(E.cx,E.cy,E.k*t.z,t.r,t.fx,t.fy),l=(E,R)=>$=>s($,E,R),c=(E,R)=>($,lt)=>[E*lt.Wd,R*lt.Hd],u=E=>l(Qe[E][0]+250,Qe[E][1]+240),d=(E,R)=>l(Qe[E.i][0]+E[R][0],Qe[E.i][1]+E[R][1]),h=[{t0:ue.enter[0],t1:ue.enter[1],from:c(1.07,-.1),to:u(fd),ease:"expo.out"}],f=(E,R,$,lt="expo.out")=>h.push({t0:E,t1:R,to:$,ease:lt});f(tn[0].t0,tn[0].t1,u(3),tn[0].ease),f(2.28,2.38,u(2)),f(tn[1].t0,tn[1].t1,u(1),tn[1].ease),f(tn[2].t0,tn[2].t1,u(4),tn[2].ease),f(2.92,3,u(1)),f(tn[3].t0,tn[3].t1,u(0),tn[3].ease),f(Fn[0].t0,Fn[0].a-.04,d(Fn[0],"A")),f(Fn[0].a+.02,Fn[0].b-.02,d(Fn[0],"B"),"power3.out"),f(ro.t0-.12,ro.t0,l(...ro.A)),f(ro.t0,ro.t1,l(...ro.B),"power2.out"),f(ro.t1,tn[4].t0-.02,u(3)),f(tn[4].t0,tn[4].t1,u(6),tn[4].ease),f(tn[5].t0,tn[5].t1,u(7),tn[5].ease),f(tn[6].t0,tn[6].t1,u(8),tn[6].ease),f(Fn[1].t0,Fn[1].a-.02,d(Fn[1],"A")),f(Fn[1].a+.02,Fn[1].b-.02,d(Fn[1],"B"),"power3.out"),f(ue.away[0],ue.away[1],c(1.08,.62),"power3.in");let p=(E,R,$)=>{let lt=-1;for(let wt=0;wt<h.length&&h[wt].t0<=E;wt++)lt=wt;if(lt<0)return h[0].from(R,$);let vt=h[lt],B=vt.to(R,$);if(E>=vt.t1)return B;let ht=vt.from?vt.from(R,$):h[lt-1].to(R,$),at=io(vt.ease)((E-vt.t0)/(vt.t1-vt.t0));return[Ki(ht[0],B[0],at),Ki(ht[1],B[1],at)]},x=(E,R)=>E>=R[0]&&E<R[1],g=(E,R,$,lt=.07)=>Ci((E-R)/lt,0,1)*Ci(($-E)/lt,0,1),_=E=>{let R="none";for(let[$,lt]of XC)E>=$&&(R=lt);return R};function S(E,R,$,lt,vt,B,ht,at,wt){if(at<=.01)return;let gt=cr(R),X=vt+ht/2,nt=Math.max(0,vt-ht/2),U=Math.floor((lt-X*B)/gt),Ot=Math.ceil((lt+X*B)/gt),tt=new Path2D;for(let Mt=U;Mt<=Ot;Mt++){let ct=(Mt+.5)*gt,Yt=(ct-lt)/B;if(Math.abs(Yt)>=X)continue;let Vt=Math.sqrt(X*X-Yt*Yt),Ht=Math.abs(Yt)<nt?Math.sqrt(nt*nt-Yt*Yt):0,N=ii[(Mt%8+8)%8];for(let C of[-1,1]){let ot=C>0?$+Ht:$-Vt,K=C>0?$+Vt:$-Ht,pt=Math.floor(ot/gt),Pt=Math.ceil(K/gt),Dt=-1;for(let j=pt;j<=Pt;j++){let St=(j+.5)*gt;j<Pt&&St>=ot&&St<=K&&at>N[(j%8+8)%8]?Dt<0&&(Dt=j):Dt>=0&&(tt.rect(Dt*gt,Mt*gt,(j-Dt)*gt,gt),Dt=-1)}}}E.fillStyle=wt,E.fill(tt)}function w(E,R,$,lt,vt,B,ht,at,wt){let gt=cr(R),X=Math.max(2,Math.round(B/gt)),nt=lt-B/2;E.fillStyle=wt;for(let U=0;U<X;U++){let Ot=(U+.5)/X,tt=Math.sqrt(Math.max(0,1-(2*Ot-1)**2)),Mt=Ot<.62?Math.pow(Ot/.62,1.7):Math.sqrt(Math.max(0,1-((Ot-.62)/.38)**2)),ct=Ki(Ki(tt,Mt,ht),1,at)*vt/2;if(at>=.999)ct=vt/2;else if(ct>.05*gt)ct=Math.max(gt/2,Math.round(ct*2/gt)*(gt/2));else continue;let Yt=Math.round(nt+U*B/X),Vt=Math.round(nt+(U+1)*B/X);E.fillRect(Math.round($-ct),Yt,Math.round($+ct)-Math.round($-ct),Vt-Yt)}}let v=E=>E*E*(3-2*E),y=E=>.46*1.75*E.C,b=E=>E.cy+.28*y(E),m=E=>1+.8*Math.exp(-E/.18)*Math.cos(2*Math.PI*2.8*E),M=.07,A={w:.72,h:2.08},T=(E,R)=>{let $=y(R),lt=1.75*R.C,vt=b(R);if(E<ue.hang||E>=ue.ex1)return null;if(E<ue.fall){let U=(E-ue.hang)/(ue.fall-ue.hang),Ot=io("power2.out")(U),tt=Math.sin(2*Math.PI*9*(E-ue.hang))*Math.sin(Math.PI*U),Mt=$*(.35+.95*Ot)*(1+.07*tt),ct=$*(.4+.5*Ot)*(1-.05*tt);return{cx:R.cx,cy:.44*Mt,w:ct,h:Mt,tear:1,u:0,mode:"hang"}}if(E<ue.hit){let U=(E-ue.fall)/(ue.hit-ue.fall),Ot=io("power3.in")(U),tt=3*U*U,Mt=1.3*$*(1+.2*tt),ct=$*(.9-.06*tt);return{cx:R.cx,cy:Ki(.572*$,vt-1.3*$*1.6/2,Ot),w:ct,h:Mt,tear:1,u:0,mode:"fall",f:U,v:tt}}let B=E-ue.hit,ht=m(Math.max(0,B-M)),at,wt,gt=0,X=0;if(B<M){let U=io("expo.out")(B/M);at=Ki(A.w*$,1.8*$,U),wt=Ki(A.h*$,$/1.8,U),gt=1-U}else at=$*ht,wt=$/ht;let nt=vt-wt/2;if(E>=ue.ex0){let U=(E-ue.ex0)/(ue.ex1-ue.ex0);X=v(Ci(U*1.6,0,1));let Ot=1+(ht-1)*(1-X),tt=Ki(1,lt/$,io("back.out(1.7)")(U));at=$*Ot*tt,wt=$/Ot*tt,nt=Ki(vt-wt/2,R.cy,v(U))}return{cx:R.cx,cy:nt,w:at,h:wt,tear:gt,u:X,mode:"land"}},L=(E,R)=>{let $=1,lt=0,vt=0;if(E>=ue.fall&&E<ue.hit){let B=(E-ue.fall)/(ue.hit-ue.fall);$=1+.05*B*B}else if(E>=ue.hit&&E<ue.hit+.72){let B=E-ue.hit;$=1+.05*Math.exp(-B/.12)*Math.cos(2*Math.PI*3*B),vt=Math.round(-.012*R.Hd*Math.exp(-B/.09)*Math.cos(2*Math.PI*6*B)),lt=Math.round(.004*R.Wd*Math.exp(-B/.1)*Math.sin(2*Math.PI*7*B))}return{z:$,dx:lt,dy:vt}},O=[{d:0,dur:1.55,r:.56,e:"power2.out"},{d:.17,dur:1.3,r:.4,e:"expo.out"},{d:.36,dur:1.05,r:.27,e:"power3.out"}];function Y(E,R,$,lt){let vt=$-ue.hit;if(vt<0||$>2.5)return;let B=cr(R),ht=b(R),at=.34,wt=Math.min(R.Wd,R.Hd*1.1)*(R.portrait?1.3:1.1),gt=.56*wt,X=3.2*B,nt=.15*v(Ci(vt/.2,0,1))*(1-v(Ci(($-1.8)/.65,0,1))),U=O.map(C=>{let ot=(vt-C.d)/C.dur;if(ot<=0||ot>=1)return null;let K=Ki(.05,1,io(C.e)(ot))*C.r*wt;return{R:K,e:Math.pow(1-K/(C.r*wt),1.2)}}).filter(Boolean),Ot=gt*lt.z,tt=Math.max(0,Math.floor((R.cx+lt.dx-Ot)/B)-3),Mt=Math.min(Math.ceil(R.Wd/B),Math.ceil((R.cx+lt.dx+Ot)/B)+3),ct=gt*at*lt.z,Yt=Math.max(0,Math.floor((R.cy+(ht-R.cy)*lt.z+lt.dy-ct)/B)-3),Vt=Math.min(Math.ceil(R.Hd/B),Math.ceil((R.cy+(ht-R.cy)*lt.z+lt.dy+ct)/B)+3),Ht=new Path2D,N=new Path2D;for(let C=Yt;C<Vt;C++){let ot=R.cy+((C+.5)*B-lt.dy-R.cy)/lt.z,K=(ot-ht)/at;for(let pt=tt;pt<Mt;pt++){let Pt=R.cx+((pt+.5)*B-lt.dx-R.cx)/lt.z,Dt=Pt-R.cx,j=Math.hypot(Dt,K);if(j>gt&&!U.length)continue;let St=0,Bt=0,V=0,k=0;for(let mt of U){let It=j-mt.R;if(Math.abs(It)>9*X)continue;let bt=Math.exp(-((It/(3*X))**2)),Ft=Math.sin(It/X*1.5);Bt+=Math.round(2.4*mt.e*bt*Ft),St+=Math.round(1.4*mt.e*bt*Math.cos(It/X*1.5)*Math.sign(Dt));let _t=It>0?Math.exp(-((It/(.55*X))**2)):Math.exp(It/(2.4*X)),Xt=mt.e*_t;Xt>V&&(V=Xt),It>-.8*X&&It<.8*X&&mt.e>.3&&Xt>k&&(k=Xt)}let q=j<gt?nt*(1-v(j/gt)):0,st=((C+Bt)%8+8)%8,ut=((pt+St)%8+8)%8,Tt=ii[st][ut];k>.2&&k>ii[(C%8+8)%8][(pt%8+8)%8]?Ht.rect(pt*B,C*B,B,B):(V>.05&&V*.8>Tt||q>Tt)&&N.rect(pt*B,C*B,B,B)}}E.fillStyle=Ae("redDim"),E.fill(N),E.fillStyle=Ae("red"),E.fill(Ht)}let F=Array.from({length:11},(E,R)=>({vx:(Vo(R*7+1)-.5)*2*2.6,vy:2.3+2*Vo(R*7+2),x0:(Vo(R*7+3)-.5)*.7,s:2+Math.floor(Vo(R*7+4)*2),d:.03*Vo(R*7+5)}));function H(E,R,$,lt){let vt=$-ue.hit-.03;if(vt<=0)return;let B=y(R),ht=cr(R),at=b(R),wt=9;E.fillStyle=Ae("white");for(let gt of F){let X=vt-gt.d,nt=2*gt.vy/wt;if(X<=0||X>=nt+.06)continue;let U=R.cx+(gt.x0+gt.vx*Math.min(X,nt))*B,Ot=at-Math.max(0,gt.vy*X-.5*wt*X*X)*B,tt=ht*(X>nt?1:gt.s),Mt=Math.round((R.cx+(U-R.cx)*lt.z+lt.dx)/ht)*ht,ct=Math.round((R.cy+(Ot-R.cy)*lt.z+lt.dy)/ht)*ht;E.fillRect(Mt-tt/2,ct-tt/2,tt,tt)}}function W(E,R,$,lt,vt,B,ht){let at=cr(R);if(!(vt<at)){E.fillStyle=Ae("line");for(let wt=Math.floor((lt-vt)/at);wt<Math.floor(lt/at);wt++){let gt=(wt+.5)*at,X=(1-(lt-gt)/vt)*ht,nt=ii[(wt%8+8)%8];for(let U=Math.floor(($-B)/at);U<=Math.ceil(($+B)/at);U++)X>nt[(U%8+8)%8]&&E.fillRect(U*at,wt*at,at,at)}}}function z(E,R,$,lt){let vt=L($,R),B=cr(R);if(Y(E,R,$,vt),!lt)return;let ht=T($,R);if(!ht)return;let at=R.cx+(ht.cx-R.cx)*vt.z+vt.dx,wt=R.cy+(ht.cy-R.cy)*vt.z+vt.dy,gt=ht.w*vt.z,X=ht.h*vt.z;ht.mode==="fall"&&W(E,R,at,wt-X/2,.7*X*ht.v,gt*.14,.1*ht.v),w(E,R,at,wt,gt,X,ht.tear,ht.u,Ae("white")),H(E,R,$,vt)}function et(E,R,$,lt,vt,B=1,ht=B,at=0,wt=0){let gt=Ka[$],X=e[$],nt=[[0,0],[400,0],[400,400],[0,400]];gt.wedge&&X.cut<1?nt=gt.id==="bl"?hd(nt,1,1,400*X.cut):hd(nt,-1,1,-400+400*X.cut):gt.wedge&&(nt=gt.id==="bl"?[[0,400],[400,0],[400,400]]:[[0,0],[400,400],[0,400]]);let U=gt.x+X.ox+at,Ot=gt.y+X.oy+wt;E.beginPath(),nt.forEach((tt,Mt)=>{let ct=U+200+(tt[0]-200)*B,Yt=Ot+200+(tt[1]-200)*ht,Vt=R[0]*ct+R[2]*Yt+R[4],Ht=R[1]*ct+R[3]*Yt+R[5];vt&&(Vt=Math.round(Vt),Ht=Math.round(Ht)),Mt?E.lineTo(Vt,Ht):E.moveTo(Vt,Ht)}),E.closePath(),E.globalAlpha=X.a<1?X.a:1,E.fillStyle=lt,E.fill(),vt||(E.lineWidth=1,E.strokeStyle=lt,E.stroke()),E.globalAlpha=1}function J(E,R,$){if(t.lo<=.001)return;let lt=o($);if(lt&&Ka.every((vt,B)=>e[B].a>0&&Math.abs(e[B].ox)+Math.abs(e[B].oy)<.01&&e[B].c>.999&&e[B].cut>.999)){Ky(E,$),E.globalAlpha=t.lo,E.fillStyle=Ae("white"),E.fill(cd),E.globalAlpha=1,E.setTransform(1,0,0,1,0,0);return}for(let vt of r)e[vt].a<=0||et(E,$,vt,e[vt].c>=.999?Ae("white"):Yy("red","white",e[vt].c),lt)}let D=E=>E.lw;function rt(E,R,$,lt,vt,B=1){E.beginPath(),E.moveTo($[0],$[1]),E.lineTo(lt[0],lt[1]),E.lineWidth=B*R.lw,E.strokeStyle=vt,E.stroke()}function it(E,R,$,lt){let vt=1e9,B=1e9,ht=-1e9,at=-1e9;for(let ct of lt){let Yt=Qe[ct][0]+e[ct].ox,Vt=Qe[ct][1]+e[ct].oy;vt=Math.min(vt,Yt),B=Math.min(B,Vt),ht=Math.max(ht,Yt+400),at=Math.max(at,Vt+400)}let wt=o($),gt=[s($,vt,B),s($,ht,B),s($,ht,at),s($,vt,at)].map(ct=>wt?[Math.round(ct[0])+.5,Math.round(ct[1])+.5]:ct);E.beginPath(),gt.forEach((ct,Yt)=>Yt?E.lineTo(ct[0],ct[1]):E.moveTo(ct[0],ct[1])),E.closePath(),E.lineWidth=R.lw,E.strokeStyle=Ae("orange"),E.stroke();let X=R.u(R.narrow?6:7);E.lineWidth=R.lw;for(let ct of gt){let Yt=Math.round(ct[0]-X/2),Vt=Math.round(ct[1]-X/2);E.fillStyle=Ae("orange"),E.fillRect(Yt,Vt,X,X),E.strokeStyle=Ae("black"),E.strokeRect(Yt+.5,Vt+.5,X-1,X-1)}let nt=R.u(R.narrow?8:9),U=`${Math.round(ht-vt)} X ${Math.round(at-B)}`,Ot=Nc(E,U,nt,0),tt=(gt[2][0]+gt[3][0])/2,Mt=Math.max(gt[2][1],gt[3][1])+X+R.u(6);E.fillStyle=Ae("orange"),E.fillRect(Math.round(tt-Ot/2-R.u(4)),Math.round(Mt),Math.round(Ot+R.u(8)),nt+R.u(6)),Dc(E,U,tt,Mt+nt+R.u(2),nt,Ae("black"),"center",0)}function ft(E,R,$,lt){for(let vt of tn){if(lt<vt.t0-.02||lt>vt.t1+.3)continue;let B=vt.ids[0],ht=Math.abs(Qe[B][0]-Qe[vt.par[0]][0])>.5,at=Math.hypot(e[B].ox,e[B].oy),wt=Ae("red");if(lt<=vt.t1&&at>6){let gt=s($,Qe[B][0]+e[B].ox+200,Qe[B][1]+e[B].oy+200),X=s($,Qe[B][0]+200,Qe[B][1]+200),nt=R.u(5),U=ht?0:1,Ot=ht?1:0;rt(E,R,gt,X,wt);for(let K of[gt,X])rt(E,R,[K[0]-U*nt,K[1]-Ot*nt],[K[0]+U*nt,K[1]+Ot*nt],wt);let tt=String(Math.round(at/10)*10),Mt=R.u(R.narrow?8:9),ct=Nc(E,tt,Mt,0),Yt=(gt[0]+X[0])/2+(ht?0:R.u(14)),Vt=(gt[1]+X[1])/2-(ht?R.u(14):0),Ht=Math.round(Yt-ct/2-R.u(4)),N=Math.round(Vt-Mt-R.u(2)),C=Math.round(ct+R.u(8)),ot=Mt+R.u(6);E.fillStyle=Ae("black"),E.fillRect(Ht,N,C,ot),E.lineWidth=R.lw,E.strokeStyle=wt,E.strokeRect(Ht+.5,N+.5,C-1,ot-1),Dc(E,tt,Yt,Vt+R.u(1),Mt,wt,"center",0)}if(lt>vt.t1-.05){let gt=Ci(1-(lt-vt.t1)/.28,0,1);if(gt<=0)continue;let X=1e9,nt=1e9,U=-1e9,Ot=-1e9;vt.ids.forEach((Mt,ct)=>{for(let Yt of[Mt,vt.par[ct]])X=Math.min(X,Qe[Yt][0]),nt=Math.min(nt,Qe[Yt][1]),U=Math.max(U,Qe[Yt][0]+400),Ot=Math.max(Ot,Qe[Yt][1]+400)});let tt=Ae("red",gt);if(ht)for(let Mt of[nt,Ot])rt(E,R,s($,X-70,Mt),s($,U+70,Mt),tt);else for(let Mt of[X,U])rt(E,R,s($,Mt,nt-70),s($,Mt,Ot+70),tt)}}}function G(E,R,$,lt,vt){let B=Ae("red"),ht=R.u(R.narrow?6:7);for(let at of Fn){if(lt<at.a||lt>at.cut+.3)continue;let wt=s($,Qe[at.i][0]+at.A[0],Qe[at.i][1]+at.A[1]),gt=s($,Qe[at.i][0]+at.B[0],Qe[at.i][1]+at.B[1]),X=lt>at.cut?Ci(1-(lt-at.cut)/.3,0,1):1;rt(E,R,wt,lt<at.b?vt:gt,Ae("red",X),2);for(let nt of lt<at.b?[wt]:[wt,gt]){let U=Math.round(nt[0]-ht/2),Ot=Math.round(nt[1]-ht/2);E.fillStyle=Ae("red",X),E.fillRect(U,Ot,ht,ht),E.strokeStyle=Ae("black",X),E.lineWidth=R.lw,E.strokeRect(U+.5,Ot+.5,ht-1,ht-1)}if(lt>=at.cut&&lt<at.cut+.3){let nt=(lt-at.cut)/.3,U=[[0,0],[400,0],[400,400],[0,400]],Ot=hd(U,at.cutP[0],at.cutP[1],at.cutP[2]),tt=70*io("power2.out")(nt),Mt=Math.hypot(at.dir[0],at.dir[1]),ct=Ot.map(N=>s($,Qe[at.i][0]+N[0]+at.dir[0]/Mt*tt,Qe[at.i][1]+N[1]+at.dir[1]/Mt*tt)),Yt=cr(R),Vt=ct.map(N=>N[0]),Ht=ct.map(N=>N[1]);U0(E,Yt,[Math.min(...Vt)-Yt,Math.min(...Ht)-Yt,Math.max(...Vt)+Yt,Math.max(...Ht)+Yt],1-nt,()=>{E.beginPath(),ct.forEach((N,C)=>C?E.lineTo(N[0],N[1]):E.moveTo(N[0],N[1])),E.closePath(),E.fillStyle=Ae("white"),E.fill()})}}}function xt(E,R,$,lt,vt){for(let B of qC){if(lt<B.t0||lt>=B.t1+.1)continue;E.globalAlpha=Math.max(.001,1-Math.max(0,lt-B.t1)/.1);let ht=s($,...B.A),at=lt<B.t1?vt:s($,...B.B),wt=Math.round(Math.min(ht[0],at[0])),gt=Math.round(Math.min(ht[1],at[1])),X=Math.round(Math.max(ht[0],at[0])),nt=Math.round(Math.max(ht[1],at[1])),U=cr(R);U0(E,U,[wt,gt,X,nt],.16,()=>{E.fillStyle=Ae("orange"),E.fillRect(wt,gt,X-wt,nt-gt)}),E.lineWidth=R.lw,E.strokeStyle=Ae("orange"),E.strokeRect(wt+.5,gt+.5,X-wt,nt-gt),E.globalAlpha=1}}function dt(E,R,$,lt,vt){for(let B of YC){let ht=(lt-B)/.26;ht<0||ht>=1||S(E,R,Math.round(vt[0]),Math.round(vt[1]),Ki(R.u(4),R.u(22),io("power2.out")(ht)),1,1.6*cr(R),1-ht,Ae("red"))}}function Nt(E,R,$,lt,vt){let B=R.u(R.narrow?10:12),ht=Math.round(B*.1),at=R.u(5),wt=Nc(E,lt,B,ht)+R.u(8),gt=vt?Nc(E,vt,B,ht):0,X=B+R.u(10),nt=at+wt+(vt?R.u(6)+gt:0)+at,U=Math.round($[0]+R.u(16)),Ot=Math.round($[1]+R.u(30));U=Ci(U,R.u(6),R.Wd-nt-R.u(6)),Ot=Ci(Ot,R.u(6),R.Hd-X-R.u(6)),E.fillStyle=Ae("panel"),E.fillRect(U,Ot,nt,X),E.lineWidth=R.lw,E.strokeStyle=Ae("line"),E.strokeRect(U+.5,Ot+.5,nt-1,X-1);let tt=Ot+R.u(4),Mt=X-R.u(8);E.fillStyle=Ae("panel2"),E.fillRect(U+at,tt,wt,Mt),E.strokeStyle=Ae("inkMute"),E.strokeRect(U+at+.5,tt+.5,wt-1,Mt-1),Dc(E,lt,U+at+wt/2,tt+Mt-R.u(3),B,Ae("white"),"center",ht),vt&&Dc(E,vt,U+at+wt+R.u(6),tt+Mt-R.u(3),B,Ae("inkDim"),"left",ht)}let Rt={arrow:{hx:0,hy:0,rows:["x","xx","xxx","xxxx","xxxxx","xxxxxx","xxxxxxx","xxxxxxxx","xxxxxxxxx","xxxxxxxxxx","xxxxxx","xxxxxx","xx xxx","x  xxx","    xxx","    xxx"]},pen:{hx:0,hy:11,rows:["          xx","         xxx","        xxx ","       xxx  ","      xxx   ","     xxx    ","    xxxx    ","   xxxxx    ","  xxxxxx    "," xxxx xx    ","xxx         ","x           "]},text:{hx:4,hy:5,rows:["xxxxxxxxx","xxxxxxxxx","   xxx   ","   xxx   ","   xxx   ","   xxx   ","   xxx   ","   xxx   ","   xxx   ","   xxx   "]},plus:{hx:0,hy:0,rows:["  x  ","  x  ","xxxxx","  x  ","  x  "]}},Gt={};function $t(E){if(Gt[E])return Gt[E];let R=Rt[E],$=new Set,lt=new Path2D,vt=new Path2D;R.rows.forEach((ht,at)=>[...ht].forEach((wt,gt)=>{wt==="x"&&($.add(`${gt},${at}`),lt.rect(gt,at,1,1))}));let B=new Set;for(let ht of $){let[at,wt]=ht.split(",").map(Number);for(let gt=-1;gt<=1;gt++)for(let X=-1;X<=1;X++){let nt=`${at+X},${wt+gt}`;!$.has(nt)&&!B.has(nt)&&(B.add(nt),vt.rect(at+X,wt+gt,1,1))}}return Gt[E]={fill:lt,out:vt,hx:R.hx,hy:R.hy}}function zt(E,R,$,lt,vt){if(lt==="none")return;let B=Math.max(2,R.u(R.narrow?1.5:2)),ht=Math.round($[0]),at=Math.round($[1]),wt=(gt,X,nt)=>{let U=$t(gt);E.setTransform(B,0,0,B,ht+X*B-U.hx*B,at+nt*B-U.hy*B),E.fillStyle=Ae("black"),E.fill(U.out),E.fillStyle=Ae("white"),E.fill(U.fill),E.setTransform(1,0,0,1,0,0)};wt(lt,0,0),vt&&lt==="arrow"&&wt("plus",9,11)}return{resize(E){n.resize(E)},draw(E,R,$){if(E.setTransform(1,0,0,1,0,0),E.globalAlpha=1,E.lineCap="butt",E.lineJoin="miter",E.fillStyle=Ae("black"),E.fillRect(0,0,R.Wd,R.Hd),t.fd>.001){let at=Math.hypot(R.Wd,R.Hd)/2;n.paint(E,$,(wt,gt)=>t.fd*Ci((t.fr-Math.hypot(wt-R.cx,gt-R.cy)/at)/.3,0,1))}let lt=a(R),vt=p($,lt,R);if($<2.6&&z(E,R,$,$<ue.ex1),$>=ue.ex1&&J(E,R,lt),$>=ue.ex1){ft(E,R,lt,$);for(let[at,wt,gt]of VC)$>=at&&$<wt&&(E.globalAlpha=Math.max(.001,g($,at,wt,.045)),it(E,R,lt,gt),E.globalAlpha=1);G(E,R,lt,$,vt),xt(E,R,lt,$,vt)}dt(E,R,lt,$,vt);let B=_($),ht=WC.some(at=>x($,at));for(let[at,wt,gt,X]of HC)$>=at&&$<wt&&(E.globalAlpha=Math.max(.001,g($,at,wt,.09)),Nt(E,R,vt,gt,X),E.globalAlpha=1);zt(E,R,vt,B,ht)},final(E,R){E.setTransform(1,0,0,1,0,0),E.globalAlpha=1,E.fillStyle=Ae("black"),E.fillRect(0,0,R.Wd,R.Hd)},build(E){let R=($,lt,vt)=>E.to($,lt,vt);E.set(e[fd],{a:1},ue.ex1);for(let $ of tn)$.ids.forEach(lt=>{R(e[lt],{a:1,duration:.09,ease:"sine.out"},$.t0),R(e[lt],{ox:0,oy:0,duration:$.t1-$.t0,ease:$.ease},$.t0),R(e[lt],{c:1,duration:.35,ease:"sine.inOut"},$.t1+.04)});for(let $ of Fn)E.set(e[$.i],{cut:1},$.cut);return R(t,{z:1.7,fx:800,duration:.45,ease:"sine.inOut"},1.95),R(t,{z:1.5,fx:600,duration:.7,ease:"sine.inOut"},2.4),R(t,{z:2,fx:250,duration:.3,ease:"expo.out"},3.22),R(t,{r:-.052,duration:.3,ease:"expo.out"},3.58),R(t,{r:0,duration:.9,ease:"sine.inOut"},3.9),R(t,{z:1.4,fx:800,fy:800,duration:.78,ease:"power2.inOut"},3.72),R(t,{z:1,duration:.5,ease:"power3.out"},5.3),R(t,{fd:F0.fd,duration:.3,ease:"sine.inOut"},2.2),R(t,{fr:F0.fr,duration:1.7,ease:"power2.out"},2.2),R(t,{fd:0,duration:ue.sink[1]-ue.sink[0],ease:"sine.inOut"},ue.sink[0]),R(t,{lo:0,duration:ue.fade[1]-ue.fade[0],ease:"sine.inOut"},ue.fade[0]),{rest:ue.rest,pause:.05}}}}var k0=null;function Qy(i,t={}){let e=kt("#cover"),n=kt("#ll-cv"),r=n.getContext("2d",{alpha:!1}),s=kt("#cv-pb"),o=()=>D0(e.clientWidth||innerWidth,e.clientHeight||innerHeight),a=()=>{let T=o();return n.width=T.Wd,n.height=T.Hd,n.style.width=`${T.Wd/T.dpr}px`,n.style.height=`${T.Hd/T.dpr}px`,T},l=o(),c=null,u=null,d=0,h=-1,f=!1,p=!1,x=!1,g,_=t.hold!=null||t.rift!=null,S=new Promise(T=>{g=T}),w={cv:n,cover:e,g:r,L:()=>l},v=()=>{if(!c||!u||x)return;let T=u.time();try{T>=d?(c.final(r,l),!f&&!_&&(f=!0,t.onReady&&t.onReady())):c.draw(r,l,T)}catch(O){console.error(O),x=!0,y()}let L=Math.round(u.progress()*20)*5;L!==h&&(h=L,s.setAttribute("aria-valuenow",String(L)))},y=()=>{N0(r,l),p||(p=!0,g())},b=()=>{Promise.allSettled(i).then(()=>{p||(p=!0,g())})},m=()=>{l=a(),c&&c.resize(l),v()};addEventListener("resize",m);let M=()=>{let T=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),L=()=>{m(),M()};T.addEventListener("change",L,{once:!0})};return M(),Promise.race([Promise.all([document.fonts.load('400 12px "Departure Mono"').catch(()=>{}),document.fonts.ready]),new Promise(T=>setTimeout(T,1500))]).then(()=>{l=a(),c=B0(w),k0={paintLast(L){c.final(L,o())}},c.resize(l),u=ee.timeline({paused:!0,onUpdate:v,onComplete:b});let T=c.build(u);if(d=T.rest,u.to({},{duration:.001},T.rest+(T.pause??.05)),new URLSearchParams(location.search).has("debug")&&(window.__ll={tl:u,render:v,rest:d,seek(L){u.pause(),u.time(L,!0),v()}}),t.rift!=null){u.time(u.duration(),!0),v(),p=!0,g();return}if(t.hold!=null){u.time(Math.min(t.hold,u.duration()),!0),v();return}t.onStart&&t.onStart(),v(),u.play(0)}),S}function t1(i){k0?k0.paintLast(i):N0(i,D0(innerWidth,innerHeight))}var $C=12,ja={red:"oklch(0.62 0.21 27)",orange:"oklch(0.79 0.14 62)",white:"#EBE7DF"},dd={white:1.9,orange:4.2,red:7},z0=110,ZC=1.1,JC=.075,KC=650,e1=.12,jC=1.55,mi=i=>{let t=Math.imul(i|0,374761393)^2654435769;return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/4294967296},QC=(i,t)=>{let e=Math.floor(i),n=i-e,r=n*n*(3-2*n);return mi(e*31+t)*(1-r)+mi((e+1)*31+t)*r},n1=i=>(i=Math.min(1,Math.max(0,i)),i*i*(3-2*i)),tR=(i,t,e)=>[i[0]+(t[0]-i[0])*e,i[1]+(t[1]-i[1])*e,i[2]+(t[2]-i[2])*e];function i1(i,{freeze:t=null,after:e=null,paint:n=null}={}){return new Promise(r=>{let s=kt("#cover");if(Zc()){s.animate([{opacity:1},{opacity:0}],{duration:180,fill:"forwards"}).finished.then(()=>{s.remove(),r()}),i&&i();return}let o=new URLSearchParams(location.search),a=o.get("riftdir")==="v",l=s.clientWidth||innerWidth,c=s.clientHeight||innerHeight,u=Math.min(window.devicePixelRatio||1,2),d=Math.round(l*u),h=Math.round(c*u),f=Math.round($C*u),p=Math.ceil((d/2-f/2)/f),x=Math.ceil((h/2-f/2)/f),g=Math.round(d/2-f/2)-p*f,_=Math.round(h/2-f/2)-x*f,S=k=>g+(k+p)*f,w=k=>_+(k+x)*f,v=a?x:p,y=a?p:x,b=2*v+1,m=o.has("seed")?+o.get("seed")||1:Math.random()*1e9|0,M=bs(m),A=M()*1e3|0;function T(k,q,st){let ut,Tt,mt,It;return a?(mt=w(k),It=mt+f,ut=q===-1/0?0:S(q),Tt=st===1/0?d:S(st)):(ut=S(k),Tt=ut+f,mt=q===-1/0?0:w(q),It=st===1/0?h:w(st)),ut=Math.max(0,ut),mt=Math.max(0,mt),Tt=Math.min(d,Tt),It=Math.min(h,It),Tt>ut&&It>mt?[ut,mt,Tt-ut,It-mt]:null}let L=parseFloat(Oe("--veil"))||.76,O=document.createElement("canvas");O.width=d,O.height=h;let Y=O.getContext("2d");Y.fillStyle=sl(ve(Oe("--soft-black")),L),Y.fillRect(0,0,d,h);let F=Math.min(1250,700+v*9)*(.97+M()*.06),H=Math.max(3,Math.min(6,Math.floor(y*.14))),W=k=>({at:Math.floor(M()*3),L2:2+Math.floor(M()*4),dy2:k===0?M()<.5?-1:1:M()<.35?-2*Math.sign(k):-Math.sign(k),delay:20+M()*40});function z(k){let q=[],st=0,ut=0,Tt=M()<.5?-1:1;for(;st<k+8;){let mt=2+Math.floor(M()*7),It=M(),Ct=It<.26?0:It<.8?1:2;M()<.62&&(Tt=-Tt),ut>=H?Tt=-1:ut<=-H&&(Tt=1);let bt=Tt*Ct;ut+=bt*mt,st+=mt,q.push({L:mt,dy:bt,gap:M()<.14?120+M()*90:28+M()*55,sweep:7+M()*8,split:M()<.3,micro:30+M()*70,br:M()<.3?W(bt):null})}return q}function et(k){return k.map(q=>{let st={...q};return M()<.14&&(st.L=Math.max(2,q.L+(M()<.5?-1:1))),M()<.07&&(st.dy=q.dy===0?M()<.5?-1:1:M()<.5?0:q.dy),st.gap=q.gap*(.82+M()*.36),st.micro=q.micro*(.8+M()*.4),st.sweep=q.sweep*(.85+M()*.3),st.br=q.br?M()<.72?{...q.br,L2:Math.max(2,q.br.L2+(M()<.3?1:0)),delay:q.br.delay*(.7+M()*.6)}:null:M()<.06?W(st.dy):null,st})}function J(k,q){let st=[{lo:0,hi:0,t:0}],ut=[],Tt=0,mt=0,It=0,Ct=(Ft,_t)=>_t>0?[Ft+1,Ft+_t]:_t<0?[Ft+_t,Ft-1]:[Ft,Ft];for(let Ft of k){if(Tt>=q)break;let _t=Ft.dy,Xt=Ft.L;_t!==0&&((_t>0?H-mt:H+mt)<Math.abs(_t)&&(_t=-_t),Xt=Math.max(1,Math.min(Xt,Math.floor((_t>0?H-mt:H+mt)/Math.abs(_t)))));let ae=Ft.split?Math.min(2,Xt-1):Xt,ne=It+Ft.gap;for(let ge=0;ge<Xt&&Tt<q;ge++){ge>0&&(ne+=ge===ae?Ft.micro:Ft.sweep);let ke=mt;Tt++,mt+=_t;let[Ce,Re]=Ct(ke,_t);st[Tt]={lo:Ce,hi:Re,t:ne};for(let pe=Ce;pe<=Re;pe++)ut.push({a:Tt,y:pe,t:ne+(_t>=0?pe-Ce:Re-pe)*3,br:0});if(Ft.br&&Ft.br.at===ge){let pe=mt,nn=ne+Ft.br.delay;for(let De=1;De<=Ft.br.L2&&Tt+De<=q;De++){let mn=pe;pe+=Ft.br.dy2;let[On,Je]=Ct(mn,Ft.br.dy2);for(let Ye=On;Ye<=Je;Ye++)ut.push({a:Tt+De,y:Ye,t:nn+De*16+Math.abs(Ye-mn)*4,br:1})}}}It=ne}let bt=F/(st[q]?st[q].t:F);return st.forEach(Ft=>{Ft.t*=bt}),ut.forEach(Ft=>{Ft.t*=bt}),{col:st,cells:ut}}let D=v+1,rt=z(D),it=et(rt),ft=J(rt,D),G=J(it,D),xt=new Int16Array(b),dt=new Int16Array(b),Nt=new Float32Array(b);for(let k=0;k<b;k++){let q=k-v,st=Math.abs(q),ut=(q<0?ft:G).col[st]||{lo:0,hi:0,t:F};xt[k]=ut.lo,dt[k]=ut.hi,Nt[k]=ut.t}let Rt=[];ft.cells.forEach(k=>Rt.push({i:v-k.a,u:-k.a,y:k.y,t:k.t,br:k.br})),G.cells.forEach(k=>Rt.push({i:v+k.a,u:k.a,y:k.y,t:k.t,br:k.br})),Rt.push({i:v,u:0,y:0,t:0,br:0}),Rt.forEach((k,q)=>{k.n=q});let Gt=3700+M()*700,$t=Gt,zt=$t-150,E=new Float32Array(b);for(let k=0;k<b;k++)E[k]=Nt[k]+KC+(mi(k*7+A)-.5)*70;let R=new Int16Array(v+4),$=[1],lt=[0],vt=[0],B=[1];{let k=1,q=1;for(R[0]=0;q<v+4;){let st=[1,2,2,3,4,5][Math.floor(M()*6)],ut=[1,1,2,2,3,4][Math.floor(M()*6)];$[k]=ut,lt[k]=Math.floor(M()*ut),vt[k]=0,B[k]=0;for(let Tt=0;Tt<st&&q<v+4;Tt++,q++)R[q]=k,vt[k]+=q,B[k]++;k++}}let ht=vt.map((k,q)=>Math.round(k/B[q])),at=(k,q,st,ut)=>{let Tt=.55*(QC(k*.9+q*.45,A+st*53)*2-1)+.45*(mi(k*131+q*17+st*7919+A)*2-1),mt=mi(k*977+q*31+st*13+ut*4001+5)*2-1;return Tt*.88+mt*.12},wt=new Array(b),gt=new Array(b);for(let k=0;k<b;k++){let q=k-v,st=Math.abs(q),ut=q<0?0:1,Tt=R[st],mt=v+(q<0?-1:1)*Math.min(v,ht[Tt]),It=Tt===0?E[k]:E[mt],Ct=(zt-It)/(1+e1),bt=(Ft,_t)=>{let Xt=new Float32Array(Ft+1);Xt[0]=E[k];for(let ae=1;ae<=Ft;ae++){let ne=$[Tt],ge=Math.floor((ae+lt[Tt])/ne),ke=Math.max(1,ge*ne-lt[Tt]+ne/2),Ce=Math.min(1,ke/y),Re=It+Ct*Math.pow(Ce,jC)+e1*Ct*at(Tt,ge,_t,ut);Xt[ae]=Math.min(zt,Math.max(Re,Xt[ae-1],E[k]+40))}return Xt};wt[k]=bt(Math.max(0,xt[k]+y),0),gt[k]=bt(Math.max(0,y-dt[k]),1)}let X=new Uint8Array(b),nt=new Int16Array(b),U=new Int16Array(b),Ot=new Int16Array(b),tt=new Int16Array(b),Mt=new Int16Array(b).fill(-1),ct=new Int16Array(b).fill(-1),Yt=0;function Vt(k){k<Yt&&(nt.fill(0),U.fill(0),Mt.fill(-1),ct.fill(-1)),Yt=k;for(let q=0;q<b;q++){if(X[q]=k>=E[q]?1:0,!X[q]){Ot[q]=tt[q]=-1;continue}let st=wt[q],ut=gt[q];for(;nt[q]<st.length-1&&st[nt[q]+1]<=k;)nt[q]++;for(;U[q]<ut.length-1&&ut[U[q]+1]<=k;)U[q]++;Ot[q]=nt[q],tt[q]=U[q]}for(let[q,st]of[[Ot,Mt],[tt,ct]])for(let ut=0;ut<b;ut++){if(q[ut]<0)continue;let Tt=ut>0?q[ut-1]:q[ut],mt=ut<b-1?q[ut+1]:q[ut],It=Math.min(q[ut],Math.max(Tt,mt)+4);It=Math.max(It,Math.min(Tt,mt)-4),It>st[ut]&&(st[ut]=It)}}let Ht={red:_n(ve(ja.red)),orange:_n(ve(ja.orange)),white:_n(ve(ja.white))},N=ve(ja.white),C=ve(ja.orange),ot=ve(ja.red),K=(k,q,st,ut)=>{let Tt=.25+.75*n1(st/400),mt=Math.floor(ut/z0+mi(q*5+3)*4),It=(k+(mi(q*3+17)*2-1)*.9+(mi(q*13+mt*977)-.5)*ZC)/Tt;return It<dd.white?Ht.white:It<dd.orange?Ht.orange:It<dd.red?Ht.red:It<dd.red+2.6&&mi(q*17+Math.floor(ut/170)*331)<JC?mi(q*19+5)<.3?Ht.orange:Ht.red:null},pt=(k,q,st)=>{let ut=Math.floor(st/z0+mi(q.n*5+1)*4),Tt=n1((k-70)/260);return k>330&&mi(q.n*11+ut*313)<.2&&(Tt*=.2),_n(tR(N,C,Tt*(q.br?1:.85)+(q.br,0)))},Pt=document.createElement("canvas");Pt.id="rift",Pt.width=d,Pt.height=h,Pt.setAttribute("aria-hidden","true");let Dt=Pt.getContext("2d");Dt.imageSmoothingEnabled=!1;let j=(k,q)=>{k&&(Dt.fillStyle=q,Dt.fillRect(k[0],k[1],k[2],k[3]))},St=k=>{k&&Dt.drawImage(O,k[0],k[1],k[2],k[3],k[0],k[1],k[2],k[3])};function Bt(k){Dt.clearRect(0,0,d,h);for(let st=0;st<b;st++){let ut=st-v;if(!X[st]){St(T(ut,-1/0,1/0));continue}let Tt=xt[st]-Mt[st],mt=dt[st]+ct[st];St(T(ut,-1/0,Tt)),St(T(ut,mt+1,1/0))}for(let st=0;st<b;st++){if(!X[st])continue;let ut=st-v,Tt=xt[st]-Mt[st],mt=dt[st]+ct[st],It=k-E[st],Ct=2*y+1;for(let bt=0;bt<11;bt++){let Ft=Tt-1-bt;if(Ft<-y-1)break;if(Ft>y+1)continue;let _t=K(bt,st*Ct+Ft+y,It,k);_t&&j(T(ut,Ft,Ft+1),_t)}for(let bt=0;bt<11;bt++){let Ft=mt+1+bt;if(Ft>y+1)break;if(Ft<-y-1)continue;let _t=K(bt,st*Ct+Ft+y,It,k);_t&&j(T(ut,Ft,Ft+1),_t)}}let q=st=>st.t<=k&&!(X[st.i]&&st.y>=xt[st.i]-Mt[st.i]&&st.y<=dt[st.i]+ct[st.i]);for(let st of Rt){if(!q(st)||st.br||k-st.t<50)continue;let Tt=Math.floor(k/z0+mi(st.n*7+2)*4);for(let mt of[-1,1]){let It=mi(st.n*23+(mt+2)*101+Tt*53);if(It>.22)continue;let Ct=st.y+mt;X[st.i]&&Ct>=xt[st.i]-Mt[st.i]&&Ct<=dt[st.i]+ct[st.i]||j(T(st.u,Ct,Ct+1),It<.07?Ht.orange:Ht.red)}}for(let st of Rt)q(st)&&j(T(st.u,st.y,st.y+1),pt(k-st.t,st,k));if(k<220){let st=1-k/220,ut=[[-1,0],[1,0],[0,-1],[0,1]];for(let[Tt,mt]of ut)mi(Tt*5+mt*11+Math.floor(k/40))<st*1.1&&j(T(Tt,mt,mt+1),Ht.orange)}}let V=()=>{if(n&&n(Y,u),Vt(0),Bt(0),document.body.append(Pt),s.style.display="none",i&&i(),t!=null){let q=t<=1?t*$t:t;Vt(q),Bt(q),window.__riftTotal=$t,window.__riftInfo={seed:m,TC:Math.round(F),TOTAL:Math.round(Gt),NU:v,NV:y,cols:p*2+1,rows:x*2+1,vert:a};return}let k=performance.now();(function q(st){let ut=st-k;if(Vt(ut),Bt(ut),ut<$t){requestAnimationFrame(q);return}Pt.remove(),s.remove(),r()})(k)};e?e.then(V):V()})}var pd=64,o1=96,jn=o1/2,r1=17,s1=.4,eR=Math.PI*2/9,nR='a[href], button, [role="button"], [data-cursor], summary',iR="p, h1, h2, h3, h4, li, dd, dt, time, .pn-desc, .f-desc, .deck-lead";function a1(){let i=kt("#orb"),t=kt("canvas",i),e=kt(".orb-label",i),n=Math.min(window.devicePixelRatio||1,2);t.width=t.height=Math.round(o1*n);let r=t.getContext("2d"),s=bs(11),o=Array.from({length:pd},(m,M)=>{let A=1-(M+.5)*2/pd,T=Math.sqrt(1-A*A),L=M*2.399963;return{ux:Math.cos(L)*T,uy:A,uz:Math.sin(L)*T,x:jn,y:jn,vx:0,vy:0,z:0,c:M%11===0?3:M%7===0?2:0,alpha:1,sz:2,ph:s()*6.28}}),a=[ve(Oe("--ink")),ve(Oe("--ink-dim")),ve(Oe("--red")),ve(Oe("--orange"))].map(_n),l="globe",c=0,u=0,d=0,h=!1,f=!1,p={x:-200,y:-200},x=Math.sin(s1),g=Math.cos(s1),_=typeof i.showPopover=="function",S=()=>{try{i.matches(":popover-open")&&i.hidePopover(),i.showPopover()}catch{}};if(_){Pe.classList.add("orb-top"),S();let m=new MutationObserver(()=>S());document.querySelectorAll("dialog").forEach(M=>m.observe(M,{attributes:!0,attributeFilter:["open"]}))}function w(){let m=ni.matches&&!yi.matches;m!==h&&(h=m,Pe.classList.toggle("has-orb",m))}w(),ni.addEventListener("change",w),yi.addEventListener("change",w),addEventListener("pointermove",m=>{if(m.pointerType!=="mouse"){f=!1;return}p.x=m.clientX,p.y=m.clientY,f=!0,i.style.transform=`translate3d(${Math.round(p.x-jn)}px, ${Math.round(p.y-jn)}px, 0)`,i.classList.toggle("flip",p.x>innerWidth-150)},{passive:!0}),Pe.addEventListener("pointerleave",()=>{f=!1}),addEventListener("pointerdown",m=>{m.pointerType!=="mouse"||!re()||o.forEach(M=>{let A=M.x-jn,T=M.y-jn,O=(Math.hypot(A,T)||1)<2?Math.random()*6.283:Math.atan2(T,A),Y=170+Math.random()*190;M.vx+=Math.cos(O)*Y,M.vy+=Math.sin(O)*Y})},{passive:!0});function v(m,M){l=m,i.classList.toggle("has-label",m==="ring"&&!!M),m==="ring"&&(e.textContent=M||"")}function y(m){if(!(m instanceof Element))return;let M=m.closest(nR);if(M&&M.classList.contains("stage")&&m.closest(".panel")&&(M=m.closest(".panel a[href], .panel button")),M&&!M.hasAttribute("disabled")&&M.getAttribute("aria-disabled")!=="true"){v("ring",M.dataset.cursor||(M.tagName==="A"?"Go":"Press"));return}if(m.matches("dialog[open]")){v("ring","Close");return}if(m.closest(iR)){v("text");return}v("globe")}document.addEventListener("pointerover",m=>{m.pointerType==="mouse"&&y(m.target)});let b=()=>requestAnimationFrame(()=>{f&&y(document.elementFromPoint(p.x,p.y))});document.querySelectorAll("dialog").forEach(m=>new MutationObserver(b).observe(m,{attributes:!0,attributeFilter:["open"]})),hn.add(m=>{if(!h)return;let M=f&&te.inside;if(i.style.opacity=M?"1":"0",!M)return;let A=re();u+=((A?1:0)-u)*Math.min(1,m*3),c+=eR*m*u,d+=m*u;let T=Math.cos(c),L=Math.sin(c),O=210,Y=12.5;for(let W=0;W<pd;W++){let z=o[W],et,J,D=1,rt=2,it=0,ft=z.ux*T+z.uz*L,G=-z.ux*L+z.uz*T,xt=z.uy,dt=ft*g-xt*x,Nt=ft*x+xt*g;if(it=G,l==="ring"){let Gt=W/pd*Math.PI*2+d*.5;et=jn+Math.cos(Gt)*22,J=jn+Math.sin(Gt)*22,it=1,rt=2}else if(l==="text")if(W<9){let Gt=W/9*6.283+d*1.4;et=jn+Math.cos(Gt)*5.5,J=jn+Math.sin(Gt)*5.5,rt=2,it=1}else et=jn,J=jn,D=0;else et=jn+dt*r1,J=jn+Nt*r1,rt=it>.05?3:2,D=.3+.7*(.5+.5*it);z.vx+=(et-z.x)*O*m,z.vy+=(J-z.y)*O*m;let Rt=Math.exp(-Y*m);z.vx*=Rt,z.vy*=Rt,z.x+=z.vx*m,z.y+=z.vy*m,z.alpha+=(D-z.alpha)*Math.min(1,m*14),z.sz=rt,z.z=it}r.clearRect(0,0,t.width,t.height);let F=o.slice().sort((W,z)=>W.z-z.z);for(let W of F){if(W.alpha<.03)continue;r.globalAlpha=Math.min(1,W.alpha),r.fillStyle=W.z<-.05&&W.c===0?a[1]:a[W.c];let z=Math.max(2,Math.round(W.sz*n));r.fillRect(Math.round(W.x*n-z/2),Math.round(W.y*n-z/2),z,z)}r.globalAlpha=1,r.fillStyle=a[0];let H=Math.max(2,Math.round(2*n));r.fillRect(Math.round(jn*n-H/2),Math.round(jn*n-H/2),H,H)})}var l1=" .:-=+*#%@",Wr=9,so=16,md={n:0,ms:0},Fc={front:16,other:12};function c1(i){let t=(h,f)=>{let p=Math.imul(h,374761393)+Math.imul(f,668265263);return p=Math.imul(p^p>>>13,1274126177),((p^p>>>16)>>>0)/4294967296},e=(h,f)=>{let p=Math.floor(h),x=Math.floor(f),g=h-p,_=f-x,S=g*g*(3-2*g),w=_*_*(3-2*_);return(t(p,x)*(1-S)+t(p+1,x)*S)*(1-w)+(t(p,x+1)*(1-S)+t(p+1,x+1)*S)*w},n={};n={ink:_n(ve(Oe("--ink"))),dim:_n(ve(Oe("--ink-mute"))),red:_n(ve(Oe("--red"))),orange:_n(ve(Oe("--orange")))};let s={},o=h=>{if(s[h])return s[h];let f=Math.min(window.devicePixelRatio||1,2),p=document.createElement("canvas");p.width=Math.round(Wr*f)*l1.length,p.height=Math.round(so*f);let x=p.getContext("2d");return x.fillStyle=h,x.font=`500 ${Math.round(13*f)}px "JetBrains Mono", ui-monospace, monospace`,x.textBaseline="alphabetic",x.textAlign="center",[...l1].forEach((g,_)=>{g!==" "&&x.fillText(g,Math.round(Wr*f)*_+Math.round(Wr*f)/2,Math.round(12*f))}),s[h]={c:p,w:Math.round(Wr*f),h:Math.round(so*f)},s[h]},a=i.map((h,f)=>({cv:h,g:h.getContext("2d"),label:h.dataset.n,cols:0,rows:0,mask:null,visible:!1,dirty:!0,dpr:1,rev:1,front:!1,acc:f/i.length/Fc.other}));function l(h){let f={width:h.cv.clientWidth,height:h.cv.clientHeight};if(f.width<10)return!1;let p=Math.min(window.devicePixelRatio||1,2);h.dpr=p,h.cv.width=Math.round(f.width*p),h.cv.height=Math.round(f.height*p),h.cols=Math.floor(f.width/Wr),h.rows=Math.floor(f.height/so),h.ox=Math.round((f.width-h.cols*Wr)/2),h.oy=Math.round((f.height-h.rows*so)/2);let x=document.createElement("canvas");x.width=h.cols*Wr,x.height=h.rows*so;let g=x.getContext("2d");g.fillStyle="rgb(255 255 255)",g.textAlign="center",g.textBaseline="middle";let _=Math.min(x.height*.98,x.width*.5);g.font=`700 ${_}px "Pixelify Sans", monospace`,g.fillText(h.label,x.width/2,x.height*.53);let S=g.getImageData(0,0,x.width,x.height).data;h.mask=new Float32Array(h.cols*h.rows);for(let w=0;w<h.rows;w++)for(let v=0;v<h.cols;v++){let y=0;for(let b=0;b<so;b+=4)for(let m=0;m<Wr;m+=3)y+=S[((w*so+b)*x.width+v*Wr+m)*4+3];h.mask[w*h.cols+v]=y/255/12}return h.dirty=!0,!0}function c(h,f){let{g:p,cols:x,rows:g,mask:_,dpr:S}=h;p.clearRect(0,0,h.cv.width,h.cv.height);let w=o(n.ink),v=o(n.dim),y=o(n.red),b=o(n.orange),m=h.rev;for(let M=0;M<g;M++)for(let A=0;A<x;A++){if(m<1&&A/x*.82+t(A+5,M+9)*.18>m)continue;let T=_[M*x+A],L=e(A*.16+f*.35,M*.24-f*.5)*.65+e(A*.4-f*.6,M*.5+f*.4)*.35,O,Y=v;if(T>.12){let F=Math.min(1,T*(.55+L*.75)+.1);O=Math.min(9,Math.max(1,Math.floor(F*9.99))),Y=T>.8?O>7?y:O>5?b:w:L>.62?b:y,T<.45&&L<.4&&(Y=v)}else{let F=L+t(A,M)*.35-.2;if(F<.72)continue;O=F>.95?3:F>.82?2:1,Y=v}p.globalAlpha=T>.12?1:.55,p.drawImage(Y.c,Y.w*O,0,Y.w,Y.h,Math.round((h.ox+A*Wr)*S),Math.round((h.oy+M*so)*S),Y.w,Y.h)}p.globalAlpha=1}a.forEach((h,f)=>{Ss(h.cv.closest(".slot"),p=>{h.visible=p,p&&!h.mask&&l(h)})}),addEventListener("resize",()=>a.forEach(h=>{h.mask=null,h.visible&&l(h)})),document.fonts.ready.then(()=>a.forEach(h=>{h.mask=null,h.visible&&l(h)}));let u=0,d=()=>{if(u>=a.length)return;let h=a[u++];h.mask||l(h),window.requestIdleCallback?requestIdleCallback(d,{timeout:800}):setTimeout(d,80)};return document.fonts.ready.then(()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(d,{timeout:2500}):d(),3e3)),hn.add((h,f)=>{let p=re();a.forEach(x=>{if(x.acc+=h,!(p&&x.acc<1/(x.front?Fc.front:Fc.other))){if(!x.visible||x.hold){x.acc=0;return}if(!(!x.mask&&!l(x))&&(x.acc=0,p||x.dirty||x.rev<1)){let g=performance.now();c(x,p?f:3.2),x.dirty=!1,md.n++,md.ms+=performance.now()-g}}})}),a}var h1=new Set,u1=!1,rR=()=>ni.matches&&re();function sR(i){let t=1-Math.exp(-13*i);h1.forEach(e=>{let n=e.fast?1-Math.exp(-42*i):t;e.rx+=(e.tx-e.rx)*n,e.ry+=(e.ty-e.ry)*n;let r=Math.abs(e.rx-e.tx)>.02||Math.abs(e.ry-e.ty)>.02;(r||e.live)&&(e.el.style.setProperty("--rx",`${e.rx.toFixed(2)}deg`),e.el.style.setProperty("--ry",`${e.ry.toFixed(2)}deg`),!r&&!e.hover?(e.live=!1,e.el.classList.remove("tilting"),e.el.style.removeProperty("--rx"),e.el.style.removeProperty("--ry")):e.live=!0)})}function f1(i,{max:t=8,still:e="",manual:n=!1}={}){u1||(u1=!0,hn.add(sR));let r={el:i,rx:0,ry:0,tx:0,ty:0,hover:!1,live:!1,off:n,fast:!1};h1.add(r),i.addEventListener("pointermove",o=>{if(r.off||o.pointerType!=="mouse"||!rR())return;if(e&&o.target.closest&&o.target.closest(e)){r.hover=!0;return}let a=i.getBoundingClientRect(),l=(o.clientX-a.left)/a.width,c=(o.clientY-a.top)/a.height;r.hover=!0,r.tx=(.5-c)*2*t,r.ty=(l-.5)*2*t,r.live=!0,i.style.setProperty("--gx",`${(l*100).toFixed(1)}%`),i.style.setProperty("--gy",`${(c*100).toFixed(1)}%`),i.classList.add("tilting")}),i.addEventListener("pointerleave",()=>{r.hover=!1,r.tx=0,r.ty=0});let s=()=>{r.hover=!1,r.tx=r.ty=r.rx=r.ry=0,r.live=!1,r.fast=!1,i.classList.remove("tilting"),i.style.removeProperty("--rx"),i.style.removeProperty("--ry")};return{reset:s,enable(){r.off=!1},release(){return r.off=!0,r.hover=!1,r.tx=r.ty=0,r.fast=!0,new Promise(o=>{let a=performance.now();(function l(){Math.abs(r.rx)<.05&&Math.abs(r.ry)<.05||performance.now()-a>200?(s(),o()):requestAnimationFrame(l)})()})},get tilt(){return[r.rx,r.ry]}}}var d1={wide:["assets/preview-loop.webm","assets/preview-poster.jpg"],tall:["assets/preview-loop-m.webm","assets/preview-poster-m.jpg"]};function p1(i){let t=matchMedia("(max-width: 560px)"),e=document.createElement("video");e.className="dz",e.muted=!0,e.loop=!0,e.playsInline=!0,e.preload="auto",e.tabIndex=-1,e.disablePictureInPicture=!0,e.setAttribute("aria-hidden","true"),e.setAttribute("muted",""),e.setAttribute("playsinline",""),i.append(e);let n=!1,r=!1,s=!1,o=()=>n&&!r&&s&&re()&&!document.hidden;function a(){if(!re()){e.paused||e.pause(),e.currentTime>.01&&(e.currentTime=0);return}if(o()){if(e.paused){let u=e.play();u&&u.catch&&u.catch(()=>{})}}else e.paused||e.pause()}let l=()=>{let[u,d]=t.matches?d1.tall:d1.wide;e.src.endsWith(u)||(s=!1,e.poster=d,e.src=u,e.load())};t.addEventListener("change",l),e.addEventListener("loadeddata",()=>{s=!0,a()}),ys("piloo:motion",a),yi.addEventListener("change",a),document.addEventListener("visibilitychange",a),Ss(i,u=>{n=u,a()},{rootMargin:"80px"}),l();let c={hold(u){u!==r&&(r=u,a())}};return window.__p3d&&(window.__p3d.preview={video:e,hold:c.hold,get state(){return{playing:!e.paused,ready:s,vis:n,held:r,want:o(),t:e.currentTime,src:e.currentSrc.split("/").pop()}}}),c}var G0=10,Oc=i=>String(i).padStart(2,"0");var QD=180/Math.PI;var vs={R:2,ZB:.35,FLIP:1,D0:.4,D1:.34},oR=i=>i<=1?vs.D0*i:vs.D0+(vs.D1-vs.D0)*(1-Math.exp(-(i-1)*1.1)),Qn={PRM:vs,loop:!0,enterN:10,enterCap:5,step:i=>Math.round(vs.R*i*2*Math.PI/G0),place(i,t){let e=Math.abs(i),n=i*360/G0,r=Math.round(vs.R*t),s=Math.abs(n)>90,o=Math.min(e,1),a=Math.round(vs.ZB*t*o*o*(3-2*o));return{t:i===0?"none":`translateZ(${-r-a}px) rotateY(${n.toFixed(3)}deg) translateZ(${r}px)${s&&vs.FLIP?" rotateY(180deg)":""}`,dim:oR(e),z:100+Math.round(Math.cos(n*Math.PI/180)*60),far:!1,back:s}}},m1=new URLSearchParams(location.search).has("debug"),Ho={name:"Piloo",version:"v1.0.0",url:"https://piloo.site",host:"piloo.site"};function aR(i){let t=document.createDocumentFragment();for(let e=1;e<=G0;e++){let n=document.createElement("li");n.className="slot",n.dataset.i=String(e-1),n.setAttribute("role","group"),n.setAttribute("aria-roledescription","slide"),e===1?n.innerHTML=`
      <a class="card live" id="card-1" href="${Ho.url}" target="_blank" rel="noopener noreferrer" draggable="false" data-cursor="Go" aria-label="${Ho.name}, opens ${Ho.host} in a new tab">
        <span class="bar"><span class="no">${Oc(e)}</span><span class="ttl"><span class="p-name">${Ho.name}</span></span><span class="fill"></span><span class="tag p-host">${Ho.host}</span></span>
        <span class="slotfield pv" data-preview></span>
        <span class="glare"></span>
      </a>`:n.innerHTML=`
      <div class="card empty" data-n="${Oc(e)}">
        <div class="bar"><span class="no">${Oc(e)}</span><span>Empty slot</span><span class="fill"></span><span class="tag">--</span></div>
        <div class="slotfield"><canvas aria-hidden="true" data-n="${Oc(e)}"></canvas></div>
        <span class="glare"></span>
      </div>`,t.append(n)}i.append(t)}function g1(){let i=kt("#stage"),t=kt("#reel"),e=kt("#track");aR(e);let n=oe(".slot",e),r=n.length,s=kt("#car-cur"),o=kt("#lv-bar");o.innerHTML=Array.from({length:r},()=>"<i></i>").join("");let a=oe("i",o),l=c1(oe("canvas[data-n]",e)),c=[];l.forEach(E=>{c[+E.cv.closest(".slot").dataset.i]=E});let u=Qn.loop?3*r:r,d=Qn.loop?r:0,h=Array.from({length:u},()=>{let E=document.createElement("span");return E.className="snap",E.setAttribute("aria-hidden","true"),t.append(E),E}),f=[];oe(".card",e).forEach(E=>{f[+E.closest(".slot").dataset.i]=f1(E,{max:6,manual:!0})});let p=1,x=1,g=0,_=!1,S=(E,R)=>(E%R+R)%R,w=E=>E-r*Math.round(E/r),v=()=>{_=!re();let E=p>1?i.scrollLeft/p:d;x=n[0].offsetWidth,g=parseFloat(getComputedStyle(e).columnGap)||0,e.style.setProperty("--x0",`${Math.round((i.clientWidth-x)/2)}px`);let R=_?Math.round(x+g):Qn.step(x),$=i.clientWidth+(u-1)*R;(R!==p||t.style.width!==`${$}px`)&&(p=R,t.style.width=`${$}px`,h.forEach((lt,vt)=>{lt.style.left=`${vt*p}px`}),i.scrollLeft=E*p)},y=()=>i.scrollLeft/p,b=()=>Qn.loop?S(Math.round(y()),r):we(Math.round(y()),0,r-1),m=null,M=(E,R=!0)=>{v(),m=we(E,0,u-1),i.scrollTo({left:m*p,behavior:R&&re()?"smooth":"auto"})},A=(E,R=!0)=>{v();let $=m!==null?m:Math.round(y());M(Qn.loop?$+w(E-S($,r)):E,R)},T=E=>{v(),M((m!==null?m:Math.round(y()))+E)},L=E=>({t:E===0?"none":`translateX(${Math.round(E*p)}px)`,dim:.46*Math.min(Math.abs(E),1),z:100-Math.round(Math.abs(E)*10),far:Math.abs(E)>2}),O=NaN,Y=null,F=-1,H=-1,W=null,z=kt("#card-1"),et={n:0,ms:0,max:0};function J(E){if(!m1){D(E);return}let R=performance.now();D(E);let $=performance.now()-R;et.n++,et.ms+=$,et.max=Math.max(et.max,$)}function D(E){let R=y();if(!E&&R===O&&_===Y)return;O=R,Y=_;let $=Qn.loop?R-d:R;n.forEach((ht,at)=>{let wt=at-$;Qn.loop&&(wt=w(wt)),Math.abs(wt)<.002&&(wt=0);let gt=_?L(wt):Qn.place(wt,x);ht._d=wt,ht._t!==gt.t&&(ht.style.transform=gt.t,ht._t=gt.t),ht.style.setProperty("--dim",gt.dim.toFixed(3)),ht.style.zIndex=gt.z,ht._far!==gt.far&&(ht._far=gt.far,ht.classList.toggle("far",gt.far)),ht._back!==!!gt.back&&(ht._back=!!gt.back,ht.classList.toggle("back",ht._back));let X=Math.abs(wt)<.5?ht.firstElementChild===z?"Go":"":"Press";if(ht._lab!==X){ht._lab=X;let nt=ht.firstElementChild;X?nt.dataset.cursor=X:delete nt.dataset.cursor}c[at]&&(c[at].front=wt===0),ht._hold!==gt.far&&(ht._hold=gt.far,c[at]&&(c[at].hold=gt.far),ht.firstElementChild===z&&W&&W.hold(gt.far))});let lt=b();if(s.textContent=Oc(lt+1),lt!==H){let ht=H<0;H=lt,!ht&&z&&lt===0&&rl("piloo:front",{name:Ho.name,version:Ho.version})}a.forEach((ht,at)=>{ht.classList.toggle("on",at<lt),ht.classList.toggle("cur",at===lt)});let vt=Math.abs(R-Math.round(R))<.03?lt:-1,B=_?-1:vt;B!==F&&(F>=0&&f[F]&&f[F].release(),B>=0&&f[B]&&f[B].enable(),F=B)}n.forEach((E,R)=>E.setAttribute("aria-label",`${R+1} ${We.car.slide} ${r}`));let rt=0,it=!1,ft=null,G=null,xt=!1,dt=()=>{if(!Qn.loop||ft||G||it)return;if(Math.abs(y()-Math.round(y()))>.02){rt=setTimeout(dt,140);return}let E=Math.round(y()),R=E<r?r:E>=2*r?-r:0;R&&(i.scrollLeft+=R*p,J(!0))},Nt=0;i.addEventListener("scroll",()=>{m!==null&&Math.abs(y()-m)<.01&&(m=null),Nt||(Nt=requestAnimationFrame(()=>{Nt=0,J()})),Qn.loop&&(clearTimeout(rt),rt=setTimeout(dt,140))},{passive:!0}),i.addEventListener("touchstart",()=>{it=!0,m=null},{passive:!0}),i.addEventListener("wheel",()=>{m=null},{passive:!0}),i.addEventListener("touchend",()=>{it=!1},{passive:!0}),i.addEventListener("touchcancel",()=>{it=!1},{passive:!0}),i.addEventListener("keydown",E=>{E.target===i&&(E.key==="ArrowRight"?(E.preventDefault(),T(1)):E.key==="ArrowLeft"?(E.preventDefault(),T(-1)):E.key==="Home"?(E.preventDefault(),A(0)):E.key==="End"&&(E.preventDefault(),A(r-1)))}),z&&z.addEventListener("keydown",E=>{E.key==="ArrowRight"?(E.preventDefault(),T(1),i.focus({preventScroll:!0})):E.key==="ArrowLeft"?(E.preventDefault(),T(-1),i.focus({preventScroll:!0})):E.key==="Home"?(E.preventDefault(),A(0),i.focus({preventScroll:!0})):E.key==="End"&&(E.preventDefault(),A(r-1),i.focus({preventScroll:!0}))});let Rt=!1;e.addEventListener("pointerdown",E=>{let R=E.target.closest(".slot");Rt=!!R&&+R.dataset.i!==b()},!0),e.addEventListener("click",E=>{let R=E.target.closest(".slot"),$=Rt;Rt=!1,!(!R||!$||E.detail===0)&&(E.preventDefault(),A(+R.dataset.i))}),e.addEventListener("focusin",E=>{let R=E.target.closest(".slot");R&&A(+R.dataset.i,!1)}),i.addEventListener("pointerdown",E=>{E.pointerType!=="mouse"||E.button!==0||(G=null,m=null,v(),ft={id:E.pointerId,x0:E.clientX,left0:i.scrollLeft,moved:!1,lastX:E.clientX,lastT:performance.now(),v:0})}),i.addEventListener("pointermove",E=>{if(!ft||E.pointerId!==ft.id)return;let R=E.clientX-ft.x0;if(!ft.moved){if(Math.abs(R)<6)return;ft.moved=!0,i.setPointerCapture(E.pointerId),i.classList.add("dragging")}i.scrollLeft=ft.left0-R,J();let $=performance.now(),lt=Math.max(1,$-ft.lastT);ft.v=ft.v*.7+(E.clientX-ft.lastX)/lt*1e3*.3,ft.lastX=E.clientX,ft.lastT=$});let Gt=E=>{if(!ft||E.pointerId!==ft.id)return;let R=ft;if(ft=null,!R.moved)return;xt=!0,setTimeout(()=>{xt=!1},0);try{i.releasePointerCapture(E.pointerId)}catch{}let $=-R.v,lt=i.scrollLeft+$*.22,vt=we(Math.round(lt/p),0,u-1)*p;G={x:i.scrollLeft,v:$,target:vt},re()||(i.scrollLeft=vt,G=null,i.classList.remove("dragging"),J(),Qn.loop&&(clearTimeout(rt),rt=setTimeout(dt,140)))};i.addEventListener("pointerup",Gt),i.addEventListener("pointercancel",Gt),i.addEventListener("click",E=>{xt&&(E.stopPropagation(),E.preventDefault())},!0),hn.add(E=>{if(!G)return;let R=190,$=2*Math.sqrt(R);for(let lt=0;lt<2;lt++){let vt=E/2;G.v+=(-R*(G.x-G.target)-$*G.v)*vt,G.x+=G.v*vt}i.scrollLeft=G.x,J(),Math.abs(G.x-G.target)<.4&&Math.abs(G.v)<6&&(i.scrollLeft=G.target,G=null,i.classList.remove("dragging"),J(),Qn.loop&&(clearTimeout(rt),rt=setTimeout(dt,140)))});let $t=()=>{v(),J(!0)},zt=(E,R=0)=>{v();let $=Math.round(y()),lt=Qn.loop?$+w(E-S($,r)):E;R&&(i.style.scrollSnapType="none",i.classList.add("dragging")),i.scrollLeft=(lt+R)*p,J(!0)};return addEventListener("resize",$t),ys("piloo:motion",$t),yi.addEventListener("change",$t),document.fonts.ready.then($t),v(),i.scrollLeft=d*p,J(!0),oe(".card.empty",e).forEach(E=>E.setAttribute("aria-label",`${We.car.slot} ${E.dataset.n}, ${We.car.empty}`)),m1&&(window.__p3d={FORM:Qn,relayout:$t,update:J,measure:v,PERF:et,ART_PERF:md,RATE:Fc,arts:l,slots:n}),z&&(W=p1(kt(".pv",z)),n[0]._far&&W.hold(!0)),{relayout:$t,goTo:A,pose:zt,arts:l,enterN:Qn.enterN||5,enterCap:Qn.enterCap||99,get step(){return p},get pos(){return y()},order(){return n.map((E,R)=>R).filter(E=>!n[E]._far).sort((E,R)=>Math.abs(n[E]._d)-Math.abs(n[R]._d))}}}var gd=4,_d=(i,t)=>{let e=Math.imul(i,374761393)+Math.imul(t,668265263);return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296},_1=(i,t)=>{let e=Math.floor(i),n=Math.floor(t),r=i-e,s=t-n,o=r*r*(3-2*r),a=s*s*(3-2*s);return(_d(e,n)*(1-o)+_d(e+1,n)*o)*(1-a)+(_d(e,n+1)*(1-o)+_d(e+1,n+1)*o)*a};function x1(){let i=kt("#deck"),t=kt("#deck-dither"),e=kt("#deck-wrap"),n=t.getContext("2d"),r=0,s=0,o=0,a=0,l=null,c=!1,u=!0,d=!1,h=ve(Oe("--dither-a")).map(S=>Math.round(S*255)),f=ve(Oe("--dither-b")).map(S=>Math.round(S*255)),p={x:-999,y:-999,a:0};function x(){let S=i.getBoundingClientRect();r=S.width,s=S.height,o=Math.ceil(r/gd),a=Math.ceil(s/gd),t.width=o,t.height=a,l=new ImageData(o,a),u=!0}function g(S){let w=l.data,v=p.x/gd,y=p.y/gd;for(let b=0;b<a;b++){let m=b/a,M=Math.pow(we((m-.36)/.64,0,1),1.1)*.8;for(let A=0;A<o;A++){let T=_1(A*.045+S*.07,b*.06-S*.05)*.65+_1(A*.12-S*.11,b*.14+S*.08)*.35,L=M*(.35+1*T),O=A-v,Y=b-y,F=O*O+Y*Y;p.a>.01&&(L+=p.a*.3*Math.exp(-F/420));let H=L>ii[b&7][A&7],W=(b*o+A)*4;if(!H){w[W+3]=0;continue}let z=L>.5?f:h;w[W]=z[0],w[W+1]=z[1],w[W+2]=z[2],w[W+3]=255}}n.putImageData(l,0,0),d=!0}x(),Ss(i,S=>{c=S,S&&(u=!0)},{rootMargin:"80px"}),addEventListener("resize",x),document.fonts.ready.then(x);let _=0;hn.add((S,w)=>{if(!c||d&&e&&e.classList.contains("en-run"))return;let v=re(),y=i.getBoundingClientRect(),b=ni.matches&&te.inside&&te.type==="mouse"&&te.x>y.left-60&&te.x<y.right+60&&te.y>y.top-60&&te.y<y.bottom+60;if(v){let m=b?te.x-y.left:p.x,M=b?te.y-y.top:p.y,A=1-Math.exp(-10*S);p.x+=(m-p.x)*A,p.y+=(M-p.y)*A,p.a+=((b?1:0)-p.a)*Math.min(1,S*4),_+=S,_>=1/22&&(_=0,g(w))}else u&&(p.a=0,g(3.4),u=!1)})}var V0=9,v1=14,lR=5;function y1(){let i={};i={red:_n(ve(Oe("--red"))),orange:_n(ve(Oe("--orange"))),dim:_n(ve(Oe("--ink-mute"))),ink:_n(ve(Oe("--ink-dim")))};let e=oe(".ascii-div canvas").map((o,a)=>{let l={cv:o,g:o.getContext("2d"),visible:!1,dirty:!0,seed:a*17.3,dpr:1,rev:1,t:2.2};return l.paint=()=>r(l,l.t),l}),n=o=>{let a=o.cv.getBoundingClientRect();o.dpr=Math.min(window.devicePixelRatio||1,2),o.cv.width=Math.round(a.width*o.dpr),o.cv.height=Math.round(a.height*o.dpr),o.w=a.width,o.h=a.height,o.dirty=!0};function r(o,a){o.t=a;let{g:l,dpr:c}=o;l.clearRect(0,0,o.cv.width,o.cv.height),l.scale(c,c),l.textBaseline="alphabetic",l.textAlign="center",l.font='400 13px "JetBrains Mono", ui-monospace, monospace';let u=Math.ceil(o.w/V0)+1,d=o.h-8,h=o.seed,f=o.rev*(u+10),p=Math.min(u,Math.ceil(f));for(let x=0;x<p;x++){let g=o.rev<1?Math.min(1,Math.max(0,(f-x)/10)):1,_=x*V0+V0/2,S=2.5+1.25*Math.sin(x*.065+a*.7+h)+.95*Math.sin(x*.17-a*.5+h*2)+.55*Math.sin(x*.43+a*1.1+h*3),w=Math.max(1,Math.min(lR,Math.round(S)));for(let y=0;y<w;y++){let b=w-1-y,m=(x*7+y*13+Math.floor(a*.8))%3,M,A,T;b===0?(M="@#%"[m],A=i.red,T=.95):b===1?(M="%#*"[m],A=i.orange,T=.7):b===2?(M="*+="[m],A=i.dim,T=.55):(M="-:."[m],A=i.dim,T=.32),l.fillStyle=A,l.globalAlpha=T*g,l.fillText(M,_,d-y*v1)}let v=Math.sin(x*91.7+Math.floor(a*.6)*3.1+h);v>.82&&(l.fillStyle=i.dim,l.globalAlpha=.4*g,l.fillText(v>.93?":":".",_,d-(w+1)*v1))}l.globalAlpha=1,l.setTransform(1,0,0,1,0,0)}e.forEach(o=>{n(o),Ss(o.cv,a=>{o.visible=a,a&&(o.dirty=!0)})}),addEventListener("resize",()=>e.forEach(n)),document.fonts.ready.then(()=>e.forEach(o=>{o.dirty=!0}));let s=0;return hn.add((o,a)=>{s+=o;let l=re();l&&s<1/14||(s=0,e.forEach(c=>{c.visible&&(l||c.dirty)&&(r(c,l?a:2.2),c.dirty=!1)}))}),e}function M1(){let i=oe(".magnetic").map(t=>({el:t,x:0,y:0,tx:0,ty:0}));hn.add(t=>{let e=ni.matches&&re()&&te.inside&&te.type==="mouse";for(let n of i){if(e){let s=n.el.getBoundingClientRect(),o=s.left+s.width/2,a=s.top+s.height/2,l=te.x-o,c=te.y-a,u=Math.abs(l)<s.width/2+56&&Math.abs(c)<s.height/2+56;n.tx=u?Math.max(-12,Math.min(12,l*.26)):0,n.ty=u?Math.max(-9,Math.min(9,c*.3)):0}else n.tx=0,n.ty=0;let r=1-Math.exp(-14*t);n.x+=(n.tx-n.x)*r,n.y+=(n.ty-n.y)*r,(Math.abs(n.x-n.tx)>.02||Math.abs(n.y-n.ty)>.02||n.x!==0)&&(n.el.style.setProperty("--mx",`${n.x.toFixed(2)}px`),n.el.style.setProperty("--my",`${n.y.toFixed(2)}px`))}})}var xd=12,cR=.18,uR=.011,hR="power2.out";function S1(){let i=[...oe(".crows a")],t=()=>window.devicePixelRatio||1;function e(r){let s=r.matches(".crows a"),o={el:r,hover:!1,focus:!1,on:!1,built:!1,wp:null,strips:[],ro:null},a=f=>{f.w.style.transform=`translateY(${f.o.v}%)`,f.c.style.transform=`translateY(${-f.o.v}%)`};function l(){let f=document.createElement("span");f.className="wp",f.setAttribute("aria-hidden","true"),f.inert=!0,r.append(f);let p=f.getBoundingClientRect().width,x=t(),g=s?()=>{let _=r.cloneNode(!0);return _.removeAttribute("href"),_.removeAttribute("data-cursor"),_.removeAttribute("target"),_.removeAttribute("rel"),_.removeAttribute("class"),_.querySelectorAll(".wp").forEach(S=>S.remove()),_}:()=>oe(".btn-in",r)[0].cloneNode(!0);o.strips=[];for(let _=0;_<xd;_++){let S=Math.round(_*p/xd*x)/x,w=Math.round((_+1)*p/xd*x)/x,v=document.createElement("span");v.className="wp-s",v.style.left=`${S}px`,v.style.width=`${w-S+(_<xd-1?2/x:0)}px`;let y=document.createElement("span");y.className="wp-w";let b=document.createElement("span");b.className="wp-f";let m=document.createElement("span");m.className="wp-c",m.style.left=`${-S}px`,m.style.width=`${p}px`,m.append(g()),y.append(b,m),v.append(y),f.append(v);let A={o:{v:100},w:y,c:m,s:v};a(A),o.strips.push(A)}o.wp=f,o.built=!0,o.ro||(o.ro=new ResizeObserver(()=>{o.built&&Math.abs(r.getBoundingClientRect().width-(o.R||0))>.5&&c()}),o.ro.observe(r)),o.R=p}function c(){o.strips.forEach(f=>ee.killTweensOf(f.o)),o.wp&&o.wp.remove(),o.built=!1,o.strips=[],o.wp=null,o.on&&(l(),o.strips.forEach(f=>{f.o.v=0,a(f)}),o.wp.style.visibility="visible")}function u(f){if(o.on===f)return;if(o.on=f,!o.built){if(!f){r.classList.remove("wp-on");return}l(),r.offsetWidth}r.classList.toggle("wp-on",f),s&&o.strips.forEach(g=>g.c.firstElementChild.classList.toggle("wp-on",f));let p=f?0:100,x=!re();o.wp.style.visibility="visible",o.strips.forEach((g,_)=>{if(ee.killTweensOf(g.o),x){g.o.v=p,a(g);return}let S=Math.abs(g.o.v-p)/100;S<.001||ee.to(g.o,{v:p,duration:cR*(.45+.55*S),delay:_*uR,ease:hR,onUpdate:a,onUpdateParams:[g],onComplete:()=>{!o.on&&o.strips.every(w=>w.o.v>=99.9)&&(o.wp.style.visibility="hidden")}})}),x&&!f&&(o.wp.style.visibility="hidden")}o.go=u;let d=()=>{if(!Pe.classList.contains("arm")||!re())return!0;let f=r.closest("#top, #deck-wrap");return!f||f.classList.contains("en-on")},h=()=>{(d()||!o.hover&&!o.focus)&&u(o.hover||o.focus)};return r.addEventListener("pointerenter",f=>{f.pointerType!=="touch"&&(o.hover=!0,h())}),r.addEventListener("pointerleave",()=>{o.hover=!1,h()}),r.addEventListener("pointercancel",()=>{o.hover=!1,h()}),r.addEventListener("focusin",()=>{try{o.focus=r.matches(":focus-visible")}catch{o.focus=!1}h()}),r.addEventListener("focusout",()=>{o.focus=!1,h()}),r.classList.add("wp-ready"),o}let n=i.map(e);return Pe.addEventListener("piloo:motion",()=>{re()||n.forEach(r=>{r.built&&r.strips.forEach(s=>{ee.killTweensOf(s.o),s.o.v=r.on?0:100,s.w.style.transform=`translateY(${s.o.v}%)`,s.c.style.transform=`translateY(${-s.o.v}%)`})})}),n}var b1=7,fR=.33,w1=.15,dR="power2.out";function T1(){let i=oe(".btn").map(t);return ee.ticker.add(()=>{for(let e of i)e.dirty&&(e.dirty=!1,e.draw())}),Pe.addEventListener("piloo:motion",()=>{re()||i.forEach(e=>{e.built&&(e.diag.forEach(n=>{ee.killTweensOf(n),n.v=e.on?1:0}),e.dirty=!0)})}),i;function t(e){let n={el:e,hover:!1,focus:!1,on:!1,built:!1,dirty:!1,cv:null,g:null,diag:[],cols:0,rows:0,W:0,H:0,d:1,ro:null,draw:null,go:null,label:null},r=e.classList.contains("btn-line"),s=()=>sl(ve(Oe(r?"--soft-white":"--orange")),1);function o(){if(!n.cv){let g=document.createElement("canvas");g.className="px",g.setAttribute("aria-hidden","true"),e.prepend(g),n.cv=g,n.g=g.getContext("2d")}let d=e.offsetWidth,h=e.offsetHeight,f=window.devicePixelRatio||1;n.W=d,n.H=h,n.d=f,n.cv.width=Math.round(d*f),n.cv.height=Math.round(h*f),n.cols=Math.max(1,Math.round(d/b1)),n.rows=Math.max(1,Math.round(h/b1));let p=n.cols+n.rows-1,x=n.diag;n.diag=Array.from({length:p},(g,_)=>({v:x.length&&n.on?1:0,i:_})),n.stag=p>1?Math.max(0,fR-w1)/(p-1):0,n.fillStyle=s(),n.label=r?a():null,n.built=!0,n.dirty=!0,n.ro||(n.ro=new ResizeObserver(()=>{n.built&&(e.offsetWidth!==n.W||e.offsetHeight!==n.H)&&(n.diag.forEach(g=>ee.killTweensOf(g)),o())}),n.ro.observe(e))}function a(){let d=oe(".btn-in",e)[0];if(!d)return null;let h=getComputedStyle(d),f=document.createRange();f.selectNodeContents(d);let p=f.getBoundingClientRect(),x=d.getBoundingClientRect();if(!p.width)return null;let g=n.g;g.font=`${h.fontWeight} ${h.fontSize} ${h.fontFamily}`,"letterSpacing"in g&&(g.letterSpacing=h.letterSpacing);let _=g.measureText("M");return{text:h.textTransform==="uppercase"?d.textContent.toUpperCase():d.textContent,font:g.font,ls:h.letterSpacing,x:d.offsetLeft+e.clientLeft+(p.left-x.left),y:d.offsetTop+e.clientTop+(p.top-x.top)+_.fontBoundingBoxAscent,color:sl(ve(Oe("--on-red")),1)}}n.draw=()=>{let{g:d,cols:h,rows:f,W:p,H:x,d:g,diag:_}=n;d.clearRect(0,0,n.cv.width,n.cv.height),d.fillStyle=n.fillStyle;let S=Array.from({length:h+1},(v,y)=>Math.round(y*p/h*g)),w=Array.from({length:f+1},(v,y)=>Math.round(y*x/f*g));for(let v=0;v<f;v++)for(let y=0;y<h;y++){let b=_[y+(f-1-v)].v;if(b<.004)continue;let m=S[y],M=S[y+1],A=w[v],T=w[v+1];if(b>=.999){d.globalAlpha=1,d.fillRect(m,A,M-m,T-A);continue}let L=.6+.4*b,O=(m+M)/2,Y=(A+T)/2,F=(M-m)*L/2,H=(T-A)*L/2,W=Math.round(O-F),z=Math.round(O+F),et=Math.round(Y-H),J=Math.round(Y+H);d.globalAlpha=b,d.fillRect(W,et,Math.max(1,z-W),Math.max(1,J-et))}if(d.globalAlpha=1,n.label){let v=n.label;d.save(),d.globalCompositeOperation="source-atop",d.setTransform(g,0,0,g,0,0),d.font=v.font,"letterSpacing"in d&&(d.letterSpacing=v.ls),d.textBaseline="alphabetic",d.textAlign="left",d.fillStyle=v.color,d.fillText(v.text,v.x,v.y),d.restore()}};function l(d){if(n.on===d)return;if(n.on=d,!n.built){if(!d)return;o()}let h=d?1:0,f=!re();n.diag.forEach((p,x)=>{if(ee.killTweensOf(p),f){p.v=h;return}let g=Math.abs(p.v-h);if(g<.001){p.v=h;return}ee.to(p,{v:h,duration:w1*(.5+.5*g),delay:x*n.stag,ease:dR,onUpdate:()=>{n.dirty=!0}})}),n.dirty=!0}n.go=l;let c=()=>{if(!Pe.classList.contains("arm")||!re())return!0;let d=e.closest("#top, #deck-wrap");return!d||d.classList.contains("en-on")},u=()=>{(c()||!n.hover&&!n.focus)&&l(n.hover||n.focus)};return e.addEventListener("pointerenter",d=>{d.pointerType!=="touch"&&(n.hover=!0,u())}),e.addEventListener("pointerleave",()=>{n.hover=!1,u()}),e.addEventListener("pointercancel",()=>{n.hover=!1,u()}),e.addEventListener("focusin",()=>{try{n.focus=e.matches(":focus-visible")}catch{n.focus=!1}u()}),e.addEventListener("focusout",()=>{n.focus=!1,u()}),e.classList.add("px-ready"),n}}var Qa=["UI/UX Designer","Site Reliability Engineer","Post Sales Engineer"],E1=2.4,pR=.3,vd=[.04,.085],A1=.028;function C1(){let i=kt("#rbub"),t=kt(".rb-pop",i),e=kt(".rb-box",i),n=kt(".rb-line",i),r=kt("#rb-role"),s=kt(".tail",i),o=kt("#hero-name"),a=kt(".name-wrap");if(!i||!o)return{prepare(){},begin(){},rest(){},layout(){}};let l=0,c=0,u=0,d=3,h=36,f="static",p=!1,x=0,g=Qa[0].length,_="hold",S=0,w=0,v=0,y=!0,b=null,m=()=>{r.textContent=Qa[x].slice(0,g)};function M(){let F=o.firstChild,H=oe(".cw",o),W=null;if(H.length>=5)W=H[3].getBoundingClientRect();else if(F&&F.nodeType===3&&F.length>=5){let z=document.createRange();z.setStart(F,3),z.setEnd(F,4),W=z.getBoundingClientRect()}if(W){let z=a.getBoundingClientRect();l=W.right-z.left;let et=getComputedStyle(e);h=parseFloat(et.paddingLeft)+parseFloat(et.paddingRight),d=parseFloat(et.marginLeft)||3;let J=innerWidth<1024?14:24,D=document.documentElement.clientWidth;c=J-z.left,u=D-J-z.left}y=!0}function A(){v=Math.round(n.offsetWidth+h)}function T(){let F=Math.round(w)+d*2,H=Math.round(we(l-F/2,c,Math.max(c,u-F)));e.style.width=`${Math.round(w)}px`,H!==b&&(i.style.translate=`${H}px 0`,b=H);let W=Math.round(we(l-H,d+12,F-d-12));s.style.left=`${W}px`,t.style.setProperty("--tx",`${W}px`)}function L(){f="static",x=0,g=Qa[0].length,_="hold",m(),A(),w=v,y=!0}function O(){f="run",_=g>=Qa[x].length?"hold":"in",S=_==="hold"?E1:.2,m(),A(),y=!0}let Y=()=>{p&&(re()?O():L())};return hn.add(F=>{if(f==="run"){S-=F;for(let H=0;H<6&&S<=0;H++){let W=Qa[x].length;_==="in"?(g++,m(),y=!0,g>=W?(_="hold",S+=E1):S+=vd[0]+Math.random()*(vd[1]-vd[0])):_==="hold"?(_="out",S+=A1):_==="out"?(g--,m(),y=!0,g<=0?(g=0,_="gap",S+=pR):S+=A1):(x=(x+1)%Qa.length,_="in",S+=vd[0])}}y&&(A(),y=!1),f==="static"?w=v:w=Math.abs(v-w)<.4?v:Tr(w,v,20,F),T()}),ys("piloo:motion",Y),addEventListener("resize",M),M(),L(),T(),{prepare(){p=!1,f="wait",g=0,x=0,_="in",m(),A(),w=v,y=!0},begin(){p||(p=!0,re()?(g=0,x=0,_="in",f="run",S=.25,m(),A(),y=!0):L())},rest(){p=!0,L()},layout:M}}var yd=.36,mR=.46,R1=new URLSearchParams(location.search).has("rv")?Math.min(1,Math.max(0,+new URLSearchParams(location.search).get("rv")||0)):null,P1=i=>String(i).padStart(2,"0"),I1=()=>oe(".rv[data-rv]"),H0=i=>({num:kt(".sec-num",i),n:kt(".rv-num",i),title:kt(".sec-title",i),bar:kt(".rv-bar",i)}),L1=i=>{if(i.__running=!1,i.__tl&&(i.__tl.kill(),i.__tl=null),i.__res){let t=i.__res;i.__res=null,t()}};function Md(i){let t=H0(i);L1(i),ee.killTweensOf([t.num,t.title,t.n]),[t.num,t.title].forEach(e=>ee.set(e,{clearProps:"all"})),ee.killTweensOf(t.bar),ee.set(t.bar,{clearProps:"transform,transformOrigin"}),t.n&&(t.n.textContent=t.n.dataset.n),i.classList.add("rv-on"),i.classList.remove("rv-run"),pr.add("rv-"+i.dataset.rv)}function gR(i){let t=H0(i);L1(i),ee.killTweensOf([t.num,t.title,t.n,t.bar]),[t.num,t.title].forEach(e=>ee.set(e,{clearProps:"all"})),ee.set(t.bar,{clearProps:"transform,transformOrigin"}),t.n&&(t.n.textContent=t.n.dataset.n),i.classList.remove("rv-on","rv-run"),pr.delete("rv-"+i.dataset.rv)}function _R(i,t){let e=H0(i),n=+e.n.dataset.n;return new Promise(r=>t.add(()=>{i.__res=r,ee.set([e.num,e.title],{opacity:0}),e.n.textContent=P1(0),i.classList.add("rv-on","rv-run"),ee.set(e.bar,{scaleX:0,transformOrigin:"0% 50%"});let s={v:0},o=ee.timeline({onComplete:()=>{Md(i),r()}});o.to(e.bar,{scaleX:1,duration:yd,ease:"power2.inOut"},0),o.set(e.title,{opacity:1},yd).set(e.bar,{transformOrigin:"100% 50%"},yd).to(e.bar,{scaleX:0,duration:mR,ease:"power2.inOut"},yd),o.set(e.num,{opacity:1},.06).from(e.num,{y:9,duration:.5,ease:"power3.out"},.06).to(s,{v:n,duration:.5,ease:"power2.out",snap:{v:1},onUpdate:()=>{e.n.textContent=P1(s.v)}},.06),i.__tl=o,Gu("rv-"+i.dataset.rv,o),R1!=null&&o.pause().progress(R1)}))}function D1({anim:i,ctx:t}){let e=I1();if(e.forEach(r=>{let s=kt(".rv-num",r);s&&!s.dataset.n&&(s.dataset.n=s.textContent)}),!i)return e.forEach(Md),()=>{};let n=e.map(r=>{let s="rv-"+r.dataset.rv;return{el:r,get state(){return r.__running?"run":r.classList.contains("rv-on")?"final":"start"},final:()=>Md(r),reset:()=>gR(r),play:()=>{r.__running=!0,Hu(s,_R(r,t)).then(()=>{r.__running=!1})}}});return Xu(n),Wu(t,n),()=>{e.forEach(r=>{r.__running&&(r.__running=!1,Md(r))})}}var N1=()=>I1().map(i=>({k:i.dataset.rv,on:i.classList.contains("rv-on"),played:pr.has("rv-"+i.dataset.rv),running:!!i.__running}));var xR="transform,translate,opacity,visibility,willChange,clipPath,top,--r,--a,--g,--f,--s,--sh,--hb,--fb,--bgf,--cf",F1=i=>String(i).padStart(2,"0"),Uc=(...i)=>i.flat(3).filter(Boolean),ur="power3.out";function Bc(i,t,e,n,r){let s={name:i,tl:null,splits:[],resolve:null,state:"start"},o=l=>l.id==="hero-name"||l.classList&&l.classList.contains("ci"),a=()=>{s.tl&&(s.tl.kill(),s.tl=null),s.splits.splice(0).forEach(c=>c.revert());let l=Uc(e());if(ee.killTweensOf(l),ee.set(l,{clearProps:xR}),s.resolve){let c=s.resolve;s.resolve=null,c()}};return s.begin=()=>{s.state="run",Uc(t()).forEach(l=>{l.classList.remove("en-on"),l.classList.add("en-run")}),ee.set(Uc(e()).filter(l=>!o(l)),{willChange:"transform, opacity"})},s.final=()=>{a(),n&&n(),Uc(t()).forEach(l=>{l.classList.add("en-on"),l.classList.remove("en-run")}),pr.add("en-"+i),s.state="final"},s.reset=()=>{a(),r&&r(),Uc(t()).forEach(l=>{l.classList.remove("en-on","en-run")}),s.state="start"},ma.add(s.final),s}var kc=(i,t,e,n)=>i.state!=="start"?Promise.resolve():Hu(i.name,new Promise(r=>t.add(()=>{i.resolve=r;let s=ee.timeline({paused:!!n,onComplete:()=>i.final()});i.tl=s,e(s),i.begin();let o=Gu(i.name,s);n&&!o&&n.then(()=>{i.tl===s&&s.play(0)})})));function O1(i,t,e,n=.5){let r=[["t","scaleX"],["r","scaleY"],["b","scaleX"],["l","scaleY"]].map(([o,a],l)=>{let c=document.createElement("i");return c.className="fs fs-"+o,c.setAttribute("aria-hidden","true"),t.append(c),i.fromTo(c,{[a]:0},{[a]:1,duration:n,ease:ur},e+l*.11),c}),s=e+3*.11+n;return i.to(r,{opacity:0,duration:.35,ease:"power1.out"},s),s}var W0=(i,t,e,n=.7)=>i.fromTo(t,{"--r":0},{"--r":1,duration:n,ease:ur},e);function U1(i,t,e,n=1){let r=kt(".btn-in",t);i.set(t,{"--a":1},e).fromTo(t,{"--g":0},{"--g":1,duration:.5*n,ease:ur},e).fromTo(t,{"--f":0},{"--f":1,duration:.5*n,ease:ur},e+.1*n).fromTo(r,{x:-10,opacity:0},{x:0,opacity:1,duration:.5*n,ease:ur},e+.2*n).fromTo(t,{"--s":0},{"--s":1,duration:.4*n,ease:"power2.out"},e+.34*n)}function B1(i,t,e,n,r=.07,s=.7){let o=new Gl(e,{type:"lines",mask:"lines",linesClass:"split-line",maskClass:"split-mask"});t.splits.push(o),ee.set(e,{opacity:1}),i.fromTo(o.lines,{yPercent:115},{yPercent:0,duration:s,ease:ur,stagger:r},n)}function k1(i,t,e,n=.9){let r={k:0};t.rev=0,t.paint(),ee.set(t.cv,{opacity:1}),i.to(r,{k:1,duration:n,ease:"power2.out",onUpdate:()=>{t.rev=r.k,t.paint()}},e)}function z1({anim:i,ctx:t,bg:e,proj:n,divs:r,gate:s,roles:o}){let a=kt("#top"),l=kt("#hero-name"),c=kt(".tagline"),u=kt("#rbub"),d=kt(".rb-pop",u),h=oe(".cta .btn"),f=kt("#top .ascii-div"),p=kt("canvas",f),x=tt=>r.find(Mt=>Mt.cv.parentElement===tt),g=tt=>{tt.rev=1,tt.dirty=!0,tt.w&&tt.paint()},_=tt=>{tt.rev=0,tt.dirty=!0,tt.w&&tt.paint()},S=x(f),w=l.textContent,v=!pr.has("en-cat"),y=()=>{let tt=e.cat.fx;(Math.abs(tt.show-1)>.001||Math.abs(tt.dy)>.001||Math.abs(tt.sx-1)>.001||Math.abs(tt.sy-1)>.001||!tt.landed)&&e.cat.now()},b=()=>{v&&(v=!1,pr.add("en-cat")),y()},m=Bc("hero",()=>[a,f],()=>[l,c,d,h,oe(".btn-in",a),p,oe(".ci",l)],()=>{g(S),o.begin(),l.classList.add("is-set"),b()},()=>{_(S),l.classList.remove("is-set"),b()}),M=tt=>kc(m,t,Mt=>{l.dataset.split="1",l.setAttribute("aria-label",w),l.innerHTML=[...w].map(ot=>`<span class="cw" aria-hidden="true"><span class="ci">${ot}</span></span>`).join("");let ct=oe(".ci",l);o.layout(),ee.set(l,{opacity:1});let Yt=.04,Vt=.055;Mt.fromTo(ct,{yPercent:135},{yPercent:0,duration:.7,ease:"expo.out",stagger:Vt},Yt).fromTo(l,{"--sh":0},{"--sh":1,duration:.5,ease:"power2.out"},Yt+Vt*(ct.length-1)+.18),B1(Mt,m,c,.22,.07,.7),o.prepare(),ee.set(u,{opacity:1}),Mt.fromTo(d,{opacity:0,scale:.7,y:10},{opacity:1,scale:1,y:0,duration:.55,ease:"back.out(1.6)"},.64).call(()=>o.begin(),null,1),h.forEach((ot,K)=>U1(Mt,ot,.44+K*.1,.82));let Ht=e.cat.fx,N=.4,C=-Math.round(e.cat.vox*9);v&&Mt.call(()=>{Ht.show=0,Ht.dy=C,Ht.sx=Ht.sy=1,Ht.landed=!1,e.snapPose("hopA")},null,0).to(Ht,{show:1,duration:.14,ease:"power1.out"},N).to(Ht,{dy:0,duration:.2,ease:"power2.in"},N).call(()=>e.setPose("down",.1),null,N+.15).to(Ht,{sx:1.17,sy:.74,duration:.07,ease:"power2.out"},N+.2).to(Ht,{sx:.97,sy:1.05,duration:.12,ease:"power2.out"},N+.27).call(()=>e.setPose("sit",.42),null,N+.27).to(Ht,{sx:1,sy:1,duration:.16,ease:"power2.inOut"},N+.39).call(()=>{Ht.landed=!0},null,N+.6),k1(Mt,S,.45,.7)},tt),A=kt("#projects"),T=kt("#car"),L=kt("#track"),O=kt(".counter"),Y=kt("#car-cur"),F=kt("#car-tot"),H=oe("#lv-bar i"),W=()=>oe(".slot",L).map((tt,Mt)=>({s:tt,i:Mt,c:kt(".card",tt)})),z=F.textContent,et=+z||10,J=()=>[Y,F].forEach(tt=>{tt.style.display="",tt.style.width=""}),D=Bc("projects",()=>A,()=>[O,H,W().map(tt=>[tt.c,kt(".bar",tt.c),kt(".slotfield",tt.c)].filter(Boolean))],()=>{n.arts.forEach(tt=>{tt.rev=1}),W().forEach(tt=>{tt.c.classList.remove("fr-done"),oe(".fs",tt.c).forEach(Mt=>Mt.remove())}),F.textContent=z,J(),O.removeAttribute("aria-live"),O.setAttribute("aria-live","polite"),n.relayout()},()=>{n.arts.forEach(tt=>{tt.rev=0}),W().forEach(tt=>{tt.c.classList.remove("fr-done"),oe(".fs",tt.c).forEach(Mt=>Mt.remove())}),F.textContent=z,J(),O.setAttribute("aria-live","polite")}),rt=()=>kc(D,t,tt=>{O.setAttribute("aria-live","off"),[Y,F].forEach(N=>{let C=N.getBoundingClientRect().width;N.style.display="inline-block",N.style.width=C+"px"});let Mt=W();n.order().slice(0,n.enterN).map(N=>Mt[N]).filter(N=>{let C=N.s.getBoundingClientRect();return C.right>0&&C.left<innerWidth}).forEach((N,C)=>{let ot=Math.min(C,n.enterCap)*.1,K=n.arts[N.i],pt=kt(".bar",N.c),Pt=kt(".slotfield",N.c);K&&(K.rev=0);let Dt=O1(tt,N.c,ot,.5);tt.fromTo(N.c,{translate:"90px 0px"},{translate:"0px 0px",duration:.9,ease:ur},ot),pt&&tt.fromTo(pt,{opacity:0},{opacity:1,duration:.5,ease:"power2.out"},ot+.15),tt.fromTo(Pt,{opacity:0},{opacity:1,duration:.6,ease:"power2.out"},ot+.3).call(()=>N.c.classList.add("fr-done"),null,Dt),K&&tt.to(K,{rev:1,duration:.9,ease:"power1.inOut"},ot+.35)});let Yt=.05,Vt=+Y.textContent||1,Ht={v:0};tt.fromTo(O,{opacity:0},{opacity:1,duration:.5,ease:"power2.out"},Yt).to(Ht,{v:1,duration:.7,ease:"power2.out",onUpdate:()=>{Y.textContent=F1(Math.round(Ht.v*Vt)),F.textContent=F1(Math.round(Ht.v*et))}},Yt).fromTo(H,{opacity:0},{opacity:1,duration:.4,ease:"power2.out",stagger:.04},Yt+.1)}),it=kt("#deck-wrap"),ft=kt("#deck"),G=kt(".deck-state"),xt=kt(".deck-lead"),dt=kt(".deck-main .btn"),Nt=kt(".crows"),Rt=oe(".crows li"),Gt=oe(".crows a"),$t=G.innerHTML,zt=Bc("contacts",()=>it,()=>[it,ft,kt("#deck-dither"),G,xt,dt,kt(".btn-in",dt),Nt,Rt,Gt,oe(".mki",G)],()=>{G.dataset.split&&(G.innerHTML=$t,delete G.dataset.split),oe(".fs",it).forEach(tt=>tt.remove())},()=>{G.dataset.split&&(G.innerHTML=$t,delete G.dataset.split),oe(".fs",it).forEach(tt=>tt.remove())}),E=()=>kc(zt,t,tt=>{O1(tt,it,0,.6),tt.fromTo(ft,{opacity:0},{opacity:1,duration:.7,ease:"power2.out"},.1).fromTo(kt("#deck-dither"),{opacity:0},{opacity:.8,duration:.7,ease:"power2.out"},.3),G.dataset.split="1",oe("span",G).forEach(Mt=>{let ct=document.createElement("span");ct.className="mk",Mt.before(ct),ct.append(Mt),Mt.classList.add("mki")}),ee.set(G,{opacity:1}),ee.set(oe(".deck-state span.mki"),{opacity:1}),tt.fromTo(oe(".mki",G),{yPercent:140},{yPercent:0,duration:.7,ease:ur,stagger:.09},.3),B1(tt,zt,xt,.46,.07,.7),U1(tt,dt,.74),tt.fromTo(Nt,{opacity:0},{opacity:1,duration:.5,ease:"power2.out"},.35).fromTo(Gt,{x:56,opacity:0},{x:0,opacity:1,duration:.7,ease:ur,stagger:.1},.5),Rt.slice(1).forEach((Mt,ct)=>W0(tt,Mt,.55+ct*.1,.6))}),R=kt(".site-foot"),$=kt(".foot-note"),lt=kt(".fn-t"),vt=oe(".foot-mark, .foot-name"),B=oe(".fc"),ht=Bc("foot",()=>R,()=>[R,$,lt,vt,B]),at=()=>kc(ht,t,tt=>{W0(tt,R,0,.8),tt.fromTo(R,{"--fb":0},{"--fb":1,duration:.6,ease:"power2.out"},0),tt.fromTo(vt,{y:12,opacity:0},{y:0,opacity:1,duration:.6,ease:ur,stagger:.07},.15).fromTo(B,{y:12,opacity:0},{y:0,opacity:1,duration:.6,ease:ur,stagger:.08},.25),W0(tt,$,.45,.6),tt.fromTo(lt,{y:10,opacity:0},{y:0,opacity:1,duration:.5,ease:ur},.55)}),gt=oe(".ascii-div").filter(tt=>tt!==f).map((tt,Mt)=>{let ct=x(tt),Yt=ct.cv,Vt=Bc("div-"+(Mt+2),()=>tt,()=>Yt,()=>g(ct),()=>_(ct));return Vt.run=()=>kc(Vt,t,Ht=>k1(Ht,ct,0,.9)),Vt.host=tt,Vt}),X=[m,D,zt,ht,...gt];new URLSearchParams(location.search).has("debug")&&(window.__en={hu:m,pu:D,du:zt,fu:ht,dus:gt});let nt=[[a,m],[A,D],[it,zt],[R,ht]];if(!i)return X.forEach(tt=>tt.final()),()=>{};let U=[[m,M,a],[D,rt,T,[kt(".car-foot"),T]],[zt,E,it],[ht,at,R],...gt.map(tt=>[tt,tt.run,tt.host])].map(([tt,Mt,ct,Yt])=>({el:ct,els:Yt,get state(){return tt.state},final:()=>tt.final(),reset:()=>tt.reset(),play:()=>Mt()}));pr.has("en-hero")?Xu(U):(U.forEach(tt=>{tt.el!==a&&pa(tt)&&tt.final()}),pa(U[0])?M(s):(m.final(),m.reset())),Wu(t,U);let Ot=nt.map(([tt,Mt])=>{let ct=()=>{Mt.state!=="final"&&Mt.final()};return tt.addEventListener("focusin",ct),()=>tt.removeEventListener("focusin",ct)});return()=>{Ot.forEach(tt=>tt()),X.forEach(tt=>{tt.tl&&tt.final()})}}function G1(){let i=document.createElement("div");i.id="fps",i.setAttribute("aria-hidden","true"),i.textContent="fps --",document.body.append(i);let t=[],e=0;(function n(r){for(t.push(r);t.length>1&&t[0]<r-5e3;)t.shift();if(r-e>250){e=r;let s=0,o=0;for(let a=0;a<t.length;a++)t[a]>r-1e3&&s++,a&&(o=Math.max(o,t[a]-t[a-1]));i.innerHTML=`fps <b>${s}</b> &middot; min <b>${o?Math.round(1e3/o):"--"}</b> <span>(5 s)</span>`}requestAnimationFrame(n)})(performance.now())}var vR=22,zc={hero:.085,projects:.115,contacts:.115},yR=.07,MR=.16,V1=[.1,.04],SR=3.2,Gc={dur:1,reach:300,width:15,amp:.55},Wo=128,Vc=new Float32Array(Wo*Wo);for(let i=0;i<Wo;i++)for(let t=0;t<Wo;t++){let e=Math.imul(t,374761393)+Math.imul(i,668265263);e=Math.imul(e^e>>>13,1274126177),Vc[i*Wo+t]=((e^e>>>16)>>>0)/4294967296}function H1(i,t){let e=Math.floor(i),n=Math.floor(t),r=i-e,s=t-n,o=r*r*(3-2*r),a=s*s*(3-2*s),l=e&127,c=e+1&127,u=(n&127)*Wo,d=(n+1&127)*Wo,h=Vc[u+l],f=Vc[u+c],p=Vc[d+l],x=Vc[d+c];return h+(f-h)*o+(p-h)*a+(h-f-p+x)*o*a}var bR=(i,t,e)=>{let n=we((e-i)/(t-i),0,1);return n*n*(3-2*n)};function W1(i){let t=i.getContext("2d",{alpha:!1}),e=0,n=0,r=2,s=2,o=1,a=null,l=null,c=[0,0,0],u=[1,0,0],d=[1,1,0],h=0,f=0,p=0,x=0,g=!1,_=!1,S={o:.5,s:zc.hero},w={o:.5,s:zc.hero},v=[],y={x:0,y:0,tx:0,ty:0},b={on:0,x:0,y:0},m={cell:2,cols:0,rows:0,tone:[0,0,0],draws:0,colours(){c=Ms("--black"),u=Ms("--red"),d=Ms("--orange")},resize(A,T){o=window.devicePixelRatio||1,r=Math.max(2,Math.round(2*o)),s=r/o,e=Math.ceil(A/s),n=Math.ceil(T/s),e%2&&e++,n%2&&n++,i.width=e,i.height=n,i.style.width=`${e*s}px`,i.style.height=`${n*s}px`,i.style.marginLeft=`${-(e*s)/2}px`,i.style.marginTop=`${-(n*s)/2}px`,a=t.createImageData(e,n),l=new Uint32Array(a.data.buffer),m.cell=s,m.cols=e,m.rows=n,_=!1,g&&m.paintStill()},section(A,T){w.o=A===1?0:A===2?1:.5,w.s=A===1?zc.projects:A===2?zc.contacts:zc.hero,T&&(S.o=w.o,S.s=w.s),g&&m.paintStill()},ripple(){g||(v.push({t:0}),v.length>2&&v.shift())},setStill(A){g=A,A&&(v.length=0,m.paintStill())},paintStill(){S.o=w.o,S.s=w.s,M(0,0,0,0)},tick(A,{morph:T=0,pointer:L=null,visible:O=!0,w:Y=0,h:F=0}={}){if(g||document.hidden||!O||!a||(f+=A,f<1/vR))return;let H=f;f=0,x=T,p+=(x-p)*(1-Math.exp(-H*(x?9:2.2))),h+=H*(1+SR*p);let W=1-Math.exp(-H*2.6);S.o+=(w.o-S.o)*W,S.s+=(w.s-S.s)*W;for(let z=v.length-1;z>=0;z--)v[z].t+=H,v[z].t>Gc.dur&&v.splice(z,1);L?(b.on+=(1-b.on)*(1-Math.exp(-H*6)),b.x=L.x,b.y=L.y):b.on+=(0-b.on)*(1-Math.exp(-H*4)),y.tx=L?we(L.x/200,-1,1):0,y.ty=L?we(L.y/40,-1,1):0,y.x+=(y.tx*7-y.x)*(1-Math.exp(-H*3)),y.y+=(y.ty*2.5-y.y)*(1-Math.exp(-H*3)),M(H,h,Y,F)},litColour(){return m.tone.slice()}};function M(A,T,L,O){if(!a)return;let Y=(R,$,lt)=>R+($-R)*lt,F=S.o,H=S.s,W=[0,1,2].map(R=>Math.round(255*(c[R]+(Y(u[R],d[R],F)-c[R])*H)));m.tone=W;let z=(255<<24|W[2]<<16|W[1]<<8|W[0])>>>0,et=(255<<24|Math.round(c[2]*255)<<16|Math.round(c[1]*255)<<8|Math.round(c[0]*255))>>>0;_||l.fill(et);let J=e/2,D=n/2,rt=T*V1[0],it=T*V1[1],ft=L?Math.min(J,Math.ceil((L/2+56)/s)):J,G=L?Math.min(D,Math.ceil((O/2+20)/s)):D,xt=Math.floor(J-ft),dt=Math.ceil(J+ft),Nt=Math.floor(D-G),Rt=Math.ceil(D+G),Gt=v.map(R=>{let $=R.t/Gc.dur;return{r:Gc.reach*(1-(1-$)**2.2),a:Gc.amp*(1-$)**1.4}}),$t=b.on,zt=J+b.x/s,E=D+b.y/s;for(let R=Nt;R<Rt;R++){let $=ii[R&7],lt=(R+y.y)*MR+it,vt=lt*2.3+5.2;for(let B=xt;B<dt;B++){let ht=(B+y.x)*yR+rt,at=.65*H1(ht,lt)+.35*H1(ht*2.3+11.7-T*.05,vt),wt=bR(.38,.86,at)*.6;for(let gt=0;gt<Gt.length;gt++){let X=(B-J)*s,nt=(R-D)*s*2.2,U=Math.sqrt(X*X+nt*nt),Ot=(U-Gt[gt].r)/Gc.width;Ot<3&&Ot>-3&&(wt+=Gt[gt].a*Math.exp(-Ot*Ot))}if($t>.01){let gt=(B-zt)*s,X=(R-E)*s*1.6,nt=(gt*gt+X*X)/900;nt<6&&(wt+=.17*$t*Math.exp(-nt))}l[R*e+B]=wt>$[B&7]?z:et}}t.putImageData(a,0,0),_=!0,m.draws++}return m}var Ri=13,X1=18,ti={fall:.3,hit:.58,flat:.07,swell:.7,end:1.75},wR=[{d:0,dur:.95,R:100,e:"power2.out"},{d:.13,dur:.8,R:64,e:"expo.out"}],TR=i=>i*i*(3-2*i),ER=Array.from({length:8},(i,t)=>{let e=n=>{let r=Math.sin((t*7+n)*12.9898)*43758.5453;return r-Math.floor(r)};return{vx:(e(1)-.5)*2*2.6,vy:2.2+2*e(2),x0:(e(3)-.5)*.7,s:1+Math.floor(e(4)*2)}});function q1(i){let n=i.getContext("2d"),r=1,s=2,o=0,a=0,l="#fff",c="#f00",u="#800",d=null,h={p2o:ee.parseEase("power2.out"),p3i:ee.parseEase("power3.in"),expo:ee.parseEase("expo.out")};function f(){r=window.devicePixelRatio||1;let w=Math.max(2,Math.round(2*r));s=w/r,o=Math.ceil(300/s),o%2&&o++,a=Math.ceil(120/s),i.width=o*w,i.height=a*w,i.style.width=`${o*s}px`,i.style.height=`${a*s}px`,i.style.marginLeft=`${-(o*s)/2}px`,n.setTransform(r,0,0,r,0,0),l=_n(Ms("--white")),c=_n(Ms("--red")),u=_n(Ms("--red-dim"))}let p=w=>1+.8*Math.exp(-w/.18)*Math.cos(2*Math.PI*2.8*w);function x(w,v,y){if(w<0||w>=ti.swell)return null;let b;if(w<ti.fall){let M=w/ti.fall,A=h.p2o(M),T=Math.sin(2*Math.PI*9*w)*Math.sin(Math.PI*M),L=Ri*(.35+.95*A)*(1+.07*T),O=Ri*(.4+.5*A)*(1-.05*T);b={cy:.44*L,w:O,h:L,tear:1}}else if(w<ti.hit){let M=(w-ti.fall)/(ti.hit-ti.fall),A=h.p3i(M),T=3*M*M,L=1.3*Ri*(1+.2*T),O=Ri*(.9-.06*T);b={cy:Ii(.572*Ri,v-1.3*Ri*1.6/2,A),w:O,h:L,tear:1,fall:T}}else{let M=w-ti.hit;if(M<ti.flat){let A=h.expo(M/ti.flat),T=Ii(.72*Ri,1.8*Ri,A),L=Ii(2.08*Ri,Ri/1.8,A);b={cy:v-L/2,w:T,h:L,tear:1-A}}else{let A=p(M-ti.flat),T=Ri*A,L=Ri/A;b={cy:v-L/2,w:T,h:L,tear:0}}}let m=TR(we((w-(ti.swell-.09))/.09,0,1));return b.u=m,m>0&&(b.w=Ii(b.w,X1,m),b.h=Ii(b.h,X1,m),b.cy=Ii(b.cy,y,m)),b}function g(w,v,y,b,m,M){let A=Math.max(2,Math.round(b/s)),T=Math.round((v-A*s/2)/s)*s;n.fillStyle=l;for(let L=0;L<A;L++){let O=(L+.5)/A,Y=Math.sqrt(Math.max(0,1-(2*O-1)**2)),F=O<.62?Math.pow(O/.62,1.7):Math.sqrt(Math.max(0,1-((O-.62)/.38)**2)),H=Ii(Ii(Y,F,m),1,M)*y/2;if(!(H<.05*s)){if(M>.94&&A>=8){let W=Math.min(L,A-1-L);W<3?H=y/2-(3-W)*s:H=y/2}H=Math.max(s,Math.round(H/s)*s),n.fillRect(o/2*s-H,T+L*s,H*2,s)}}}function _(w,v,y,b,m,M,A){if(m<=.01)return;let T=y+b/2,L=Math.max(0,y-b/2),O=Math.floor((v-T*M)/s),Y=Math.ceil((v+T*M)/s),F=new Path2D;for(let H=O;H<=Y;H++){let W=(H+.5)*s,z=(W-v)/M;if(Math.abs(z)>=T)continue;let et=Math.sqrt(T*T-z*z),J=Math.abs(z)<L?Math.sqrt(L*L-z*z):0,D=ii[(H%8+8)%8];for(let rt of[-1,1]){let it=rt>0?w+J:w-et,ft=rt>0?w+et:w-J,G=Math.floor(it/s),xt=Math.ceil(ft/s),dt=-1;for(let Nt=G;Nt<=xt;Nt++){let Rt=(Nt+.5)*s;Nt<xt&&Rt>=it&&Rt<=ft&&m>D[(Nt%8+8)%8]?dt<0&&(dt=Nt):dt>=0&&(F.rect(dt*s,H*s,(Nt-dt)*s,s),dt=-1)}}}n.fillStyle=A,n.fill(F)}function S(w,v,y){n.clearRect(0,0,300+s*2,120+s*2);let b=o/2*s,m=w-ti.hit;if(m>0){for(let A of wR){let T=(m-A.d)/A.dur;if(T<=0||T>=1)continue;let L=Ii(4,A.R,h.p2o(T)),O=Math.pow(1-T,1.2);_(b,v,L,5*s,.42*O,.34,u),_(b,v,L,2*s,.8*O,.34,c)}n.fillStyle=l;for(let A of ER){let T=m-.03,L=2*A.vy/9;if(T<=0||T>=L)continue;let O=b+(A.x0+A.vx*T)*Ri,Y=v-Math.max(0,A.vy*T-.5*9*T*T)*Ri*.8,F=s*A.s;n.fillRect(Math.round(O/s)*s-F/2,Math.round(Y/s)*s-F/2,F,F)}}let M=x(w,v,y);M&&g(b,M.cy,M.w,M.h,M.tear,M.u)}return{play({groundY:w,centerY:v,onSwell:y,onEnd:b}){f(),i.hidden=!1;let m={t:0},M=!1;return d=ee.timeline({onComplete:()=>{i.hidden=!0,n.clearRect(0,0,308,128),d=null,b&&b()}}),d.to(m,{t:ti.end,duration:ti.end,ease:"none",onUpdate:()=>{!M&&m.t>=ti.swell&&(M=!0,y&&y()),S(m.t,w,v)}}),d},kill(){d&&(d.kill(),d=null),i.hidden=!0}}}var Sd=18,Hc=44,Y1=56,AR=48,$1=640,X0=56,Z1=28,J1=12,K1=8,CR=1600,RR=100,j1=300,tl={W:[270,24],H:[330,22],E:[200,19]},el=[{n:"00",t:"Home"},{n:"01",t:"Projects"},{n:"02",t:"Contacts"}],q0=window.devicePixelRatio||1,Wc=i=>2*Math.round(i*q0/2)/q0,gi=(i,t,e)=>{let n=we((i-t)/(e-t),0,1);return n*n*(3-2*n)},nl=(i,t)=>({x:0,v:0,t:0,k:i,c:t});function PR(i,t){let e=Math.max(1,Math.ceil(t*240)),n=t/e;for(let r=0;r<e;r++)i.v+=(-i.k*(i.x-i.t)-i.c*i.v)*n,i.x+=i.v*n}function IR(i,t){i.x+=(i.t-i.x)*(1-Math.exp(-t/.03)),i.v=0}var LR=i=>Math.abs(i.x-i.t)<5e-4&&Math.abs(i.v)<.005;function Q1({navBlock:i}={}){let t=kt("#site-head"),e={section(){},enter:()=>Promise.resolve(),activity(){},state:()=>({})};if(!t)return e;let n=kt(".brand",t),r=kt(".wm",t),s=kt("#isl-mini"),o=kt("#isl-stage"),a=kt("#clock"),l=kt(".tools",t),c=kt("#isl-live"),u=kt("#lv-t"),d=kt(".lv-ic",t),h=kt(".isl-prog i",t),f=kt("#isl-sr"),p=kt("#mn-n"),x=kt("#mn-t"),g=kt("#isl-field"),_=kt("#isl-drop"),S=matchMedia("(max-width: 1023.98px), (pointer: coarse)"),w=W1(g),v=q1(_),y={E:nl(...tl.E),F:nl(...tl.W),L:nl(...tl.W),Eh:nl(...tl.E),Fh:nl(...tl.H),Lh:nl(...tl.H)},b=S.matches,m=window.devicePixelRatio||1,M=258,A=300,T=360,L=64,O=!1,Y=!1,F=!1,H=!1,W=!1,z=!1,et=0,J=0,D=-1,rt=0,it=0,ft=0,G=0,xt="",dt=[0,1].map(()=>{let K=document.createElement("span");return K.className="dg",K.innerHTML="<span>0</span>",p.append(K),K});Vl(x);let Nt=oe(".nav a",t);function Rt(){m=q0=window.devicePixelRatio||1,b=S.matches,t.style.setProperty("--u",`${Math.round(2*m)/m}px`),t.style.setProperty("--sh",`${Math.round(3*m)/m}px`);let K=dt[0].getBoundingClientRect().width||8;if(x.style.width=`${Math.ceil(8*K)}px`,b)T=Wc(Math.floor(Math.min(Pe.clientWidth-16,640)));else{let pt=Math.ceil(a.getBoundingClientRect().width),Pt=Math.ceil(l.getBoundingClientRect().width);M=Wc(Math.ceil(60+10*K+8+18+pt+16)),L=Pt+8}w.resize(b?T:$1,b?X0+Z1:Y1),w.setStill(!re()),w.colours(),w.section(et,!0),b&&(y.F.x=y.F.t=1,y.Fh.x=y.Fh.t=1),Gt()}let Gt=()=>{gt(u.textContent,!d.classList.contains("off")),xt="",E()},$t=(K,pt,Pt,Dt)=>{if(pt!=null){let St=Math.round(pt*1e3)/1e3;K._o!==St&&(K.style.opacity=St===1?"":String(St),K._o=St)}let j=Pt||Dt?`translate(${Pt}px, ${Dt}px)`:"";K._t!==j&&(K.style.transform=j,K._t=j)},zt=K=>Math.round(K*m)/m;function E(){let K=re(),pt=y.E.x,Pt=y.F.x,Dt=y.L.x,j=K?y.E.x:y.E.t,St=K?Pt:y.F.t,Bt=K?Dt:y.L.t,V=K?y.Eh.x:y.Eh.t,k=K?y.Fh.x:y.Fh.t,q=K?y.Lh.x:y.Lh.t,st=K?A:M,ut=K?AR:Hc,Tt=b?T:M+St*($1-M)+Bt*(st-M),mt=b?X0+q*Z1:Hc+k*(Y1-Hc)+q*(ut-Hc),It=Math.max(Sd,Wc(Ii(Sd,Tt,j))),Ct=Math.max(Sd,Wc(Ii(Sd,mt,V))),bt=zt((b?K1:J1)+(mt-Ct)/2),Ft=`${It}|${Ct}|${bt}`;Ft!==xt&&(xt=Ft,t.style.width=`${It}px`,t.style.height=`${Ct}px`,t.style.top=`${bt}px`,t.style.setProperty("--hc",`${Ct-2*Math.round(2*m)/m}px`));let _t=gi(pt,.72,.97),Xt=b?1:Pt;$t(n,_t,0,0),$t(r,gi(Xt,.12,.45),zt(-6*(1-gi(Xt,.12,.45))),0);let ae=gi(Xt,.8,1),ne=gi(Xt,.76,1);b?($t(a,_t,0,0),$t(o,_t,0,0),$t(l,_t,0,0),$t(c,_t*gi(Dt,.3,.8),0,zt(3*(1-gi(Dt,.3,.8))))):($t(s,_t*(1-gi(Pt,0,.3))*(1-gi(Dt,0,.35)),0,zt(-4*gi(Pt,0,.3))),$t(a,_t*(1-gi(Dt,0,.4)),zt(-gi(Pt,.1,.55)*L),0),$t(o,_t*ae,0,zt(6*(1-ae))),$t(l,_t*ne,zt(8*(1-ne)),0),$t(c,_t*gi(Dt,.3,.8)*(1-gi(Pt,0,.3)),0,zt(4*(1-gi(Dt,.3,.8)))));let ge=ae>.5?"":"none",ke=ne>.5?"":"none";o._pe!==ge&&(o.style.pointerEvents=ge,o._pe=ge),l._pe!==ke&&(l.style.pointerEvents=ke,l._pe=ke);let Ce=Math.round(J*(It-16)/4)*4;Ce!==D&&(D=Ce,h.style.width=`${Ce}px`),R.W=It,R.H=Ct,R.top=bt}let R={W:0,H:0,top:0},$=()=>b||O||Y;function lt(){let K=$()?1:0,pt=F&&(b||!K)?1:0,Pt=H?1:0;y.F.t=y.Fh.t=K,y.L.t=y.Lh.t=pt,y.E.t=y.Eh.t=Pt,t.dataset.isl=K?"full":pt?"live":"mini",z=!0}let vt=!1,B=null;function ht(K){if(!z)return;let pt=re()?PR:IR,Pt=!0;for(let Dt in y)pt(y[Dt],K),LR(y[Dt])||(Pt=!1);if(Pt){for(let Dt in y)y[Dt].x=y[Dt].t,y[Dt].v=0;z=!1}E(),Pt&&i&&i.sync()}let at={adv:0,nAdv:0,fld:0,nFld:0,maxAdv:0};hn.add(K=>{let pt=performance.now();vt||ht(K);let Pt=performance.now();z&&(at.adv+=Pt-pt,at.nAdv++,at.maxAdv=Math.max(at.maxAdv,Pt-pt));let Dt=null;if(!b&&ni.matches&&te.inside&&te.type==="mouse"){let Bt=te.x-Pe.clientWidth/2,V=te.y-(R.top+R.H/2);Math.abs(Bt)<R.W/2+90&&Math.abs(V)<R.H/2+70&&(Dt={x:Bt,y:V})}let j=performance.now(),St=w.draws;w.tick(K,{morph:z?1:0,pointer:Dt,visible:H||W,w:R.W,h:R.H}),w.draws!==St&&(at.fld+=performance.now()-j,at.nFld++)});let wt=()=>ni.matches&&!b;t.addEventListener("pointerenter",K=>{!wt()||K.pointerType==="touch"||(clearTimeout(it),it=0,!(O||rt)&&(rt=setTimeout(()=>{rt=0,O=!0,lt()},RR)))}),t.addEventListener("pointerleave",()=>{clearTimeout(rt),rt=0,!(!O||it)&&(it=setTimeout(()=>{it=0,O=!1,lt(),Ot()},j1))}),t.addEventListener("focusin",K=>{!wt()||!K.target.matches(":focus-visible")||(clearTimeout(ft),ft=0,Y||(Y=!0,lt()))}),t.addEventListener("focusout",K=>{K.relatedTarget&&t.contains(K.relatedTarget)||(clearTimeout(ft),ft=setTimeout(()=>{ft=0,Y=!1,lt(),Ot()},j1))});function gt(K,pt){u.textContent=K,d.classList.toggle("off",!pt);let Pt=Math.ceil(u.getBoundingClientRect().width);A=Wc(60+Pt+(pt?20:0)+18)}let X=K=>{f.textContent="",requestAnimationFrame(()=>{f.textContent=K})},nt=null;function U(K,{icon:pt=!1,keep:Pt=!1}={},Dt=!1){if(X(K),Dt||w.ripple(),!b&&(O||Y)){nt={text:K,icon:pt,at:performance.now()};return}nt=null,gt(K,pt),F=!0,clearTimeout(G),Pt||(G=setTimeout(()=>{F=!1,lt()},CR)),lt()}let Ot=()=>{if(nt&&!O&&!Y&&performance.now()-nt.at<8e3){let K=nt;nt=null,setTimeout(()=>{!O&&!Y&&U(K.text,{icon:K.icon},!0)},160)}};Pe.addEventListener("piloo:front",K=>U(`${K.detail.name} ${K.detail.version}`)),document.addEventListener("click",K=>{let pt=K.target.closest&&K.target.closest("a.card.live");pt&&!K.defaultPrevented&&U(`Opening ${pt.hostname}`,{icon:!0})}),Pe.addEventListener("piloo:motion",K=>{w.setStill(!re()),W&&!re()&&C(),U(K.detail&&K.detail.on?"FX on":"FX off")});function tt(K){let pt=K==="projects"?1:K==="contacts"?2:0;if(pt===et)return;let Pt=et,Dt=H&&re();et=pt,w.section(pt,!Dt);let j=pt>Pt?1:-1;dt.forEach((St,Bt)=>{let V=el[Pt].n[Bt],k=el[pt].n[Bt];if(V===k)return;let q=[...St.children],st=document.createElement("span");if(st.textContent=k,St.append(st),!Dt){q.forEach(ut=>ut.remove());return}ee.fromTo(st,{y:j*16},{y:0,duration:.3,ease:"power3.out"}),q.forEach(ut=>{ee.killTweensOf(ut),ee.to(ut,{y:-j*16,duration:.3,ease:"power3.out",onComplete:()=>ut.remove()})})}),Dt?Yp(x,{to:el[pt].t,duration:420,force:!0}):qp(x,el[pt].t)}let Mt=K=>dt.forEach((pt,Pt)=>{pt.innerHTML=`<span>${K[Pt]}</span>`}),ct=()=>{let K=document.documentElement.scrollHeight-innerHeight;return K>0?we(scrollY/K,0,1):0};addEventListener("scroll",()=>{J=ct(),E()},{passive:!0});let Yt=()=>b?X0:Hc,Vt=()=>(b?K1:J1)+Yt()/2,Ht=null;function N(){H=!0,t.classList.add("isl-in","isl-ready"),lt(),Ht=ee.to(t,{"--seed":0,duration:.34,delay:.03,ease:"power2.out",onComplete:()=>{t.style.removeProperty("--seed"),Ht=null}})}function C(){v.kill(),Ht&&(Ht.kill(),Ht=null),t.style.removeProperty("--seed"),W=!1,H=!0,t.classList.add("isl-in","isl-ready"),lt();for(let K in y)y[K].x=y[K].t,y[K].v=0;z=!1,E(),i&&i.sync()}function ot(){return H||W?Promise.resolve():re()?(W=!0,t.style.setProperty("--seed","1"),t.classList.add("isl-ready"),new Promise(K=>{B=v.play({groundY:Vt()+5,centerY:Vt(),onSwell:()=>{W=!1,N()},onEnd:K})})):(C(),Promise.resolve())}if(ma.add(C),Mt(el[0].n),qp(x,el[0].t),Rt(),!re())C();else{for(let K in y)y[K].x=y[K].t=0;E(),t.classList.add("isl-ready")}return document.fonts&&(document.fonts.ready.then(Rt),document.fonts.addEventListener&&document.fonts.addEventListener("loadingdone",Rt)),addEventListener("resize",Rt),S.addEventListener("change",()=>{O=Y=!1;for(let K in y)y[K].x=y[K].t,y[K].v=0;Rt(),lt()}),matchMedia(`(resolution: ${m}dppx)`).addEventListener("change",Rt),J=ct(),document.addEventListener("visibilitychange",()=>{document.hidden||(J=ct(),E())}),{section:tt,enter:ot,activity:U,final:C,state:()=>({mode:t.dataset.isl,...R,running:z,touch:b,hov:O,foc:Y,liveOn:F,entered:H,Wm:M,Wl:A,Wt:T,F:y.F.x,L:y.L.x,E:y.E.x,tone:w.tone,cell:w.cell}),hover(K){O=K,lt()},hold(K){vt=K},step(K){ht(K)},tl:()=>B,S:y,perf:at,field:w}}var Xr=new URLSearchParams(location.search),Y0={settle:Xr.has("settle"),skip:Xr.has("skip")||Xr.has("settle")},DR={brand:".brand","nav-projects":'.nav a[href="#projects"]',"nav-contacts":'.nav a[href="#contacts"]',fx:"#motion",explore:".cta .btn-red",start:".cta .btn-line",stage:"#stage",card:"#card-1",statement:".deck-main .btn",email:".crows li:nth-child(1) a",whatsapp:".crows li:nth-child(2) a",instagram:".crows li:nth-child(3) a"};function tM(i){(Xr.has("slot")||Xr.has("drag"))&&i.pose(Math.max(0,Math.min(9,(parseInt(Xr.get("slot"),10)||1)-1)),Math.max(0,Math.min(1,+Xr.get("drag")||0)));let t=Xr.get("at");if(t==="projects"||t==="contacts"){let e=document.getElementById(t);scrollTo({top:Math.round(e.getBoundingClientRect().top+scrollY),behavior:"instant"})}else t==="footer"&&scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})}function eM(i,t){Y0.settle&&(cx(),t.rest());let e=Xr.get("island");e==="full"?(i.hover(!0),i.final()):e==="front"?(i.activity("Piloo v1.0.0",{keep:!0}),i.final()):e==="link"?(i.activity("Opening piloo.site",{icon:!0,keep:!0}),i.final()):e==="fx"&&(i.activity("FX off",{keep:!0}),i.final());let n=DR[Xr.get("focus")];if(n){let r=kt(n);if(r){try{r.focus({focusVisible:!0,preventScroll:!0})}catch{r.focus({preventScroll:!0})}r.closest("#site-head, .hero")||r.scrollIntoView({block:"center",behavior:"instant"})}}}Pe.classList.add("arm","cv-on");var nM=()=>{Vu(),$0(!1),Pe.classList.remove("cv-lock","cv-wait");let i=document.getElementById("cover");i&&i.remove()};addEventListener("error",nM);addEventListener("unhandledrejection",nM);var oo=new URLSearchParams(location.search),NR=()=>[kt(".skip"),kt(".site-head"),kt("#main"),kt(".site-foot")].filter(Boolean);function $0(i){NR().forEach(t=>{t.inert=i})}var Xc=i=>{new URLSearchParams(location.search).has("debug")&&((window.__mk=window.__mk||{})[i]=Math.round(performance.now()))},FR=oo.has("beat")?+oo.get("beat")||0:200,iM=Promise.all([document.fonts.load('700 40px "Pixelify Sans"'),document.fonts.load('400 16px "Departure Mono"'),document.fonts.load('400 16px "JetBrains Mono"'),document.fonts.load('500 16px "JetBrains Mono"'),document.fonts.load('700 22px "Antonio Wordmark"'),document.fonts.ready]),_i=null,qc=null,Yc=null,rM=[],Z0=null,OR={start(){},live(){},refresh(){},touch(){},setPose(){return 0},snapPose(){},shootingStar(){},stopWalk(){},walkBy(){},walkRoom(){return{left:0,right:0}},ball:{release(){},start(){},room:0},walking:!1,out:{formed:0,on:!1,landed:!1,rect:{},bubble:{}},morphing:!1,cat:{fx:{show:1,dy:0,sx:1,sy:1,landed:!0},now(){},vox:8}};oo.has("fps")&&G1();yx();gx();M1();var UR=S1(),BR=T1();a1();oo.has("debug")&&(window.__wipe=UR,window.__pix=BR);_x(()=>{_i&&_i.touch()});var J0=xx(),bd=Q1({navBlock:J0});oo.has("debug")&&(window.__nav=J0,window.__isl=bd);var sM=yy(),kR=(async()=>{await iM,Yc=g1(),x1(),rM=y1(),Z0=C1();let i=await sM;try{_i=Hy(kt("#bg"),kt("#cat-anchor"),i),_i.start()}catch(t){console.error("background unavailable",t),_i=OR}Pe.classList.remove("cv-wait"),qc=Wy(_i),addEventListener("scroll",()=>_i.touch(),{passive:!0}),oo.has("debug")&&(window.__piloo={bg:_i,brain:qc,projects:Yc,ff:eg,dbg:Gn,tempPose:rd,POSES:Vr,BONE:Le,gsap:ee,ScrollTrigger:de,played:pr,lanes:ux,revealState:N1})})();(async()=>{let i=c=>oo.has(c)?Math.max(0,+oo.get(c)||0):null,t=i("rift"),e=i("loader"),n=Y0.skip,r=[iM,sM,kR],s=kt("#cover");if(!re()||n)await Promise.allSettled(r),s&&s.remove(),_i.live(),re()||_i.cat.now(),setTimeout(()=>{document.body.dataset.ready!=="1"&&Vu()},4e4);else{$0(!0),Pe.classList.add("cv-lock","cv-wait");let c,u=new Promise(f=>{c=f}),d=null,h=()=>(d||(d=i1(()=>{_i&&(_i.live(),re()||_i.cat.now())},{freeze:t,after:u,paint:t1})),d);await Qy(r,{hold:e,rift:t,onStart:()=>{Xc("start"),setTimeout(()=>{document.body.dataset.ready!=="1"&&Vu()},4e4)},onReady:()=>h()}),Xc("flare"),c(),await h(),$0(!1),Pe.classList.remove("cv-lock"),document.body.tabIndex=-1,document.body.focus({preventScroll:!0}),document.body.removeAttribute("tabindex")}Xc("rift");let o=performance.now();Yc.relayout(),tM(Yc);let a,l=new Promise(c=>{a=c});if(Xp(c=>z1({...c,bg:_i,proj:Yc,divs:rM,gate:l,roles:Z0})),Xp(D1),fx(),Xc("started"),de.refresh(),document.body.dataset.ready="1",re()&&await Q0(Math.max(0,FR-(performance.now()-o))),Xc("beat"),a(),bd.enter(),eM(bd,Z0),qc&&qc.applyForced){let c=setInterval(()=>{_i.out.landed&&(clearInterval(c),setTimeout(()=>qc.applyForced(),400))},200)}})();var zR=oe(".isl-stage > .nav a"),GR=i=>{let t=zR.find(e=>e.getAttribute("href")===`#${i}`)||null;J0.set(t),bd.section(i)},VR=new IntersectionObserver(i=>i.forEach(t=>{t.isIntersecting&&GR(t.target.id==="top"?"":t.target.id)}),{rootMargin:"-45% 0px -50% 0px"});["top","projects","contacts"].forEach(i=>VR.observe(document.getElementById(i)));})();
