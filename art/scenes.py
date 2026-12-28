"""Render the five regional illustrations using only the Python standard library."""
from pathlib import Path
from math import sin,cos,pi
from random import Random
out=Path(__file__).resolve().parents[1]/'site'
night='#08152e'
ink='#0d1a34'
gold='#ffda92'
def rect(x,y,w,h,c,r=0):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" rx="{r}"/>'
def path(d,c='none',l='none',w=1):
 return f'<path d="{d}" fill="{c}" stroke="{l}" stroke-width="{w}"/>'
def dot(x,y,r,c):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def group(s,x=0,y=0,k=1,angle=0,op=1):
 return f'<g opacity="{op}" transform="translate({x} {y}) rotate({angle}) scale({k})">{s}</g>'
def use(i,x,y,k=1,a=0):
 return f'<use href="#{i}" transform="translate({x} {y}) rotate({a}) scale({k})"/>'
def grad(i,*colors):
 return f'<linearGradient id="{i}" x2="0" y2="1">'+''.join(f'<stop offset="{j/(len(colors)-1):.3f}" stop-color="{c}"/>' for j,c in enumerate(colors))+'</linearGradient>'
def rays(r,n=5):
 return 'M'+' '.join(f'{r*(1 if i%2==0 else .42)*sin(i*pi/n):.1f},{-r*(1 if i%2==0 else .42)*cos(i*pi/n):.1f}' for i in range(n*2))+'Z'
def begin(slug,middle,horizon):
 global s,rng
 rng=Random(2027)
 s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 650" width="1000" height="650" stroke-linejoin="round" stroke-linecap="round"><defs>'+grad('sky',night,middle,horizon,night)+grad('metal','#fce1a2','#96b4bf','#254066','#dc8871',night)+grad('lamp','#eb5648','#ffaf52','#fff7bc')+grad('shade','transparent',night)
 s+='<radialGradient id="halo"><stop stop-color="#ffad49" stop-opacity=".68"/><stop offset="1" stop-color="#ff903d" stop-opacity="0"/></radialGradient><g id="star">'+path(rays(6,4),gold)+'</g></defs>'+rect(0,0,1000,650,'url(#sky)')
 for i in range(65):s+=use('star',rng.randrange(1000),rng.randrange(420),rng.choice([.14,.22,.46,.7]))
def finish(slug):
 d=out/slug;d.mkdir(exist_ok=True)
 (d/'scene.svg').write_text(s+rect(0,548,1000,102,'url(#shade)')+'</svg>')
def city():
 global s
 s+='<defs><pattern id="wins" width="26" height="60" patternUnits="userSpaceOnUse">'+rect(3,4,14,21,'#ffd58c')+rect(3,35,14,19,'#82b6cf')+'</pattern></defs>'
 for x in range(0,1000,54):
  y=rng.randrange(180,350);s+=rect(x,y,55,310,'#223352')+group(rect(x+2,y+5,49,262,'url(#wins)'),op=rng.choice([.22,.54,.09]))
def road():
 global s
 s+=rect(0,466,1000,184,ink)
 for i in range(115):
  s+=group(rect(rng.randrange(1000),rng.randrange(469,649),rng.randrange(7,119),rng.randrange(1,4),rng.choice([gold,'#c07392','#349ea8'])),op=.25)
