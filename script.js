(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="scoredost-v1", SAVE_KEY="scoredost-saved-v1";

function freshInnings(team){return {team:team,runs:0,wickets:0,balls:0,extras:0,fours:0,sixes:0,log:[]}}
var state;
function freshState(){
  var a=($("teamA").value||"Team A").trim()||"Team A";
  var b=($("teamB").value||"Team B").trim()||"Team B";
  return {teamA:a,teamB:b,oversLimit:parseInt($("oversLimit").value,10)||10,
    innings:1,target:null,first:null,cur:freshInnings(a),done:false,result:""};
}
try{ state=JSON.parse(localStorage.getItem(KEY))||null; }catch(e){ state=null; }
if(!state||!state.cur){ state=freshState(); }
else{
  $("teamA").value=state.teamA; $("teamB").value=state.teamB;
  $("oversLimit").value=String(state.oversLimit);
}

function oversText(balls){return Math.floor(balls/6)+"."+(balls%6)}
function maxBalls(){return state.oversLimit*6}
function crr(inn){return inn.balls?inn.runs/(inn.balls/6):0}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
var toastTimer=null;
function toast(msg){
  var t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.classList.remove("show")},2600);
}

function inningsOver(){
  var c=state.cur;
  if(c.wickets>=10||c.balls>=maxBalls())return true;
  if(state.innings===2&&state.target!==null&&c.runs>=state.target)return true;
  return false;
}
function finishInnings(auto){
  if(state.innings===1){
    state.first=state.cur;
    state.target=state.cur.runs+1;
    state.innings=2;
    state.cur=freshInnings(state.teamB);
    toast("Pehli innings khatm! Target: "+state.target+" runs");
  }else{
    state.done=true;
    var c=state.cur;
    if(c.runs>=state.target){
      var wktsLeft=10-c.wickets, ballsLeft=maxBalls()-c.balls;
      state.result=c.team+" jeet gaya "+wktsLeft+" wicket"+(wktsLeft===1?"":"s")+
        " se ("+ballsLeft+" balls bache)! 🏆";
    }else if(c.runs===state.target-1){
      state.result="Match tie! Dono teams barabar. 🤝";
    }else{
      var margin=(state.target-1)-c.runs;
      state.result=state.teamA+" jeet gaya "+margin+" run"+(margin===1?"":"s")+" se! 🏆";
    }
    toast(state.result);
  }
  persist(); render();
}

function addBall(code){
  if(state.done){toast("Match khatm ho gaya — naya match shuru karo.");return}
  var c=state.cur;
  c.log.push(code);
  if(code==="WD"||code==="NB"){c.runs+=1;c.extras+=1}
  else{
    c.balls+=1;
    if(code==="W"){c.wickets+=1}
    else{
      var r=parseInt(code,10); c.runs+=r;
      if(r===4)c.fours+=1;
      if(r===6)c.sixes+=1;
    }
  }
  persist(); render(true);
  if(inningsOver()){ setTimeout(function(){finishInnings(true)},650); }
}
function undo(){
  var c=state.cur;
  if(!c.log.length){toast("Undo karne ko kuch nahi hai.");return}
  var code=c.log.pop();
  if(code==="WD"||code==="NB"){c.runs-=1;c.extras-=1}
  else{
    c.balls-=1;
    if(code==="W"){c.wickets-=1}
    else{
      var r=parseInt(code,10); c.runs-=r;
      if(r===4)c.fours-=1;
      if(r===6)c.sixes-=1;
    }
  }
  state.done=false; state.result="";
  persist(); render();
  toast("Last ball undo ho gayi.");
}

