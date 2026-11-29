# Generates a HyperFrames 1080x1920 project: index.html + compositions/s1..s10.html
# Run from the project root (needs assets/ in place):  python3 gen.py && npx hyperframes lint
# Style = mix of refs: n1 (grid canvas, dashed boxes, camera pans, B&W cutouts), n2 (vignette, grain,
# swoosh bands, serif-italic small + heavy sans big, polaroids on a string, rounded video cards, black highlight),
# n3 (one-colour flood, giant outlined word, starburst corners), Joseph (stepper 1-2-3, word-by-word blur captions).
# Every word time (data-t / w(text, t)) is LOCAL to its scene = VO word start (words.json) - scene start.
import json, os, subprocess
TOTAL_LIM = 47.0
ACC = "#C8325A"; INK = "#161616"
W, H = 1080, 1920
SCENES = []  # (id, start, dur, body_html, script_js, push)

CSS = """
#root{position:absolute;inset:0;overflow:hidden;font-family:Inter,sans-serif;color:%(ink)s}
.cam{position:absolute;inset:0}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse 80%% 62%% at 50%% 46%%,#F7F7F7 0%%,#E8E8E8 55%%,#B9B9B9 100%%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(0,0,0,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.06) 2px,transparent 2px);background-size:120px 120px;background-position:center;-webkit-mask-image:radial-gradient(ellipse 62%% 46%% at 50%% 48%%,#000 25%%,transparent 92%%);mask-image:radial-gradient(ellipse 62%% 46%% at 50%% 48%%,#000 25%%,transparent 92%%)}
.w{display:inline-block;opacity:0;white-space:pre}
.ser{font-family:'Playfair Display',serif;font-style:italic;font-weight:400}
.serb{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;letter-spacing:-.02em}
.sans{font-family:Inter,sans-serif;font-weight:800;letter-spacing:-.04em}
.acc{color:%(acc)s}
.mute{color:#6f6f6f}
.line{position:absolute;left:60px;right:60px;line-height:1;white-space:nowrap}
.c{text-align:center}.l{text-align:left}.r{text-align:right}
.cut{position:absolute;filter:drop-shadow(0 38px 36px rgba(0,0,0,.30))}
.hl{background:%(ink)s;color:#fff;padding:0 .12em .04em}
.dbox{display:inline-block;border:3px dashed #8a8a8a;padding:.06em .22em .12em;border-radius:6px}
""" % {"ink": INK, "acc": ACC}

def w(text, t, cls=""):
    return f'<span class="w {cls}" data-t="{t:.2f}">{text}</span>'

def line(y, parts, size, cls="ser", align="c", extra=""):
    # parts: list of (text, t, extra_cls) ; joined with spaces
    spans = " ".join(w(p[0], p[1], p[2] if len(p) > 2 else "") for p in parts)
    return f'<div class="line {align} {cls}" style="top:{y}px;font-size:{size}px;{extra}">{spans}</div>'

SWOOSH = '''<svg class="swoosh" width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">
<path d="M-260 560 C 260 260, 760 980, 1360 620" fill="none" stroke="#D4D4D4" stroke-width="120" stroke-linecap="round"/>
<path class="dash" d="M-200 760 C 320 470, 760 1180, 1320 860" fill="none" stroke="#9c9c9c" stroke-width="3" stroke-dasharray="14 12"/>
<path d="M1300 1500 C 900 1350, 600 1900, 120 1700" fill="none" stroke="#CDCDCD" stroke-width="90" stroke-linecap="round"/>
</svg>'''

BURST = lambda x, y, s, rot, col: f'''<svg class="burst" width="{s}" height="{s}" viewBox="0 0 100 100" style="position:absolute;left:{x}px;top:{y}px;transform:rotate({rot}deg)">
<path d="M50 0 L56 38 L92 8 L62 44 L100 50 L62 56 L92 92 L56 62 L50 100 L44 62 L8 92 L38 56 L0 50 L38 44 L8 8 L44 38 Z" fill="{col}"/></svg>'''

