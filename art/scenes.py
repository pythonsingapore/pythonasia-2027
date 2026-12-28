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
begin('speakers','#453568','#e4667c')
s+=dot(644,192,105,'#ffca94')
city()
for x,y,col in [(60,125,'#fc7b9d'),(190,50,'#58dfed'),(340,225,'#ffc16b'),(809,94,'#fa7997'),(928,3,'#ffbf66')]:
 s+=rect(x,y,124,487,'#18233c')+rect(x+7,y+4,112,451,'url(#wins)')
 for j in range(y+30,466,40):s+=rect(x,j,124,12,ink)
 s+=rect(x-36,y+53,68,194,ink,5)+path(f'M{x-29} {y+60}h54v180h-54Z','none',col,3)
 for j in range(3):s+=group(path('M-16 15L-3 0L-16-15M1 15L14 0L1-15','none',col,4),x-2,y+92+j*55,1,90)
road()
for x in [382,400,877,895]:s+=path(f'M637 422L{x} 640','none','#aaa0b4',3)
s+=path('M0 119Q466 205 1000 53M0 92Q444 182 1000 32M522 138L637 253','none',ink,4)
tram=rect(28,292,45,51,ink,12)+rect(199,292,45,51,ink,12)+rect(0,0,272,316,'#11616a',20)+rect(3,5,266,116,'#f3cb9c',17)+group(windows(5,45,87),12,25)+rect(0,120,272,6,gold)+group(windows(5,45,78),12,161)+rect(0,246,272,4,gold)+rect(0,300,272,13,'#0b2332',6)+rect(89,128,94,27,ink,5)+'<text x="136" y="149" fill="#ffdc95" font-family="monospace" font-size="22" text-anchor="middle">2027</text>'
for x in [41,231]:tram+=dot(x,275,12,ink)+dot(x,275,10,'#fff9bf')+dot(x,275,66,'url(#halo)')
s+=group(tram,504,197,1.06,-2)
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