def windows(n,w,h):
 a=''
 for i in range(n):
  x=i*(w+6)
  a+=rect(x,0,w,h,ink,4)+rect(x+3,3,w-6,h-7,'url(#lamp)',3)+rect(x,h//3,w,3,ink)
  if i%3:a+=dot(x+w//2,h-23,8,ink)+rect(x+w//2-11,h-16,22,16,ink,6)
 return a
# Looking down the street towards a rainy junction. Keep the centre in shade.
begin('speakers','#34227d','#ea4978')
s=s.replace('width="1000"','preserveAspectRatio="none" width="1000"')
pink,ice,red,amber='#ff4faa','#53f9ff','#ff454e','#ffaf59'
s+='<defs>'+grad('alley','#080b2b','#362279','#ae3ea1','#517ae8')+grad('road','#505a9a','#21173f','#0e1026')
for i,c in enumerate([pink,ice,red,amber,'#8882ff']):
 s+=f'<radialGradient id="a{i}"><stop stop-color="{c}" stop-opacity=".72"/><stop offset=".5" stop-color="{c}" stop-opacity=".21"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
s+='<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>'
s+='<pattern id="grate" width="10" height="4" patternUnits="userSpaceOnUse">'+rect(0,0,10,4,'#171432')+rect(0,1,10,1,'#463956')+'</pattern>'
s+='<g id="ac">'+rect(0,0,32,19,'#0c0920')+rect(2,2,28,14,'#514069')+dot(11,9,6,'#161227')+path('M20 4h8m-8 3h8m-8 3h8m-8 3h8',l='#201632')+'</g>'
s+='<g id="night-window">'+rect(0,0,50,45,'#070e26')+rect(2,2,46,40,'currentColor')+path('M16 0V45M33 0V45M0 14H50',l='#11102c',w=2)+rect(-1,44,52,3,'#5d4678')+'</g>'
s+='</defs>'
s+=rect(0,0,1000,500,'url(#alley)')
for i in range(72):s+=use('star',rng.randrange(230,780),rng.randrange(300),rng.choice([.14,.25,.43]))
s+=dot(372,100,78,'url(#a4)')+path('M382 79A23 23 0 1 0 394 110A25 25 0 0 1 382 79','#fff3ed')
for x in range(258,760,32):
 y=rng.randrange(163,325)
 s+=rect(x,y,36,480-y,'#292659')+path(f'M{x} {y}h19v-8h9v8h6',l='#94669e')
 for c in [ice,pink,amber]:
  s+=group(path(''.join(f'M{x+rng.randrange(5)*6} {rng.randrange(y,465)}h3' for _ in range(17)),l=c,w=2),op=.4)
s+=rect(0,470,1000,180,'url(#road)')
# Towers, split AC units and street shops in diminishing scale.
for side in [0,1]:
 a=''
 for j,x in enumerate([407,366,310,240,143,0]):
  width=[34,42,57,71,98,144][j]
  foot=482+int(65*(1-x/440)**1.8)
  floor=int(width*.69)
  col=['#201c49','#180f33','#2c1a46','#171538','#29163c','#19132c'][j]
  a+=rect(x,-5,width,foot+5,col)
  a+=path(f'M{x+width} 0V{foot}M{x+7} 0V{foot}',l='#533052',w=2)
  for y in range(foot-floor*2, -floor, -floor):
   for k in range(2):
    color=rng.choice(['#28244b','#30204c','#192142','#131630','#4c517c','#2c477a','#ab5980'])
    a+=f'<g color="{color}">'+use('night-window',x+int(width*(.06+k*.46)),y,round(width/127,2))+'</g>'
   a+=path(f'M{x} {y-7}h{width}',l='#080a22',w=4)
   if rng.random()>.34:a+=use('ac',x+width//2,y+int(width*.3),round(width/100,2))
  a+=rect(x,foot-floor,width,floor,'#090c23')
  a+=rect(x+5,foot-floor+6,width//2-3,floor-6,'url(#grate)')
  a+=rect(x+width//2+4,foot-floor+4,width//2-9,floor-5,[pink,ice,amber][(j+side)%3])
  a+=path(f'M{x} {foot-floor}h{width}l-5 -10h-{width}Z','#241437','#a6517d',1.3)
  for k in range(5):
   a+=rect(x+int(width*(.54+k*.09)),foot-floor+9,3,floor-8,'#141530')
  a+=path(f'M{x} {foot-7}h{width}v12h-{width}Z','#15112c','#72548d')
  a+=group(dot(x+width//2,foot-floor//2,width,'url(#a%d)'%((j+side)%3)),op=.55)
 s+='<g transform="'+('translate(1000 0) scale(-1 1)' if side else 'translate(0 0)')+'">'+a+'</g>'
s+=dot(500,460,225,'url(#a4)')
for i in range(9):
 y=rng.randrange(-90,145)
 s+=path(f'M0 {y}Q{rng.randrange(300,650)} {y+240} 1000 {rng.randrange(-90,150)}',l='#0f0922',w=rng.choice([1,2,3]))
# Compensate for portrait screens without downloading a second illustration.
s+='<style>@media(max-aspect-ratio: 1/1){.billboard{transform-box:fill-box;transform-origin:center;transform:scale(1.24,.56)}}</style>'
def sign(x,y,label,en,size,color,trim,angle,vertical=False):
 w,h=(size+16,size*len(label)+26) if vertical else (size*len(label)+18,int(size*1.55)+12)
 base=rect(5,6,w,h,'#07091d',5)+rect(0,0,w,h,'#150c28',5)
 rods=path(f'M{w//2} 0v-22L{w} 4M6 0v-20L{w//2} 0',l='#07071a',w=3)
 tubes=f'<rect x="3" y="3" width="{w-6}" height="{h-6}" rx="4" fill="none" stroke="{trim}" stroke-width="2"/>'
 for i,ch in enumerate(label):
  tx=w//2 if vertical else 9+size*(i+.5)
  ty=size*(i+.98)+5 if vertical else size+3
  tubes+=f'<text x="{tx}" y="{ty}" font-size="{size*.88:.1f}" text-anchor="middle" font-family="serif" font-weight="bold" fill="{color}" stroke="{color}" stroke-width=".55">{ch}</text>'
 if not vertical:tubes+=f'<text x="{w/2}" y="{h-7}" fill="{trim}" font-size="{size*.33:.1f}" letter-spacing="1.4" text-anchor="middle" font-family="sans-serif">{en}</text>'
 glow=group(dot(w//2,h//2,max(w,h),'url(#a%d)'%[pink,ice,red,amber].index(color)),op=.55)
 return '<g class="billboard">'+group(glow+rods+base+'<g filter="url(#blur)">'+tubes+'</g>'+tubes,x,y,1,angle)+'</g>'
for spec in [
 (359,341,'粥麵','NOODLES',15,amber,red,4),(586,318,'冰室','',16,ice,pink,-2,True),
 (287,297,'茶樓','',22,pink,ice,0,True),(676,337,'金記','GOLD',21,red,amber,-8),
 (202,174,'賓館','',26,ice,pink,1,True),(769,240,'麻雀','',27,amber,pink,-2,True),
 (77,307,'夜上海','NIGHT',26,pink,ice,5),(822,312,'雲吞麵','NOODLES',28,ice,red,-6),
 (17,126,'百樂','',51,red,amber,1,True),(936,75,'卡拉OK','',42,pink,ice,-1,True),
 (-21,44,'金龍酒家','GOLDEN DRAGON',49,red,ice,9),(735,131,'星光冰室','STARLIGHT',46,pink,ice,-10),
 (93,160,'夜明珠','',35,ice,red,-2,True),(864,203,'茶餐廳','',32,red,amber,2,True),
 (6,372,'砵蘭街','PORTLAND ST',33,amber,pink,3),(868,385,'小食','SNACKS',33,pink,ice,-4)]:
 s+=sign(*spec)
# Lamps, umbrellas and pools of reflected colour.
for x,y,sc in [(178,306,1),(820,331,.88),(334,394,.53),(620,415,.39)]:
 s+=group(path('M0 200V13Q0 0 15 0H46',l='#0c1028',w=5)+dot(44,4,85,'url(#a3)')+rect(30,0,27,6,'#ffe7ac',3),x,y,sc)
# Glass shopfronts reflected in continuous wet stone. Keep pools of light
# and paving in perspective all the way to the foot of the taxi lane.
s+=path('M0 542L439 481H561L1000 542V650H0Z','#120e2b')
for side,col in [(0,ice),(1,pink)]:
 a=''
 for j,(x,y,k) in enumerate([(7,532,1.5),(138,510,1.1),(247,492,.85),(328,487,.52),(389,481,.34)]):
  tint=[1,2,3,0,1][(j+side)%5]
  a+=f'<ellipse cx="{x+20}" cy="{y+32}" rx="{65*k}" ry="{100*k}" fill="url(#a{tint})" opacity=".58"/>'
  a+=group(path('M0 0L22-3L-14 112H-62Z','url(#a%d)'%tint),x+20,y,k,op=.75)
 for x in range(-80,550,60):
  a+=path(f'M{x} 590L{454+(x-500)*.09:.2f} 480',l='#8889c044',w=.9)
 for y in (491,499,510,525,544,566):
  a+=path(f'M0 {y}H500',l='#07062399',w=1.6)
  a+=path(f'M0 {y+1}H500',l='#b891ff45',w=.8)
 # Narrow continuous light strips inlaid into the steps.
 for d in ['M-10 568L443 483','M-10 577L460 483']:
  a+=group(path(d,l=col,w=10),op=.12)+group(path(d,l=col,w=4),op=.3)+path(d,l=col,w=1.4)
 for x,y,k in [(65,549,1.1),(211,522,.79),(309,502,.53),(396,490,.27)]:
  lamp=path('M0 0V-72Q0-85 14-85H36',l='#080b22',w=5)
  lamp+=path('M2-4V-73Q2-83 15-83H31',l=col,w=.85)+rect(-5,-10,10,10,'#130c25',1)
  lamp+=dot(28,-84,58,'url(#a3)')+path('M16-82L-25 0H75L36-82Z','#ffce8023')+rect(14,-87,25,6,'#ffbe6d',2)+rect(15,-85,23,3,'#fff9d1',1)
  lamp+=f'<ellipse cx="24" cy="2" rx="63" ry="9" fill="url(#a3)"/>'
  a+=group(lamp,x,y,k)
 s+='<g transform="'+('translate(1000 0) scale(-1 1)' if side else 'translate(0 0)')+'">'+a+'</g>'
s+=rect(0,580,1000,70,'#0c0c23')
for x,k in [(120,1),(213,2),(678,1),(874,0)]:
 s+=f'<ellipse cx="{x}" cy="589" rx="184" ry="62" fill="url(#a{k})" opacity=".56"/>'
s+=path('M0 580H1000M0 586H1000',l='#ffc372',w=1.3)
for x in range(-10,1000,100):s+=group(path(f'M{x} 629h55',l='#caa1cf',w=3),op=.42)
finish('speakers')
begin('about','#493563','#fc8861')
s+=dot(714,250,97,'#ffde98')
city();road()
s+=path('M0 10Q460 223 1000 20','none',ink,4)
parol=dot(0,0,145,'url(#halo)')+dot(0,0,66,'#982e48')+dot(0,0,62,'#ed924a')+dot(0,0,54,ink)+path(rays(74),'#ffb331','#ffed9e',3)+path(rays(43),'#e74d39')+path(rays(22),'#ffeaae')
for i in (-1,1):parol+=group(path('M0 0Q-17 30 4 75L8 49L18 66L10 5Z','#f96d47',gold),i*40,52,.78,-i*14)
for x,y,k in [(312,102,.6),(512,115,1.14),(857,66,.86)]:s+=path(f'M{x} {y}v61','none',ink,2)+group(parol,x,y+51,k)
jeep=''
for x in (92,398):jeep+=dot(x,148,50,night)+dot(x,148,30,'url(#metal)')+dot(x,148,17,ink)
jeep+=path('M0 145V10H337L370 65L466 72L499 109V148H454Q398 50 342 148H150Q92 50 36 148Z','url(#metal)',gold,2)+rect(-9,-6,350,15,'#ee6150',7)+group(windows(6,44,55),9,11)+path('M317 10H333L362 63H317Z',ink)+rect(0,70,362,21,'#ce3843')+rect(145,105,195,27,'#17878c')+rect(464,101,30,17,gold,4)+dot(487,109,56,'url(#halo)')
for x in range(34,350,37):jeep+=group(path(rays(10),gold),x,81)
s+=group(jeep,282,314,1.16);finish('about')
begin('community','#184f68','#df8560')
s+=dot(629,249,92,'#ffe4a2')
for i in range(2):s+=path('M0 400Q190 180 385 324T790 294T1100 354V500H0Z',['#2d5360','#14354b'][i]).replace('<path ',f'<path transform="translate({-120*i} {42*i})" ')
for x,y,k in [(120,320,.85),(370,300,1.12),(752,291,1.22),(905,339,.79)]:
 a=rect(-87,49,174,99,ink)+group(windows(5,24,49),-71,67)+path('M-132 54Q-50 43 0-45Q41 35 132 54Q122 70 100 66H-109Z','#892f37',gold,3)+path('M-118 40Q-108 72-13-46L0-82L12-45Q91 58 118 40L99 53H-98Z',ink,'#d89d57',2)
 for z in range(-80,100,25):a+=rect(z,128,5,70,ink)
 s+=group(a,x,y,k)
s+=rect(0,450,1000,200,'#0a3046')
for i in range(165):
 x=rng.randrange(1000);s+=group(rect(x,rng.randrange(452,650),rng.randrange(8,65),2,gold if abs(x-635)<84 else '#58c8b9'),op=rng.choice([.18,.43]))
for x,y,k in [(275,120,.6),(482,203,.55),(719,95,.81),(896,154,.5),(589,157,.27),(386,255,.2)]:
 s+=group(dot(0,0,121,'url(#halo)')+path('M-25-31Q0-42 25-31L19 26H-19Z','url(#lamp)',gold)+path('M-19 26Q0 19 19 26Q0 33-19 26',gold),x,y,k,-6)
boat=path('M-148-35Q-30 6 155-47Q137 8 73 15H-87Q-129 11-148-35',ink,'#fbb778',3)+path('M-117-12L-94-75H57L92-22M-175 23L-82-53','none',ink,5)+path('M-123-69Q-72-125 78-74L91-60H-133Z','#cb5b41',gold,2)+dot(34,-45,9,ink)+rect(22,-37,24,22,ink,7)+dot(-21,-49,10,gold)+dot(-21,-49,40,'url(#halo)')
s+=group(boat,337,501,.66)+group(boat,692,559,1.09);finish('community')
begin('venue','#19545b','#dd9066')
s+='<defs><pattern id="tile" width="38" height="38" patternUnits="userSpaceOnUse">'+rect(0,0,38,38,'#095067')+group(path(rays(19,8),'#f3d59e')+dot(0,0,7,'#d87a72'),19,19)+'</pattern></defs>'
for j,(color,trim) in enumerate([('#db9b91','#834957'),('#90d1ca','#19737b'),('#ffe0ae','#c36251'),('#9cbbe1','#435089')]):
 a=rect(0,24,251,460,color)+rect(-5,33,261,17,trim)+rect(0,56,251,6,'#fcdfac')+rect(0,231,251,10,trim)+rect(0,244,251,59,'url(#tile)')+rect(-7,303,265,19,'#ffdeab')
 a+=path('M0 30H56Q125-60 195 30H250V36H0Z',color,trim,5)+group(path(rays(25,8),trim)+dot(0,0,8,gold),125,14)
 for x in [50,125,200]:
  a+=group(path('M-29 136V25A29 29 0 0 1 29 25V136Z',trim,'#fff3cf',4)+path('M-24 26A24 24 0 0 1 24 26Z',gold)+path('M0 26L-15 6M0 26V2M0 26L15 6M0 35V130','none',ink,2)+''.join(rect(t,q,20,3,ink) for t in (-23,3) for q in range(37,130,7)),x,83)
 a+=path('M23 482V420A102 90 0 0 1 227 420V482',ink,'#ffeac5',8)+group(windows(4,33,64),51,398)+rect(0,479,250,10,trim)
 for x in (3,232):a+=rect(x,67,15,159,'#ffedcb')+rect(x,326,14,144,'#ffe5bf')
 s+=group(a,60+j*250,113+(j%2)*20)
finish('venue')
begin('schedule','#6c3041','#f69746')
s+='<defs><pattern id="wax" width="66" height="66" patternUnits="userSpaceOnUse">'+rect(0,0,66,66,'#341d36')+''.join(group(path('M0 0Q-11-29 0-31Q11-29 0 0','#8b4542',gold)+dot(0,-20,3,gold),33,33,1,45+j*90) for j in range(4))+dot(33,33,5,gold)+'</pattern></defs>'
s+=dot(595,343,243,'url(#lamp)')+dot(595,343,213,'#ffe6aa')
for j in range(2):
 a=path('M0 0Q110 160 0 471L203 647H-20V0Z','url(#wax)',gold,4)
 s+=group(a,1000 if j else 0,0,'-1 1' if j else '1')
s+=rect(0,0,1000,72,'url(#wax)')+rect(0,73,1000,4,gold)
puppet=path('M0 0Q-115-41-62-160Q-77-101-17-112L37-158L22-109L66-123L36-78L51-49L125-15L53-23L48-2L14 11L-5 56Q14 124 53 128L37 154L99 234L-69 228L-51 134Q-85 85-40 52Z',ink,'#ac582d',3)+dot(22,-46,8,gold)+dot(25,-46,4,ink)+path('M-38 73L-103 153L-23 188M-6 68L81 129L128 49M128 49L154 37M127 48L132 19','none',ink,11)+path('M-19 189L-127 367M128 49L176 348M0 164V364','none',ink,3)
for j in range(10):puppet+=dot(8-j*5,-72+int(9*sin(j*.4)),3,gold)+dot(-35+8*j,163+int(sin(j)*5),2,gold)
for x,y in [(-103,153),(81,129),(-38,73)]:puppet+=dot(x,y,4,gold)
puppet+=group(path(rays(29,8),gold)+dot(0,0,13,ink),-21,121)
s+=group(puppet,426,282,.96,5)+group(puppet,747,325,'-.77 .77',-8)+rect(0,524,1000,150,'url(#wax)')+rect(0,516,1000,8,gold)
finish('schedule')