COMMON_JS = """
const S='[data-composition-id="%(id)s"] ';
const q=s=>Array.from(document.querySelectorAll(S+s));
const tl=gsap.timeline({paused:true});
q('.w').forEach(el=>{const t=+el.dataset.t;tl.fromTo(el,{opacity:0,filter:'blur(12px)'},{opacity:1,filter:'blur(0px)',duration:0.16,ease:'power3.out'},t);});
tl.fromTo(S+'.cam',{scale:1},{scale:%(push)s,duration:%(dur)s,ease:'power1.inOut'},0);
q('.dash').forEach(el=>tl.fromTo(el,{strokeDashoffset:0},{strokeDashoffset:-260,duration:%(dur)s,ease:'none'},0));
"""
def whip_out(at, sel=".cam"):  # exit: horizontal whip with motion blur
    return f"tl.fromTo(S+'.stage',{{x:0,filter:'blur(0px)'}},{{x:-1150,filter:'blur(18px)',duration:0.26,ease:'power3.in'}},{at});\n"
def whip_in():
    return "tl.fromTo(S+'.stage',{x:1150,filter:'blur(18px)'},{x:0,filter:'blur(0px)',duration:0.3,ease:'power3.out'},0);\n"
def blur_out(at):
    return f"tl.fromTo(S+'.stage',{{opacity:1,filter:'blur(0px)'}},{{opacity:0,filter:'blur(10px)',duration:0.2,ease:'power2.in'}},{at});\n"
def blur_in():
    return "tl.fromTo(S+'.stage',{opacity:0,filter:'blur(14px)'},{opacity:1,filter:'blur(0px)',duration:0.22,ease:'power3.out'},0);\n"

def scene(sid, start, dur, body, js, push=1.035):
    SCENES.append((sid, start, dur, body, js, push))

# ---------- S1 HOOK 0.0–3.0 : n2 swoosh + circle video + serif/sans stack
scene("s1", 0.0, 3.0, f'''
<div class="bg"></div>{SWOOSH}
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 <div id="s1-circ" style="position:absolute;left:200px;top:760px;width:680px;height:680px;border-radius:50%;overflow:hidden;box-shadow:0 40px 60px rgba(0,0,0,.35)">
  <video id="s1-v" class="clip" data-start="0" data-duration="3" src="assets/broll/backyard.mp4" muted playsinline style="width:100%;height:120%;object-fit:cover;margin-top:-10%"></video>
 </div>
 <svg id="s1-ring" width="800" height="800" viewBox="0 0 800 800" style="position:absolute;left:140px;top:700px"><circle cx="400" cy="400" r="380" fill="none" stroke="#8d8d8d" stroke-width="3" stroke-dasharray="10 12"/></svg>
 {line(250,[("Por que",0.02),("o amor",0.45),("entre",0.86)],74)}
 {line(330,[("primos",1.14,"")],250,"sans")}
 {line(590,[("é tão",1.62),("forte?",1.94,"acc serb")],96)}
</div></div>''', """
tl.fromTo('#s1-circ',{scale:0.55,y:380,rotation:-8},{scale:1,y:0,rotation:0,duration:0.7,ease:'expo.out'},0.0);
tl.fromTo('#s1-ring',{rotation:-90,opacity:0},{rotation:20,opacity:1,duration:2.9,ease:'power2.out'},0.1);
""" + whip_out(2.74))

# ---------- S2 3.0–6.4 : n1 dashed box + strike + pinky cutout
scene("s2", 3.0, 3.4, f'''
<div class="bg"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(300,[("Não é só",0.0)],80)}
 <div class="line c sans" style="top:400px;font-size:190px"><span class="dbox w" data-t="0.55" id="s2-box" style="position:relative">{w("sangue",0.6)}<span id="s2-strike" style="position:absolute;left:4%;right:4%;top:52%;height:16px;background:{ACC};transform-origin:left center;transform:rotate(-5deg) scaleX(0)"></span></span></div>
 {line(690,[("é",1.54),("infância",1.76,"sans")],170,"ser")}
 {line(880,[("dividida.",2.28,"acc")],120)}
 <img id="s2-pinky" class="cut" src="assets/img/pinky_cut.png" style="left:90px;top:1080px;width:900px">
</div></div>''', whip_in() + """
tl.fromTo('#s2-strike',{scaleX:0,rotation:-5},{scaleX:1,rotation:-5,duration:0.22,ease:'power3.out'},1.2);
tl.fromTo('#s2-box',{opacity:1},{opacity:0.38,duration:0.25,ease:'power2.out',immediateRender:false},1.32);
tl.fromTo('#s2-pinky',{y:520,opacity:0},{y:0,opacity:1,duration:0.6,ease:'expo.out'},1.7);
""" + blur_out(3.18))

