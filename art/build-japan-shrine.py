#!/usr/bin/env python3
"""Original Japan scene: digital woodcut in deterministic vector geometry."""
from math import cos, sin, pi
from pathlib import Path
from random import Random
root = Path(__file__).resolve().parents[1] / 'site'
random = Random(170311)
p=[]
def emit(s):p.append(s)
def path(d,f='none',s='none',w=1,o=1,extra=''):
 emit(f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" opacity="{o}" {extra}/>')
def ellipse(x,y,rx,ry,f,o=1):
 emit(f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" fill="{f}" opacity="{o:.3f}"/>')
def cedar(x,y,h,opacity):
 emit(f'<g opacity="{opacity:.2f}" transform="translate({x:.1f} {y:.1f}) scale({h/125:.2f})">')
 path('M-2 3L-1 -118L2 -125L4 3Z','#161a22')
 for i in range(11):
  v=i*8; width=(5+i*2.9)*random.uniform(.65,1.18)
  path(f'M 1 {-119+v} Q {-width*.43:.1f} {-109+v} {-width:.1f} {-106+v} Q {-width*.32:.1f} {-105+v} -1 {-107+v} Q {width*.40:.1f} {-101+v} {width*.94:.1f} {-103+v} Q {width*.45:.1f} {-108+v} 1 {-119+v}','#20242b')
 emit('</g>')
emit('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="jp-paper" x2="0" y2="1"><stop stop-color="#101b3c"/><stop offset=".23" stop-color="#53375b"/><stop offset=".46" stop-color="#d56863"/><stop offset=".62" stop-color="#faa169"/><stop offset="1" stop-color="#2e2337"/></linearGradient>
 <linearGradient id="jp-ember" x2="0" y2="1"><stop stop-color="#fff2c9"/><stop offset=".39" stop-color="#ffd296"/><stop offset="1" stop-color="#ff7853"/></linearGradient>
 <radialGradient id="jp-aura"><stop stop-color="#ffbd71" stop-opacity=".69"/><stop offset=".45" stop-color="#ff7a47" stop-opacity=".31"/><stop offset="1" stop-color="#fc646d" stop-opacity="0"/></radialGradient>
 <linearGradient id="jp-ridge" x2="0" y2="1"><stop stop-color="#915067"/><stop offset=".52" stop-color="#ee997c"/><stop offset=".85" stop-color="#765169"/></linearGradient>
 <linearGradient id="jp-haze" x2="0" y2="1"><stop stop-color="#392d53"/><stop offset=".61" stop-color="#86506b"/><stop offset="1" stop-color="#b8747e"/></linearGradient>
 <linearGradient id="jp-stairs" x2="0" y2="1"><stop stop-color="#ffac78"/><stop offset=".3" stop-color="#a15d51"/><stop offset="1" stop-color="#382c46"/></linearGradient>
 <radialGradient id="jp-pathlight"><stop stop-color="#ffd999" stop-opacity=".61"/><stop offset="1" stop-color="#ffa171" stop-opacity="0"/></radialGradient>
 <linearGradient id="jp-ink" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#151525"/><stop offset=".56" stop-color="#1b1a28"/><stop offset="1" stop-color="#3a262d"/></linearGradient>
 <linearGradient id="jp-ground" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#49373b"/><stop offset="1" stop-color="#141525"/></linearGradient>
 <linearGradient id="jp-stone" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aa7f73"/><stop offset=".53" stop-color="#4f474a"/><stop offset="1" stop-color="#262b35"/></linearGradient>
 <linearGradient id="jp-lacquer" x2="1" y2="0"><stop stop-color="#8d202b"/><stop offset=".16" stop-color="#da3024"/><stop offset=".57" stop-color="#fd5231"/><stop offset=".78" stop-color="#fd7241"/><stop offset="1" stop-color="#982032"/></linearGradient>
 <linearGradient id="jp-night" x2="1" y2="0"><stop stop-color="#121426" stop-opacity=".98"/><stop offset=".34" stop-color="#151128" stop-opacity=".81"/><stop offset=".49" stop-color="#231431" stop-opacity=".32"/><stop offset=".65" stop-color="#181525" stop-opacity="0"/></linearGradient>
 <pattern id="jp-fiber" width="11" height="8" patternUnits="userSpaceOnUse"><path d="M0 1H5M6 5h4M1 7h2" stroke="#f4cbab" stroke-opacity=".09" stroke-width=".45"/></pattern>
 <clipPath id="jp-disc"><circle cx="957" cy="340" r="137"/></clipPath>
 <g id="jp-lantern">
  <path d="M-26 0h50l-3-6h-43zM-18-7h34l-4-8h-23z" fill="url(#jp-stone)"/>
  <path d="M-7-14h15L6-35l3-20H-9l3 21zM-15-51h30l4-7h-38z" fill="url(#jp-stone)"/>
  <path d="M-15-59l2-23h26l2 23z" fill="#4b3e44"/>
  <path d="M-6-63v-15H6v15z" fill="#ffc788"/>
  <path d="M-5-67v-10h9l-4 11z" fill="#ffe7ad"/>
  <path d="M-25-80q19-8 23-19h5q7 12 23 18l-8 4h-36zM-6-99l6-11 7 11z" fill="url(#jp-stone)"/>
  <path d="M-23-80q15-6 23-16 7 9 23 15M-21-5h41M-7-17l2-19-3-13" fill="none" stroke="#c5a78d" stroke-width="1.1" stroke-opacity=".46"/>
 </g>
 <g id="jp-floret">
  <path d="M.2 .3C-1.7-2.5-2.8-4-2-5.9Q-1-7.8-.2-6.1Q.8-8 1.8-6q1.2 2-1.6 6.3z" fill="currentColor"/>
  <path d="M.2 .3C-1.7-2.5-2.8-4-2-5.9Q-1-7.8-.2-6.1Q.8-8 1.8-6q1.2 2-1.6 6.3z" fill="currentColor" transform="rotate(72)"/>
  <path d="M.2 .3C-1.7-2.5-2.8-4-2-5.9Q-1-7.8-.2-6.1Q.8-8 1.8-6q1.2 2-1.6 6.3z" fill="currentColor" transform="rotate(144)"/>
  <path d="M.2 .3C-1.7-2.5-2.8-4-2-5.9Q-1-7.8-.2-6.1Q.8-8 1.8-6q1.2 2-1.6 6.3z" fill="currentColor" transform="rotate(216)"/>
  <path d="M.2 .3C-1.7-2.5-2.8-4-2-5.9Q-1-7.8-.2-6.1Q.8-8 1.8-6q1.2 2-1.6 6.3z" fill="currentColor" transform="rotate(288)"/>
  <circle r="1.65" fill="#9e4056"/><path d="M-3-1l6 2M0-3v6" stroke="#ffe0ad" stroke-width=".35" stroke-opacity=".67"/>
 </g>
</defs>
<g id="japan-sky">
 <rect width="1440" height="900" fill="url(#jp-paper)"/>
 <ellipse cx="957" cy="343" rx="458" ry="336" fill="url(#jp-aura)"/>
 <circle cx="957" cy="340" r="137" fill="url(#jp-ember)"/>
 <circle cx="957" cy="340" r="141" fill="none" stroke="#e7a788" stroke-opacity=".37" stroke-width=".6"/>
 <g clip-path="url(#jp-disc)">''')
for i in range(34):
 y=224+i*7.2
 path(f'M807 {y:.1f}h300','none','#bb4550',.44,.15+((i%4)==0)*.21)
emit('</g>')
detail = Random(81)
# Tapered ribbons of twilight across the sky, layered as blocks of ink.
for x,y,w in [(542,248,280),(791,287,90),(458,308,327),(695,337,201),
              (1060,314,328),(1144,332,179),(1273,293,193),(723,185,154)]:
 path(f'M{x} {y} q{w*.4:.1f} -3 {w*.59:.1f} -6 h{w*.17:.1f} l{-w*.08:.1f} 4 L{x+w} {y} Z','#ffbc8e',o=.44)
 for j in range(3):
  path(f'M{x+detail.uniform(-48,31):.1f} {y+3*j+3} h{w*detail.uniform(.38,1.04):.1f}','none','#ffe0a9',detail.choice([.45,1,1.4]),.42)
for i in range(118):
 ellipse(detail.uniform(335,1450),detail.uniform(1,227),.82,.9,'#ffdaad',detail.uniform(.15,.7))
for i in range(18):
 x=random.uniform(430,1510); y=random.uniform(60,592); sx=random.uniform(26,190)
 path(f'M{x:.1f} {y:.1f}q{sx*.36:.1f} -2 {sx:.1f} .3','none','#f2c7a3',.54,random.uniform(.10,.31))
emit('</g>')
emit('<g id="japan-ridge">')
path('M405 551c121-55 184-57 237-93s86-92 139-104c58 39 86 57 139 69s75 64 146 75c112 15 181-112 269-143l105-50v355H0V551Z','url(#jp-ridge)')
for i in range(8):
 path(f'M538 {501+i*5}q120 -36 213 {-133+i*3}q20 -16 30 -11q66 53 151 71M1120 {491+i*4}q82 -15 178 {-107+i*4}l148 -74','none','#f4ac91',.64,.24)
path('M0 543q188-37 336-83 99-35 183-43 62 5 123 45 88 52 143 41 54-12 117 0 99 11 177-44 44-42 96-43 50 5 121 59 62 25 144 14v173H0Z','url(#jp-haze)')
for i in range(14):
 y=487+i*5
 path(f'M458 {y:.1f}Q656 {y-31:.1f} 769 {y+1:.1f}Q895 {y+37:.1f} 1080 {y+12:.1f}T1474 {y+4:.1f}','none','#d5ab91',.72,.10+(i%3)*.03)
path('M0 584q220-42 424-38t287 33q137 50 284-1t445-51v171H0z','#393744')
for x in range(515,1445,8):
 y=597+18*sin(x*.017)+7*cos(x*.106)+random.uniform(-6,6)
 h=random.choice([17,35,29,48,67,79,94])*random.uniform(.85,1.2)
 cedar(x,y,h,random.uniform(.22,.70))
for x in range(585,1455,18):
 if 857<x<1085:continue
 y=654+sin(x*.03)*11+random.uniform(-9,9); h=random.uniform(61,159)
 cedar(x,y,h,random.uniform(.48,.87))
emit('</g>')
emit('<g id="japan-approach">')
path('M0 682q206-91 369-68 137 19 211 43 146 36 378-86 159 20 251 55 114 34 231 8v266H0z','url(#jp-ground)')
# original miniature shrine behind the gate; just the eave, lattices, and lamps.
emit('<g transform="translate(1000 519)">')
path('M-75 29h151l16 22h-190Z','#362233')
for j in range(4):
 path(f'M{-73-j*6} {37+5*j} h{146+j*11}v2h-{146+j*11}Z','#ad6554')
path('M-79 34h167l-12-8H-66zM-57 28h116v-63H-57z','#362932')
path('M-107-34q25-7 51-33 30 9 54-6 27 14 58 6 21 25 56 32l-26 9H-86Z','#2d2630','#513641',1)
path('M-102-34q28-8 48-28 29 7 52-6 24 12 57 7 26 24 52 26','none','#d99a80',1,.54)
for x in range(-52,57,8):
 path(f'M{x} -27v51','none','#9a5a4c',1,.56)
path('M-10-18H10V23H-10z','#ffc775')
path('M-8-17h16V21H-8Z','#fff0b2')
path('M0-17V23m-8-13h16M-8-1H8M-8-11H8','none','#b15737',1.4)
ellipse(0,6,83,65,'url(#jp-aura)',.8)
path('M-19-24h38V25h-38z','none','#482e36',2)
emit('</g>')
path('M968 573Q989 573 1014 580Q1149 707 1426 900H454Q754 744 968 573Z','url(#jp-stairs)','#7c655e',.7,.80)
for x,y in [(933,591),(1077,633),(845,692),(1156,708),(734,801),(1246,815),(634,882)]:
 ellipse(x,y,(y-516)*.54,(y-510)*.12,'url(#jp-pathlight)',.72)
# horizontal treads follow quadratic distances down the hill
for i in range(31):
 t=i/30
 y=580+t*t*324
 left=970-(y-580)*1.48
 right=1014+(y-580)*1.22
 rise=1.1+6*t*t
 path(f'M{left:.2f} {y:.1f}Q{(left+right)/2:.2f} {y-4*t:.2f} {right:.2f} {y+2*t:.2f}L{right+1:.2f} {y+rise:.2f}Q{(left+right)/2:.2f} {y+rise-2*t:.2f} {left-1:.2f} {y+rise:.2f}Z','#252636')
 path(f'M{left+1:.2f} {y:.1f}Q{(left+right)/2:.2f} {y-4*t:.2f} {right:.2f} {y+2*t:.2f}','none','#ffc18e',.42+.85*t,.54)
 for j in range(3):
  xx=random.uniform(left+4,right-4); ll=min(random.uniform(3,70),right-xx)
  path(f'M{xx:.1f} {y+rise*1.4:.1f}h{ll:.1f}','none','#c39782',.6,random.uniform(.10,.37))
# Wind-blown petals rest on the horizontal stair treads.
for i in range(137):
 y=detail.uniform(612,905)
 x=detail.choice([970-(y-580)*1.48,1014+(y-580)*1.22])+detail.gauss(0,(y-580)*.43)
 r=detail.uniform(.007,.022)*(y-525)
 ellipse(x,y,r,r*.36,detail.choice(['#ffacac','#e77289','#fff3ce']),detail.uniform(.33,.90))
for i,(x,y,scale) in enumerate([(914,598,.35),(1066,609,.42),(889,638,.56),(1109,650,.63),(792,694,.83),(1192,715,.98),(680,794,1.29),(1311,801,1.48),(574,890,1.8),(1438,887,1.95)]):
 emit(f'<ellipse cx="{x}" cy="{y-72*scale}" rx="{70*scale:.2f}" ry="{55*scale:.2f}" fill="url(#jp-aura)" opacity="{.36+min(i,6)*.04:.2f}"/><use href="#jp-lantern" transform="translate({x} {y}) scale({scale})" />')
for i in range(130):
 x=random.uniform(459,1440); y=random.uniform(610,912)
 if 970-(y-580)*1.5<x<1014+(y-580)*1.22:continue
 l=random.choice([1,2,3,5,9]);c=random.choice(['#583b46','#6c4b4c','#312b3a','#79514d','#936258'])
 ellipse(x,y,l,l*.25,c,random.uniform(.19,.60))
emit('</g>')
emit('''<g id="japan-shrine">
<!-- Lacquered myojin torii. Negative space remains open to the approach. -->
<path d="M813 673q110-12 187-7 95-6 196 1l31 17q-187 3-440 3z" fill="#272534" opacity=".62"/>
<path d="M818 666l8-7h48l11 5-1 10h-66zM1107 665l8-7h48l9 6-1 9h-64z" fill="url(#jp-stone)"/>
<path d="M828 658l15-246h31l-5 245zM1121 412h32l13 246h-41z" fill="url(#jp-lacquer)" stroke="#653531" stroke-width="2"/>
<path d="M829 658l5-62h36l-1 62zM1124 596h38l4 62h-41z" fill="#272331"/>
<path d="M834 599l12-179m22 34-3 133m259-133 3 132m22-167 10 168" stroke="#ffba77" stroke-opacity=".83" fill="none" stroke-width="1.6"/>
<path d="M851 452l-6 91m4 12-1 32m300-97 4 76m1 6 1 15" stroke="#713d37" fill="none" stroke-width=".65" stroke-opacity=".8"/>
<path d="M800 475l37-5h320l36 6-2 18-31 2H833l-35-2z" fill="#68352e"/>
<path d="M797 471l37-7h326l35 7-2 14-36 4H832l-35-3z" fill="url(#jp-lacquer)" stroke="#793631" stroke-width="1.7"/>
<path d="M805 474l31-6h322l27 6M802 481l34 3h322l29-3" stroke="#ee9275" stroke-opacity=".56" fill="none" stroke-width="1"/>
<path d="M788 392q54 23 208 19t211-20l-10 24q-48 17-201 18t-199-17z" fill="url(#jp-lacquer)" stroke="#713731" stroke-width="2"/>
<path d="M765 373q58 29 231 28t235-29l-8 10-24 19q-68 21-203 21t-202-21l-23-16z" fill="#2d2730" stroke="#513a43" stroke-width="2"/>
<path d="M773 377q63 25 223 24t227-24M789 393q60 21 208 22t209-22M809 415q69 13 187 13t191-14" stroke="#ffb780" stroke-opacity=".90" fill="none" stroke-width="1.15"/>
<path d="M867 430l-10 8-7 126m292-134 8 9 7 125" stroke="#f9b085" stroke-opacity=".29" fill="none" stroke-width="1.25"/>
<path d="M980 426h35v39h-35z" fill="#571f26" stroke="#ffb06f" stroke-width="1.6"/>
<path d="M983 429h29v33h-29z" fill="#2c1d31" stroke="#d67c4c" stroke-width=".7"/>
<use href="#jp-floret" transform="translate(997.5 445.5) scale(1.7)" color="#ffc578"/>
<path d="M829 655h40m255 0h41m-41-55h38m-328 0h35" stroke="#ffa568" fill="none" stroke-width="1.35" opacity=".92"/>
<path d="M833 495h41l-.5 12-34-4-7 88-3 5Zm287 0h38l3 101-3-5-7-88-31 4z" fill="#671a28" opacity=".72"/>
<path d="M834 591h35m255 0h38m-328 15h35m255 0h38" stroke="#ffbd7b" fill="none" stroke-width=".65"/>
<path d="M843 419l-1 18h32v-12m247 0v12h33l-1-18" fill="#36202f" stroke="#a95236" stroke-width="1"/>
<path d="M844 433h28m251 0h29" stroke="#ffc985" stroke-width="1.1"/>
<!-- Twisted straw strung beneath the lintel. -->
<path d="M867 496Q997 528 1127 496" fill="none" stroke="#51252b" stroke-width="6"/>
<path d="M867 495Q997 527 1127 495" fill="none" stroke="#c6824e" stroke-width="4.4"/>
<path d="M867 494Q997 526 1127 494" fill="none" stroke="#ffce88" stroke-width="2.3" stroke-dasharray="1.6 2.4"/>
</g>
<g id="japan-branches">
<path d="M1478 35Q1379 115 1256 133Q1081 165 1027 202Q996 230 970 249Q995 207 1015 191Q1124 131 1248 120Q1365 86 1446 14ZM1464 167Q1396 173 1320 215Q1255 252 1158 241Q1223 237 1261 219Q1318 177 1436 145ZM1469 62Q1396 15 1279 10Q1374-1 1475 37Z" fill="#2b2435"/>
<path d="M1408 69Q1348 109 1247 126T1047 186M1319 113Q1279 101 1219 71T1131 49M1247 129Q1221 152 1184 174t-66 18M1355 198Q1333 187 1304 176L1259 170M1270 214Q1267 239 1229 265T1170 282M1109 156Q1082 138 1045 128t-37-29m52 86q-37 8-62 31t-39 68M1220 74q-14-21-38-26m21 20q-30-12-69-4m65 106q-43-4-63 8m88 89-19 28m-16-80q-30-6-50-5" fill="none" stroke="#4d3547" stroke-width="2.6"/>
<path d="M1415 64Q1348 102 1277 118Q1210 129 1154 148M1172 237q64 0 94-20 43-30 109-47M1297 108q-39-12-73-31M1186 171l-24 13-32 9M1054 184q-51 16-74 47" fill="none" stroke="#c38375" stroke-width="1" stroke-opacity=".53"/>
''')
cluster=[(987,236,14,14),(958,265,15,10),(1017,104,14,8),(1041,124,20,10),(1029,199,24,13),(1068,175,23,8),(1104,149,18,8),(1123,191,29,9),(1146,176,35,13),(1125,51,34,12),(1159,62,30,12),(1191,51,25,9),(1218,70,18,8),(1238,93,29,12),(1210,152,20,11),(1188,170,20,12),(1247,169,24,11),(1284,176,23,7),(1264,222,22,12),(1242,250,27,12),(1225,268,29,12),(1193,282,26,10),(1173,282,18,9),(1194,240,27,11),(1143,239,20,12),(1305,112,25,11),(1342,87,32,15),(1388,61,35,13),(1413,100,37,17),(1438,151,31,13),(1432,42,31,16),(1358,25,35,15),(1301,13,25,11),(1394,185,33,11),(1366,186,24,12)]
for x,y,spread,k in cluster:
 for j in range(k):
  xx=x+random.gauss(0,spread*.60); yy=y+random.gauss(0,spread*.37)
  scale=random.uniform(.43,1.32); rot=random.uniform(0,359)
  col=random.choice(['#efa8ac','#cd637e','#ffced1','#eb92a2','#ffdfcc','#de7188','#a34969'])
  emit(f'<use href="#jp-floret" transform="translate({xx:.1f} {yy:.1f}) rotate({rot:.1f}) scale({scale:.2f})" color="{col}" opacity="{random.uniform(.72,1):.2f}"/>')
emit('</g><g id="japan-petals">')
for i in range(8):
 x=random.uniform(613,1440); y=random.uniform(205,787); s=random.uniform(.27,1.46)
 op=random.uniform(.23,.79) if x>780 else random.uniform(.12,.38)
 emit(f'<path d="M-5 1C-3-3 0-4 3-3Q3-1 5-2Q3 4-5 1Z" fill="{random.choice(["#f6c4bb","#e8a4a7","#c9859b","#ffe1c0"])}" opacity="{op:.2f}" transform="translate({x:.1f} {y:.1f}) rotate({random.uniform(0,359):.1f}) scale({s:.2f})"/>')
emit('</g>')
# First line and left subhead remain legible. Accent on architectural, not editorial side.
emit('<g id="japan-ink" pointer-events="none"><rect width="1440" height="900" fill="url(#jp-fiber)" opacity=".62"/><rect width="1440" height="900" fill="url(#jp-night)"/></g></svg>')
(root/'japan-shrine.svg').write_text(''.join(p)+'\n',encoding='utf-8')