function chip(code){
  var cls="ball-chip";
  if(code==="4")cls+=" four"; else if(code==="6")cls+=" six";
  else if(code==="W")cls+=" wicket";
  else if(code==="WD"||code==="NB")cls+=" extra";
  return '<span class="'+cls+'">'+esc(code)+"</span>";
}
function overRuns(log){
  var overs=[],cur=0,ballsInOver=0;
  log.forEach(function(code){
    if(code==="WD"||code==="NB"){cur+=1;return}
    ballsInOver+=1;
    if(code!=="W")cur+=parseInt(code,10);
    if(ballsInOver===6){overs.push(cur);cur=0;ballsInOver=0}
  });
  if(ballsInOver>0||cur>0)overs.push(cur);
  return overs;
}
function thisOverLog(log){
  var legal=0,out=[];
  for(var i=log.length-1;i>=0;i--){
    out.unshift(log[i]);
    if(log[i]!=="WD"&&log[i]!=="NB"){legal+=1;if(legal>=6)break}
  }
  /* if over just completed, show that full over; next ball starts fresh naturally */
  return out;
}

function statusLine(){
  var c=state.cur;
  if(state.done)return state.result;
  if(state.innings===2&&state.target!==null){
    var need=state.target-c.runs, left=maxBalls()-c.balls;
    if(need<=0)return c.team+" ne target chase kar liya!";
    return c.team+" ko chahiye "+need+" runs, "+left+" balls mein ("+(10-c.wickets)+" wickets haath mein).";
  }
  if(c.balls===0)return "Pehli ball daalo — scoring shuru karo.";
  if(c.balls%6===0)return oversText(c.balls)+" overs ho gaye. Agla over shuru karo.";
  return c.team+" batting kar raha hai — "+(maxBalls()-c.balls)+" balls bache hain.";
}
function summaryText(){
  var parts=[];
  if(state.first){
    var f=state.first;
    parts.push(f.team+" "+f.runs+"/"+f.wickets+" ("+oversText(f.balls)+" ov)");
  }
  var c=state.cur;
  if(state.innings===2||c.balls>0||c.runs>0){
    parts.push(c.team+" "+c.runs+"/"+c.wickets+" ("+oversText(c.balls)+" ov)");
  }
  if(!parts.length)return "Match shuru hote hi summary yahan dikhegi.";
  var s=parts.join("  ·  ");
  if(state.target!==null&&!state.done)s+="  ·  Target "+state.target;
  if(state.done)s+="  ·  "+state.result;
  return s;
}

function render(pop){
  var c=state.cur;
  $("inningsLabel").textContent=state.done?"Match khatm":
    (state.innings===1?"Pehli innings":"Dusri innings · Target "+state.target);
  $("battingTeam").textContent=c.team;
  var scoreEl=$("score");
  scoreEl.textContent=c.runs+"/"+c.wickets;
  if(pop){scoreEl.classList.remove("pop");void scoreEl.offsetWidth;scoreEl.classList.add("pop")}
  $("oversText").textContent=oversText(c.balls)+" / "+state.oversLimit+" overs";
  $("progressBar").style.width=Math.min(100,(c.balls/maxBalls())*100)+"%";
  $("statusText").textContent=statusLine();
  $("crr").textContent=crr(c).toFixed(2);
  if(state.innings===2&&state.target!==null&&!state.done){
    var left=maxBalls()-c.balls, need=state.target-c.runs;
    $("rrr").textContent=left>0&&need>0?(need/(left/6)).toFixed(2):"—";
  }else $("rrr").textContent="—";
  $("projected").textContent=c.balls?Math.round(crr(c)*state.oversLimit):0;
  $("boundaries").textContent=c.fours+"×4 · "+c.sixes+"×6";
  $("extras").textContent=c.extras;
  $("ballsLeft").textContent=Math.max(0,maxBalls()-c.balls);
  $("livePill").innerHTML=state.done?"🏆 Match khatm":"<i></i> Match live";

  var over=thisOverLog(c.log);
  $("thisOver").innerHTML=over.length?over.map(chip).join(""):'<span class="ball-chip empty">—</span>';
  $("timeline").innerHTML=c.log.length?c.log.map(chip).join(""):'<span class="empty">—</span>';
  $("undo").disabled=!c.log.length;
  $("endInnings").textContent=state.done?"Match khatm ✓":
    (state.innings===1?"Innings khatm → chase shuru":"Match khatm karo");
  $("endInnings").disabled=state.done;
  document.querySelectorAll(".ball-btn").forEach(function(b){b.disabled=state.done});

  var overs=overRuns(c.log);
  if(!overs.length){
    $("chart").innerHTML='<p class="empty">Abhi koi over nahi hua. Pehli ball ke baad chart yahin banega.</p>';
  }else{
    var max=Math.max.apply(null,overs.concat([12]));
    $("chart").innerHTML=overs.map(function(r,i){
      var h=Math.max(8,Math.round(r/max*96));
      return '<div class="bar-wrap"><b>'+r+'</b><div class="bar'+(r>=12?" hot":"")+
        '" style="height:'+h+'px"></div><span>Ov '+(i+1)+"</span></div>";
    }).join("");
  }
  $("summary").textContent=summaryText();
  renderSaved();
}