# ---------- S3 6.4–10.7 : album cutout + stack
scene("s3", 6.4, 4.3, f'''
<div class="bg"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(230,[("Primos são os",0.10)],76)}
 {line(320,[("primeiros",1.18)],150,"sans")}
 {line(470,[("amigos",1.70,"acc")],150,"sans")}
 <img id="s3-album" class="cut" src="assets/img/album_cut.png" style="left:110px;top:640px;width:860px">
 {line(1180,[("que a vida",2.12),("escolhe",2.82,"hl"),("por você.",3.44)],72)}
</div></div>''', blur_in() + """
tl.fromTo('#s3-album',{scale:0.8,rotation:-10,y:120,opacity:0},{scale:1,rotation:-3,y:0,opacity:1,duration:0.8,ease:'expo.out'},0.05);
tl.fromTo('#s3-album',{rotation:-3},{rotation:2,duration:3.4,ease:'sine.inOut',immediateRender:false},0.85);
""" + whip_out(4.04))

# ---------- S4 10.7–16.9 : polaroids on a string, camera pans (n2 + n1)
def polaroid(i, x, rot, src, vstart, vdur, cap):
    return f'''<div id="s4-p{i}" style="position:absolute;left:{x}px;top:380px;width:620px;transform-origin:50% -60px">
  <svg width="40" height="90" style="position:absolute;left:290px;top:-70px"><rect x="10" y="0" width="20" height="80" rx="10" fill="none" stroke="#555" stroke-width="5"/></svg>
  <div style="background:#fafafa;padding:30px 30px 150px;box-shadow:0 34px 50px rgba(0,0,0,.32);transform:rotate({rot}deg)">
   <div style="width:560px;height:600px;overflow:hidden;background:#222"><video id="s4-v{i}" class="clip" data-start="{vstart}" data-duration="{vdur}" src="assets/broll/{src}.mp4" muted playsinline style="width:100%;height:100%;object-fit:cover"></video></div>
   <div class="ser" style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:46px;color:#222">{cap}</div>
  </div></div>'''
scene("s4", 10.7, 6.2, f'''
<div class="bg"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 <div id="s4-track" style="position:absolute;left:0;top:0;width:3200px;height:1920px">
  <svg width="3200" height="400" style="position:absolute;left:0;top:200px"><path id="s4-string" d="M-100 120 Q 800 230 1600 130 T 3300 140" fill="none" stroke="#444" stroke-width="4" stroke-dasharray="16 10"/></svg>
  {polaroid(1, 230, -4, "lunch", 0.1, 5.0, w("Férias",0.14)+" "+w("na casa",0.82)+" "+w("da vó",1.26))}
  {polaroid(2, 1230, 3, "fort", 1.9, 4.3, w("segredos",2.04)+" "+w("depois da",2.52)+" "+w("meia-noite",3.08))}
  {polaroid(3, 2230, -2, "scold", 4.2, 2.0, w("e a mesma",3.9)+" "+w("bronca",4.64,"serb acc")+" "+w("pros dois",5.42))}
 </div>
</div></div>''', whip_in() + """
[[1,0.1],[2,1.95],[3,4.2]].forEach(([i,t])=>tl.fromTo('#s4-p'+i,{y:-420,rotation:-22},{y:0,rotation:0,duration:0.9,ease:'back.out(1.5)'},t));
tl.fromTo('#s4-track',{x:0,filter:'blur(0px)'},{x:-1000,duration:0.6,ease:'power2.inOut'},1.85);
tl.fromTo('#s4-track',{filter:'blur(0px)'},{filter:'blur(10px)',duration:0.3,ease:'power2.in',yoyo:true,repeat:1,immediateRender:false},1.85);
tl.fromTo('#s4-track',{x:-1000},{x:-2000,duration:0.6,ease:'power2.inOut',immediateRender:false},4.1);
tl.fromTo('#s4-track',{filter:'blur(0px)'},{filter:'blur(10px)',duration:0.3,ease:'power2.in',yoyo:true,repeat:1,immediateRender:false},4.1);
""" + blur_out(5.98), push=1.02)

# ---------- S5 16.9–22.4 : brain + orbit words + dashed connector to boxes (n1)
scene("s5", 16.9, 5.5, f'''
<div class="bg"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(190,[("O cérebro guarda",0.04)],70)}
 {line(270,[("tudo",0.98),("isso",1.20,"acc")],120,"sans")}
 <svg id="s5-ring" width="900" height="900" viewBox="0 0 900 900" style="position:absolute;left:90px;top:310px;transform:scale(.8)"><circle cx="450" cy="450" r="380" fill="none" stroke="#7a7a7a" stroke-width="2.5" stroke-dasharray="2400" stroke-dashoffset="2400"/></svg>
 <img id="s5-brain" class="cut" src="assets/img/brain_cut.png" style="left:300px;top:600px;width:480px">
 <div id="s5-o1" class="sans mute" style="position:absolute;left:130px;top:480px;font-size:58px">férias</div>
 <div id="s5-o2" class="sans mute" style="position:absolute;left:700px;top:560px;font-size:58px">segredos</div>
 <div id="s5-o3" class="sans mute" style="position:absolute;left:690px;top:1010px;font-size:58px">bronca</div>
 {line(1110,[("como uma coisa só:",1.56)],60,"ser")}
 <svg width="1080" height="80" style="position:absolute;left:0;top:1170px"><path id="s5-con" d="M540 0 C 540 30, 330 20, 330 50 M540 0 C 540 30, 760 20, 760 50" fill="none" stroke="#777" stroke-width="3" stroke-dasharray="10 10"/></svg>
 <div class="line c sans" style="top:1222px;font-size:88px"><span class="dbox w" data-t="3.20">{w("família",3.24)}</span> {w("+",3.86,"ser mute")} <span class="dbox w" data-t="4.34" style="border-color:{ACC}">{w("diversão",4.38,"acc")}</span></div>
</div></div>''', blur_in() + """
tl.fromTo('#s5-brain',{scale:0.7,opacity:0},{scale:1,opacity:1,duration:0.7,ease:'expo.out'},0.1);
tl.fromTo('#s5-ring circle',{strokeDashoffset:2400},{strokeDashoffset:0,duration:1.2,ease:'power2.inOut'},0.2);
[['#s5-o1',0.98],['#s5-o2',1.2],['#s5-o3',1.56]].forEach(([s,t])=>{
  tl.fromTo(s,{opacity:0,scale:0.6,filter:'blur(10px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:0.3,ease:'back.out(1.7)'},t);
});
tl.fromTo(['#s5-o1','#s5-o2','#s5-o3'],{opacity:1,scale:1},{opacity:0,scale:0.2,duration:0.35,ease:'power3.in',immediateRender:false},2.55);
tl.fromTo('#s5-o1',{x:0,y:0},{x:280,y:250,duration:0.35,ease:'power3.in',immediateRender:false},2.55);
tl.fromTo('#s5-o2',{x:0,y:0},{x:-280,y:180,duration:0.35,ease:'power3.in',immediateRender:false},2.55);
tl.fromTo('#s5-o3',{x:0,y:0},{x:-230,y:-240,duration:0.35,ease:'power3.in',immediateRender:false},2.55);
tl.fromTo('#s5-brain',{scale:1},{scale:1.08,duration:0.18,ease:'power2.out',yoyo:true,repeat:1,immediateRender:false},2.88);
tl.fromTo('#s5-con',{strokeDashoffset:400,opacity:0},{strokeDashoffset:0,opacity:1,duration:0.5,ease:'power2.out'},2.95);
""")