function getSaved(){
  try{return JSON.parse(localStorage.getItem(SAVE_KEY))||[]}catch(e){return[]}
}
function renderSaved(){
  var list=getSaved(), box=$("savedList");
  if(!list.length){
    box.innerHTML='<p class="empty">Abhi koi saved match nahi. Match khatm karke save karo, yahan history banegi.</p>';
    return;
  }
  box.innerHTML=list.map(function(m,i){
    return '<div class="saved-item"><p>'+esc(m.text)+"<br><small>"+esc(m.when)+
      '</small></p><button type="button" data-del="'+i+'" aria-label="Saved match hatao">Hatao</button></div>';
  }).join("");
  box.querySelectorAll("[data-del]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var l=getSaved(); l.splice(parseInt(btn.getAttribute("data-del"),10),1);
      try{localStorage.setItem(SAVE_KEY,JSON.stringify(l))}catch(e){}
      renderSaved(); toast("Saved match hata diya.");
    });
  });
}

document.querySelectorAll(".ball-btn").forEach(function(btn){
  btn.addEventListener("click",function(){addBall(btn.getAttribute("data-ball"))});
});
$("undo").addEventListener("click",undo);
$("endInnings").addEventListener("click",function(){
  if(state.done)return;
  finishInnings(false);
});
$("newMatch").addEventListener("click",function(){
  state=freshState(); persist(); render();
  toast("Naya match tayyaar — "+state.teamA+" batting karega.");
});
["teamA","teamB"].forEach(function(id){
  $(id).addEventListener("change",function(){
    var a=($("teamA").value||"Team A").trim()||"Team A";
    var b=($("teamB").value||"Team B").trim()||"Team B";
    if(state.cur.balls===0&&state.innings===1&&!state.done){
      state.teamA=a; state.teamB=b; state.cur.team=a;
    }else{
      toast("Team naam agle naye match se lagega.");
      $("teamA").value=state.teamA; $("teamB").value=state.teamB;
    }
    persist(); render();
  });
});
$("oversLimit").addEventListener("change",function(){
  if(state.cur.balls===0&&state.innings===1&&!state.done){
    state.oversLimit=parseInt($("oversLimit").value,10)||10;
  }else{
    toast("Overs agle naye match se badlenge.");
    $("oversLimit").value=String(state.oversLimit);
  }
  persist(); render();
});
$("copySummary").addEventListener("click",function(){
  var text="🏏 "+summaryText();
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){toast("Summary copy ho gayi!")},
      function(){toast("Copy nahi hua — summary select karke copy karo.")});
  }else toast("Copy nahi hua — summary select karke copy karo.");
});
$("saveMatch").addEventListener("click",function(){
  if(state.cur.balls===0&&!state.first){toast("Pehle kuch balls to daalo!");return}
  var list=getSaved();
  list.unshift({text:summaryText(),
    when:new Date().toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})});
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(list.slice(0,20)))}catch(e){}
  renderSaved(); toast("Match save ho gaya ✓");
});
document.addEventListener("keydown",function(e){
  if(e.target.tagName==="INPUT"||e.target.tagName==="SELECT"||e.target.tagName==="TEXTAREA")return;
  var k=e.key.toUpperCase();
  if(["0","1","2","3","4","6"].indexOf(k)>-1)addBall(k);
  else if(k==="W")addBall("W");
  else if(k==="D")addBall("WD");
  else if(k==="N")addBall("NB");
  else if(k==="U")undo();
});
render();
})();