# ---------- S6 22.4–26.0 : colour flood (n3) + giant outlined word + starbursts + sisters cutout
scene("s6", 22.4, 3.6, f'''
<div class="bg"></div>
<div id="s6-flood" style="position:absolute;inset:0;background:{ACC}"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 <div id="s6-ghost" class="serb" style="position:absolute;left:-80px;top:700px;font-size:430px;line-height:1;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.38);white-space:nowrap">Irmãs Irmãs</div>
 {BURST(760,-120,460,12,'#ffffff')}{BURST(-180,1500,420,-20,'#ffffff')}
 <img id="s6-sis" class="cut" src="assets/img/sisters_cut.png" style="left:110px;top:1000px;width:860px;filter:grayscale(1) contrast(1.1) drop-shadow(0 30px 40px rgba(0,0,0,.35))">
 <div style="color:#fff">
 {line(220,[("E quase sempre,",0.12)],74)}
 {line(320,[("tudo começa com as",1.56)],74)}
 </div>
 <div class="line c serb" style="top:420px;font-size:250px;color:#fff"><span id="s6-big" style="display:inline-block">{w("irmãs.",2.64)}</span></div>
</div></div>''', """
tl.fromTo('#s6-flood',{clipPath:'circle(0% at 50% 55%)'},{clipPath:'circle(150% at 50% 55%)',duration:0.45,ease:'power2.inOut'},0);
tl.fromTo('#s6-ghost',{x:0},{x:-420,duration:3.6,ease:'none'},0);
tl.fromTo(S+'.burst',{scale:0,rotation:-40},{scale:1,rotation:0,duration:0.5,ease:'back.out(1.8)',stagger:0.08},0.2);
tl.fromTo('#s6-sis',{y:600},{y:0,duration:0.9,ease:'expo.out'},0.3);
tl.fromTo('#s6-big',{scale:1.25},{scale:1,duration:0.4,ease:'back.out(2)'},2.64);
""" + blur_out(3.38))

# ---------- S7 26.0–29.8 : rounded video card (n2) + black highlight
scene("s7", 26.0, 3.8, f'''
<div class="bg"></div>{SWOOSH}
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(205,[("Quando duas",0.06),("irmãs",0.58,"serb acc"),("são próximas,",1.06)],56)}
 <div id="s7-card" style="position:absolute;left:170px;top:320px;width:740px;height:760px;border-radius:56px;overflow:hidden;box-shadow:0 50px 70px rgba(0,0,0,.38)">
  <video id="s7-v" class="clip" data-start="0" data-duration="3.8" src="assets/broll/sisters.mp4" muted playsinline style="width:100%;height:100%;object-fit:cover"></video>
 </div>
 {line(1120,[("os filhos",1.98),("crescem",2.36,"sans")],100,"ser")}
 {line(1232,[("juntos.",2.86,"sans hl")],100,"ser")}
</div></div>''', blur_in() + """
tl.fromTo('#s7-card',{scale:0.6,opacity:0,filter:'blur(14px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:0.65,ease:'expo.out'},0.02);
""" + whip_out(3.54))

# ---------- S8 29.8–39.4 : stepper 1-2-3 (Joseph) + item visuals swapping
step = lambda i, x: f'<div id="s8-n{i}" style="position:absolute;left:{x}px;top:0;width:110px;height:110px;border-radius:50%;background:#fff;border:4px solid {INK};display:flex;align-items:center;justify-content:center;font:800 54px Inter;color:{INK}">{i}</div>'
CAL = f'''<div style="position:absolute;left:290px;top:0;width:500px;height:500px;border-radius:44px;background:#fff;box-shadow:0 40px 60px rgba(0,0,0,.28);overflow:hidden">
 <div style="height:130px;background:{ACC};color:#fff;font:800 64px Inter;display:flex;align-items:center;justify-content:center;letter-spacing:.08em">DOMINGO</div>
 <div style="font:800 250px Inter;color:{INK};text-align:center;line-height:330px;letter-spacing:-.05em">1º</div>
 <div class="ser" style="position:absolute;bottom:22px;left:0;right:0;text-align:center;font-size:44px;color:#777">de todo mês</div></div>'''
scene("s8", 29.8, 9.6, f'''
<div class="bg"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(200,[("Então, se você tem uma",0.29)],64)}
 {line(285,[("irmã:",1.98,"acc")],120,"serb")}
 <div style="position:absolute;left:0;top:450px;width:1080px;height:110px">
  <div style="position:absolute;left:300px;top:53px;width:480px;height:5px;background:#cfcfcf"></div>
  <div id="s8-bar" style="position:absolute;left:300px;top:53px;width:480px;height:5px;background:{ACC};transform-origin:left center;transform:scaleX(0)"></div>
  {step(1,245)}{step(2,485)}{step(3,725)}
 </div>
 <div id="s8-i1" style="position:absolute;left:0;top:630px;width:1080px;height:700px">{CAL}
  {line(540,[("marquem",2.84)],64)}{line(615,[("encontros fixos",3.22)],104,"sans")}</div>
 <div id="s8-i2" style="position:absolute;left:0;top:630px;width:1080px;height:700px;opacity:0">
  <img class="cut" src="assets/img/house_cut.png" style="left:250px;top:0;width:580px">
  {line(540,[("criem",4.64),("tradições",4.96,"sans")],96)}{line(645,[("só de vocês",5.52,"acc")],80)}</div>
 <div id="s8-i3" style="position:absolute;left:0;top:630px;width:1080px;height:700px;opacity:0">
  <div style="position:absolute;left:300px;top:0;width:480px;height:500px;border-radius:44px;overflow:hidden;box-shadow:0 40px 60px rgba(0,0,0,.3)"><video id="s8-v" class="clip" data-start="6.6" data-duration="3.0" src="assets/broll/fort.mp4" muted playsinline style="width:100%;height:100%;object-fit:cover"></video></div>
  {line(540,[("e deixem os primos",6.94)],64)}{line(615,[("dormirem juntos",8.12,"")],104,"sans")}</div>
</div></div>''', whip_in() + """
const act=(i,t)=>{tl.fromTo('#s8-n'+i,{backgroundColor:'#ffffff',color:'#161616',scale:1},{backgroundColor:'%(ink)s',color:'#ffffff',scale:1.12,duration:0.18,ease:'power3.out'},t);tl.fromTo('#s8-n'+i,{scale:1.12},{scale:1,duration:0.25,ease:'power2.out',immediateRender:false},t+0.18);};
act(1,2.84);act(2,4.64);act(3,6.94);
tl.fromTo('#s8-bar',{scaleX:0},{scaleX:0.5,duration:0.4,ease:'power2.inOut'},4.4);
tl.fromTo('#s8-bar',{scaleX:0.5},{scaleX:1,duration:0.4,ease:'power2.inOut',immediateRender:false},6.7);
tl.fromTo('#s8-i1',{opacity:0,y:60},{opacity:1,y:0,duration:0.4,ease:'expo.out'},2.7);
tl.fromTo('#s8-i1',{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(10px)',duration:0.2,ease:'power2.in',immediateRender:false},4.42);
tl.fromTo('#s8-i2',{opacity:0,scale:0.9},{opacity:1,scale:1,duration:0.4,ease:'expo.out'},4.5);
tl.fromTo('#s8-i2',{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(10px)',duration:0.2,ease:'power2.in',immediateRender:false},6.68);
tl.fromTo('#s8-i3',{opacity:0,scale:0.9},{opacity:1,scale:1,duration:0.4,ease:'expo.out'},6.76);
""" % {"ink": INK} + blur_out(9.38), push=1.02)

# ---------- S9 39.4–44.4 : gift cutout + glow + zoom-through
scene("s9", 39.4, 5.0, f'''
<div class="bg"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(210,[("Porque primo que",0.18)],70)}
 {line(300,[("cresce junto",1.10)],128,"sans")}
 <div id="s9-glow" style="position:absolute;left:300px;top:500px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.85) 35%,rgba(255,255,255,0) 70%)"></div>
 <img id="s9-gift" class="cut" src="assets/img/gift_cut.png" style="left:345px;top:470px;width:390px">
 <div class="line c" style="top:1010px"><span class="ser" style="font-size:80px">{w("vira",2.30)}</span> <span id="s9-big" class="serb acc" style="display:inline-block;font-size:200px">{w("irmão",2.66)}</span></div>
 {line(1250,[("que a vida deu de",3.08),("presente.",4.12,"serb")],66)}
</div></div>
<div id="s9-flash" style="position:absolute;inset:0;background:#F6F6F6;opacity:0"></div>''', blur_in() + """
tl.fromTo('#s9-gift',{y:200,scale:0.8,opacity:0},{y:0,scale:1,opacity:1,duration:0.8,ease:'expo.out'},0.1);
tl.fromTo('#s9-gift',{rotation:-2},{rotation:2,duration:1.1,ease:'sine.inOut',yoyo:true,repeat:3},0.9);
tl.fromTo('#s9-glow',{scale:0.4,opacity:0},{scale:1.4,opacity:1,duration:0.6,ease:'power2.out'},3.9);
tl.fromTo('#s9-big',{scale:1.3},{scale:1,duration:0.45,ease:'back.out(2)'},2.66);
tl.fromTo('#s9-glow',{scale:1.4},{scale:9,duration:0.42,ease:'power3.in',immediateRender:false},4.55);
tl.fromTo('#s9-flash',{opacity:0},{opacity:1,duration:0.25,ease:'power2.in'},4.72);
""", push=1.06)

# ---------- S10 44.4–47.0 : CTA button + cursor click (n1) + iris out
scene("s10", 44.4, 2.6, f'''
<div class="bg" style="background:#F6F6F6"></div><div class="grid"></div>
<div class="cam"><div class="stage" style="position:absolute;inset:0">
 {line(560,[("Manda isso",0.18)],80)}
 {line(660,[("pro seu",0.86),("primo.",1.24,"acc")],124,"sans")}
 <div id="s10-btn" style="position:absolute;left:250px;top:880px;width:580px;height:130px;border-radius:70px;background:#fff;border:5px solid {INK};box-shadow:0 12px 0 {INK};display:flex;align-items:center;justify-content:center;font:800 50px Inter;letter-spacing:.04em;color:{INK}">ENVIAR PRO PRIMO</div>
 <div id="s10-rip" style="position:absolute;left:470px;top:875px;width:140px;height:140px;border-radius:50%;border:5px solid {ACC};opacity:0"></div>
 <svg id="s10-cur" width="90" height="90" viewBox="0 0 100 100" style="position:absolute;left:520px;top:930px"><path d="M30 18 L30 78 L44 64 L54 86 L64 81 L54 60 L74 60 Z" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>
</div></div>
<div id="s10-iris" style="position:absolute;left:440px;top:860px;width:200px;height:200px;border-radius:50%;box-shadow:0 0 0 3000px #000;transform:scale(14)"></div>''', blur_in() + """
tl.fromTo('#s10-btn',{scale:0.6,opacity:0},{scale:1,opacity:1,duration:0.5,ease:'back.out(1.8)'},0.9);
tl.fromTo('#s10-cur',{x:330,y:420,opacity:0},{x:0,y:0,opacity:1,duration:0.6,ease:'power2.inOut'},1.0);
tl.fromTo('#s10-btn',{scale:1},{scale:0.93,duration:0.07,ease:'power2.out',immediateRender:false},1.65);
tl.fromTo('#s10-btn',{scale:0.93},{scale:1,duration:0.2,ease:'back.out(3)',immediateRender:false},1.72);
tl.fromTo('#s10-rip',{scale:0.3,opacity:1},{scale:1.6,opacity:0,duration:0.45,ease:'power2.out'},1.66);
tl.fromTo('#s10-iris',{scale:14},{scale:0,duration:0.45,ease:'power3.in'},2.1);
""", push=1.03)

# ---------- write scene files
os.makedirs("compositions", exist_ok=True)
for sid, start, dur, body, js, push in SCENES:
    html = f'''<template>
  <style>{CSS}</style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}" data-layout-allow-overlap data-layout-allow-overflow>
{body}
  </div>
  <script>
  (function(){{
{COMMON_JS % {"id": sid, "dur": dur, "push": push}}
{js}
window.__timelines["{sid}"]=tl;
  }})();
  </script>
</template>
'''
    open(f"compositions/{sid}.html", "w").write(html)

# ---------- SFX cue sheet (abs seconds, name, volume). Levels: whoosh ~0.25 (-12dB), textures ~0.45 (-7dB), riser/impact ~0.55 (-5dB)
SFX = [
 ("whoosh-short", 0.02, 0.28), ("pop", 1.14, 0.42),
 ("whoosh", 2.70, 0.26), ("click", 4.20, 0.45), ("pop", 4.76, 0.40),
 ("whoosh-short", 6.40, 0.25), ("whoosh", 10.42, 0.26), ("click-soft", 11.05, 0.5),
 ("whoosh-short", 12.62, 0.26), ("click-soft", 12.95, 0.5), ("whoosh-short", 14.86, 0.26), ("click-soft", 15.2, 0.5),
 ("pop", 17.88, 0.38), ("pop", 18.10, 0.38), ("pop", 18.46, 0.38), ("whoosh-short", 19.45, 0.25), ("click", 20.14, 0.45), ("pop", 21.28, 0.42),
 ("impact-bass-1", 22.40, 0.55), ("pop", 25.04, 0.42),
 ("whoosh-short", 26.0, 0.26), ("click", 28.86, 0.42), ("whoosh", 29.56, 0.26),
 ("click", 32.64, 0.48), ("whoosh-short", 34.25, 0.22), ("click", 34.44, 0.48), ("whoosh-short", 36.5, 0.22), ("click", 36.74, 0.48),
 ("impact-bass-2", 42.06, 0.5), ("sparkle", 43.52, 0.42), ("whoosh-cinematic", 43.6, 0.3),
 ("pop", 45.30, 0.4), ("click", 46.05, 0.55),
]
audio = ['<audio id="vo" class="clip" data-start="0" data-duration="46.4" data-volume="1" src="assets/vo/vo.wav" data-track-index="20"></audio>']
# risers: only the last ~2.4 s of the 10 s riser file, ending ON the transition frame (colour flood 22.4 / payoff 42.06)
audio.append('<audio id="riser1" class="clip" data-start="20.0" data-duration="2.4" data-media-start="7.6" data-volume="0.55" data-fade-in="0.6" src="assets/sfx/riser.mp3" data-track-index="21"></audio>')
audio.append('<audio id="riser2" class="clip" data-start="39.8" data-duration="2.25" data-media-start="7.75" data-volume="0.45" data-fade-in="0.6" src="assets/sfx/riser.mp3" data-track-index="21"></audio>')
for k, (n, t, v) in enumerate(SFX):
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'assets/sfx/{n}.mp3']))
    d = min(d, TOTAL_LIM - t)
    audio.append(f'<audio id="sfx{k}" class="clip" data-start="{t:.2f}" data-duration="{d:.2f}" data-volume="{v}" src="assets/sfx/{n}.mp3" data-track-index="{22 + k}"></audio>')

hosts = "\n".join(f'<div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{start}" data-duration="{dur}" data-track-index="{i+1}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:{i+1}"></div>' for i, (sid, start, dur, *_ ) in enumerate(SCENES))
TOTAL = 47.0
# film grain: deterministic jitter of a static noise PNG every 2 frames (no Math.random — render must be deterministic)
grain_js = "\n".join(f"tl.set('#grain-img',{{x:{(k*37)%120-60},y:{(k*53)%120-60}}},{k/15:.4f});" for k in range(int(TOTAL*15)))
index = f'''<!doctype html>
<html lang="pt-BR" data-composition-variables='[{{"id":"color-accent","type":"color","label":"Accent","default":"{ACC}"}}]'>
<head><meta charset="UTF-8"><meta name="viewport" content="width={W}, height={H}">
<script src="assets/vendor/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#E8E8E8}}
#grain{{position:absolute;inset:0;z-index:50;pointer-events:none;mix-blend-mode:overlay;opacity:.16;overflow:hidden}}
#grain-img{{position:absolute;left:-60px;top:-60px;width:1200px;height:2040px}}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
{hosts}
<div id="grain" class="clip" data-start="0" data-duration="{TOTAL}" data-track-index="15" data-layout-ignore><img id="grain-img" src="assets/img/grain.png"></div>
{chr(10).join(audio)}
</div>
<script>
const tl=gsap.timeline({{paused:true}});
{grain_js}
window.__timelines["main"]=tl;
</script>
</body></html>'''
open("index.html", "w").write(index)
print("ok", len(SCENES), "scenes")
