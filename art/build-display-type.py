#!/usr/bin/env python3
"""Build three original Orchid Press Latin titling faces, no upstream font assets.

Glyph paths below are hand-authored skeletons. Their brush treatments evoke three
different print objects, not imitations of Japanese or Traditional Chinese script.
Rebuild: python -m pip install 'fonttools[woff]' && python build.py OUTPUT_DIR
"""
from pathlib import Path
from math import cos, hypot, pi, sin
import re
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple

def configure_brotli():
    """Use system Brotli if the optional Python wheel is unavailable."""
    import fontTools.ttLib.woff2 as woff2
    if woff2.haveBrotli:
        return
    from ctypes import CDLL, POINTER, byref, c_char_p, c_int, c_size_t, c_void_p, create_string_buffer
    from ctypes.util import find_library
    from types import SimpleNamespace
    en=find_library('brotlienc')
    de=find_library('brotlidec')
    if not en or not de: return
    enc,dec=CDLL(en),CDLL(de)
    enc.BrotliEncoderMaxCompressedSize.argtypes=(c_size_t,)
    enc.BrotliEncoderMaxCompressedSize.restype=c_size_t
    enc.BrotliEncoderCompress.argtypes=(c_int,c_int,c_int,c_size_t,c_char_p,POINTER(c_size_t),c_void_p)
    enc.BrotliEncoderCompress.restype=c_int
    dec.BrotliDecoderDecompress.argtypes=(c_size_t,c_char_p,POINTER(c_size_t),c_void_p)
    dec.BrotliDecoderDecompress.restype=c_int
    def compress(data,mode=0):
        size=c_size_t(enc.BrotliEncoderMaxCompressedSize(len(data)))
        dst=create_string_buffer(size.value)
        if not enc.BrotliEncoderCompress(11,22,mode,len(data),data,byref(size),dst):
            raise ValueError('System Brotli could not encode font')
        return dst.raw[:size.value]
    def decompress(data):
        capacity=max(len(data)*4,1024)
        while capacity<=32*1024**2:
            size=c_size_t(capacity)
            dst=create_string_buffer(capacity)
            if dec.BrotliDecoderDecompress(len(data),data,byref(size),dst)==1:
                return dst.raw[:size.value]
            capacity*=2
        raise ValueError('System Brotli could not decode font')
    woff2.brotli=SimpleNamespace(compress=compress,decompress=decompress,MODE_FONT=2,MODE_TEXT=1)
    woff2.haveBrotli=True

class OutlineUnion:
    """Unite overlapping nib sweeps with system GEOS (optional build step)."""
    def __init__(self):
        from ctypes import CDLL, POINTER, c_double, c_int, c_uint, c_void_p, c_char_p
        from ctypes.util import find_library
        lib=find_library('geos_c')
        self.lib=CDLL(lib) if lib else None
        if not self.lib: return
        p,i,u,d=c_void_p,c_int,c_uint,c_double
        types={
          'initGEOS':(None,p,p), 'GEOSWKTReader_create':(p,),
          'GEOSWKTReader_destroy':(None,p), 'GEOSWKTReader_read':(p,p,c_char_p),
          'GEOSUnaryUnion':(p,p), 'GEOSGeom_destroy':(None,p),
          'GEOSGeomTypeId':(i,p),'GEOSGetNumGeometries':(i,p),'GEOSGetGeometryN':(p,p,i),
          'GEOSGetExteriorRing':(p,p),'GEOSGetNumInteriorRings':(i,p),'GEOSGetInteriorRingN':(p,p,i),
          'GEOSGeom_getCoordSeq':(p,p),'GEOSCoordSeq_getSize':(i,p,POINTER(u)),
          'GEOSCoordSeq_getX':(i,p,u,POINTER(d)), 'GEOSCoordSeq_getY':(i,p,u,POINTER(d)),
        }
        for method,(result,*arguments) in types.items():
            fn=getattr(self.lib,method);fn.argtypes=arguments;fn.restype=result
        self.lib.initGEOS(None,None)
    def __call__(self,contours):
        if not self.lib or not contours:
            return [(c,False) for c in contours]
        from ctypes import byref, c_double, c_uint
        g=self.lib
        strings=[]
        for c in contours:
            xy=','.join(f'{x:.5f} {y:.5f}' for x,y in c+[c[0]])
            strings.append('POLYGON (('+xy+'))')
        data=('GEOMETRYCOLLECTION ('+','.join(strings)+')').encode()
        reader=g.GEOSWKTReader_create()
        parsed=g.GEOSWKTReader_read(reader,data)
        g.GEOSWKTReader_destroy(reader)
        if not parsed: return [(c,False) for c in contours]
        union=g.GEOSUnaryUnion(parsed)
        g.GEOSGeom_destroy(parsed)
        if not union: return [(c,False) for c in contours]
        def points(ring):
            seq=g.GEOSGeom_getCoordSeq(ring)
            size,x,y=c_uint(),c_double(),c_double()
            g.GEOSCoordSeq_getSize(seq,byref(size))
            out=[]
            for n in range(size.value-1):
                g.GEOSCoordSeq_getX(seq,n,byref(x));g.GEOSCoordSeq_getY(seq,n,byref(y))
                out.append((x.value,y.value))
            return out
        result=[]
        def read(poly):
            if g.GEOSGetNumGeometries(poly)==0: return
            kind=g.GEOSGeomTypeId(poly)
            if kind==3:
                ext=g.GEOSGetExteriorRing(poly)
                if not ext: return
                result.append((points(ext),False))
                for n in range(g.GEOSGetNumInteriorRings(poly)):
                    result.append((points(g.GEOSGetInteriorRingN(poly,n)),True))
            elif kind in (6,7):
                for n in range(g.GEOSGetNumGeometries(poly)):
                    read(g.GEOSGetGeometryN(poly,n))
        try: read(union)
        finally: g.GEOSGeom_destroy(union)
        return result or [(c,False) for c in contours]

configure_brotli()
union_outlines=OutlineUnion()


# Space-separated paths; M is an open stroke, Z closes, D dots.
# F is an engraved terminal on the most recent point (where the design calls for one).
# The capital height is 12 design units, x-height 8.35.
GLYPHS={
'A':(9.2,'M .5 0 F L 4.6 12 8.7 0 F M 2.0 4.55 L 7.2 4.55'),
'B':(8.7,'M 1 0 F L 1 12 F M 1 12 L 4.8 12 C 8.6 12 9.2 6.35 4.5 6.35 L 1 6.35 M 4.5 6.35 C 9.5 6.35 9.6 0 4.75 0 L 1 0'),
'C':(9.25,'M 8.6 10.1 C 7.7 11.55 6.55 12.05 4.8 12.05 C -0.8 12.05 -.75 -.05 4.9 -.05 C 6.7 -.05 8.1 .7 8.85 2.0'),
'D':(9.2,'M 1 0 F L 1 12 F M 1 12 L 3.8 12 C 11 12 11 0 3.8 0 L 1 0'),
'E':(7.6,'M 1 0 F L 1 12 F M 1 12 L 7.0 12 M 1 6.35 L 6.25 6.35 M 1 0 L 7.2 0'),
'F':(7.45,'M 1 0 F L 1 12 F L 7.0 12 M 1 6.35 L 5.95 6.35'),
'G':(9.6,'M 8.8 10.05 C 7.9 11.55 6.7 12.05 4.75 12.05 C -.9 12.05 -.9 -.05 4.85 -.05 C 6.6 -.05 8.0 .7 8.85 1.65 L 8.85 5.7 5.45 5.7'),
'H':(9.4,'M 1 0 F L 1 12 F M 8.4 0 F L 8.4 12 F M 1 6.2 L 8.4 6.2'),
'I':(4.5,'M 2.25 0 F L 2.25 12 F'),
'J':(6.8,'M 5.8 12 F L 5.8 3.5 Q 5.8 -.06 2.6 -.06 Q 1.2 -.06 .45 1.25'),
'K':(8.65,'M 1 0 F L 1 12 F M 7.85 12 F L 1 4.85 M 4.1 8.12 L 8.05 0 F'),
'L':(7.5,'M 1 12 F L 1 0 F L 7.08 0'),
'M':(11.2,'M 1 0 F L 1 12 F 5.6 4.1 10.2 12 F 10.2 0 F'),
'N':(9.4,'M 1 0 F L 1 12 F 8.4 0 F 8.4 12 F'),
'O':(9.7,'M 4.85 12.08 C 10.75 12.08 10.75 -.08 4.85 -.08 C -1.05 -.08 -1.05 12.08 4.85 12.08 Z'),
'P':(8.35,'M 1 0 F L 1 12 F M 1 12 L 4.52 12 C 9.3 12 9.3 5.6 4.52 5.6 L 1 5.6'),
'Q':(9.7,'M 4.85 12.08 C 10.75 12.08 10.75 -.08 4.85 -.08 C -1.05 -.08 -1.05 12.08 4.85 12.08 Z M 5.65 3.15 L 9.2 -1.25'),
'R':(8.65,'M 1 0 F L 1 12 F M 1 12 L 4.55 12 C 9.1 12 9.1 5.9 4.55 5.9 L 1 5.9 M 4.15 5.9 L 8.0 0 F'),
'S':(8.15,'M 7.5 10.2 C 6.5 12.4 1 13 .83 9.0 C .75 5.15 7.55 7.4 7.55 3.15 C 7.55 -.85 2.1 -.75 .65 1.7'),
'T':(8.3,'M .45 12 L 7.85 12 M 4.15 12 L 4.15 0 F'),
'U':(9.3,'M .9 12 F L .9 4.3 C .9 -1.6 8.4 -1.6 8.4 4.3 L 8.4 12 F'),
'V':(9.1,'M .45 12 F L 4.55 0 8.65 12 F'),
'W':(12.75,'M .5 12 F L 3.0 0 6.38 8.65 9.75 0 12.25 12 F'),
'X':(8.75,'M .55 0 F L 8.2 12 F M .55 12 F L 8.2 0 F'),
'Y':(8.7,'M .5 12 F L 4.35 5.8 8.2 12 F M 4.35 5.8 L 4.35 0 F'),
'Z':(8.5,'M .65 12 L 7.9 12 .6 0 7.9 0'),
'a':(7.05,'M .9 7.0 Q 2.05 8.45 3.6 8.45 Q 6.05 8.45 6.05 5.9 L 6.05 0 F M 6.05 5.22 C 3.0 5.55 .75 4.35 .75 2.35 C .75 -.45 4.65 -.88 6.05 2.2'),
'b':(7.45,'M 1 12 F L 1 0 F M 1 6.1 C 2.1 8.0 3.35 8.45 4.15 8.45 C 8.15 8.45 8.15 -.07 4.15 -.07 Q 2.6 -.07 1 1.9'),
'c':(6.85,'M 6.2 7.06 Q 5.3 8.45 3.8 8.45 C -.42 8.45 -.42 -.07 3.8 -.07 Q 5.35 -.07 6.35 1.28'),
'd':(7.55,'M 6.55 12 F L 6.55 0 F M 6.55 6.15 Q 5.45 8.45 3.5 8.45 C -.52 8.45 -.52 -.07 3.5 -.07 Q 5.55 -.07 6.55 1.92'),
'e':(7.0,'M .85 4.5 L 6.2 4.5 Q 6.2 8.45 3.65 8.45 C -.55 8.45 -.65 -.05 3.8 -.05 Q 5.4 -.05 6.27 1.12'),
'f':(5.65,'M 2 0 F L 2 9.1 Q 2 12.05 4.0 12.05 Q 4.8 12.05 5.4 11.46 M .55 8.1 L 4.85 8.1'),
'g':(7.55,'M 6.53 8.3 F L 6.53 .0 Q 6.53 -3.15 3.45 -3.15 Q 1.95 -3.15 1.05 -2.31 M 6.53 6.2 Q 5.3 8.45 3.65 8.45 C -.5 8.45 -.5 -.05 3.65 -.05 Q 5.25 -.05 6.53 1.9'),
'h':(7.35,'M 1 12 F L 1 0 F M 1 6.02 Q 2.25 8.45 4.2 8.45 Q 6.35 8.45 6.35 5.5 L 6.35 0 F'),
'i':(3.18,'M 1.59 8.2 F L 1.59 0 F D 1.59 10.98'),
'j':(3.5,'M 2.0 8.22 F L 2.0 -1.05 Q 2 -3.12 -.05 -3.12 D 2 10.98'),
'k':(6.95,'M 1 12 F L 1 0 F M 6.0 8.25 F L 1 2.91 M 3.3 5.4 L 6.3 0 F'),
'l':(3.45,'M 1.7 12 F L 1.7 0 F'),
'm':(10.75,'M 1 8.25 F L 1 0 F M 1 6.3 Q 2.1 8.45 3.65 8.45 Q 5.3 8.45 5.3 5.65 L 5.3 0 F M 5.3 6.2 Q 6.6 8.45 8.05 8.45 Q 9.75 8.45 9.75 5.65 L 9.75 0 F'),
'n':(7.35,'M 1 8.25 F L 1 0 F M 1 6.15 Q 2.5 8.45 4.23 8.45 Q 6.35 8.45 6.35 5.7 L 6.35 0 F'),
'o':(7.35,'M 3.675 8.47 C 7.9 8.47 7.9 -.07 3.675 -.07 C -.55 -.07 -.55 8.47 3.675 8.47 Z'),
'p':(7.5,'M 1 8.25 F L 1 -3.1 F M 1 6.15 Q 2.35 8.45 4.08 8.45 C 8.2 8.45 8.2 -.07 4.08 -.07 Q 2.35 -.07 1 1.92'),
'q':(7.5,'M 6.5 8.25 F L 6.5 -3.1 F M 6.5 6.15 Q 5.15 8.45 3.42 8.45 C -.7 8.45 -.7 -.07 3.42 -.07 Q 5.15 -.07 6.5 1.92'),
'r':(5.3,'M 1 8.25 F L 1 0 F M 1 5.55 Q 2.6 9.08 4.92 8.2'),
's':(6.35,'M 5.72 7.1 C 4.85 8.92 .78 9.02 .76 6.28 C .72 3.5 5.68 4.97 5.68 2.18 C 5.68 -.43 1.82 -.76 .65 1.13'),
't':(5.2,'M 2.0 10.55 L 2 2.5 Q 2 -.83 4.85 .33 M .52 8.08 L 4.85 8.08'),
'u':(7.4,'M 1 8.25 F L 1 2.82 Q 1 -.07 3.18 -.07 Q 5.1 -.07 6.4 2.25 M 6.4 8.25 F L 6.4 0 F'),
'v':(7.0,'M .5 8.25 F L 3.5 0 6.5 8.25 F'),
'w':(9.55,'M .45 8.25 F L 2.65 0 4.78 6.55 6.9 0 9.1 8.25 F'),
'x':(6.9,'M .55 8.25 F L 6.35 0 F M 6.35 8.25 F L .55 0 F'),
'y':(7.05,'M .52 8.25 F L 3.45 .18 M 6.55 8.25 F L 2.5 -2.03 Q 2.13 -3.2 .85 -3.1'),
'z':(6.4,'M .6 8.25 L 5.8 8.25 .6 0 5.8 0'),
'0':(8.05,'M 4.025 12.08 C 8.65 12.08 8.65 -.08 4.025 -.08 C -.60 -.08 -.60 12.08 4.025 12.08 Z'),
'1':(5.5,'M .85 9.75 L 3.13 12 3.13 0 F M 1.1 0 L 5.0 0'),
'2':(7.75,'M .78 10.14 C 2.15 13.3 7.2 12.36 7.04 8.9 C 7.01 6.58 3.87 4.67 .78 0 L 7.2 0'),
'3':(7.75,'M .72 10.55 C 2.3 12.9 6.92 12.67 6.92 9.44 Q 6.92 6.55 3.4 6.22 C 8.08 6.38 8.03 -.07 3.66 -.07 Q 1.65 -.07 .66 1.35'),
'4':(7.85,'M 5.56 0 F L 5.56 12 .55 3.52 7.36 3.52'),
'5':(7.7,'M 6.83 12 L 1.59 12 1.03 6.08 C 2.05 6.83 3.55 7.1 4.77 6.65 C 8.5 5.27 7.55 -.07 3.46 -.07 Q 1.76 -.07 .76 1.15'),
'6':(7.85,'M 6.97 10.89 Q 6.1 12.08 4.48 12.08 C .8 12.08 .32 7.02 .9 3.2 C 1.52 -.98 7.04 -1.13 7.04 3.6 C 7.04 7.43 2.31 8.1 .85 4.13'),
'7':(7.4,'M .5 12 L 6.95 12 2.48 0 F'),
'8':(7.8,'M 3.9 12.08 C 8.1 12.08 8.0 6.25 3.9 6.25 C -.2 6.25 -.3 12.08 3.9 12.08 Z M 3.9 6.25 C 8.6 6.25 8.6 -.08 3.9 -.08 C -.8 -.08 -.8 6.25 3.9 6.25 Z'),
'9':(7.85,'M .88 1.11 Q 1.73 -.08 3.35 -.08 C 7.03 -.08 7.51 4.98 6.93 8.8 C 6.3 12.98 .82 13.13 .82 8.4 C .82 4.57 5.52 3.9 6.99 7.87'),
'.':(3.0,'D 1.5 0.2'), ',':(3.0,'D 1.5 .2 M 1.55 .32 Q 1.64 -.8 .89 -1.75'),
':':(3.0,'D 1.5 .4 D 1.5 6.5'),';':(3.0,'D 1.5 .35 D 1.5 6.5 M 1.55 .32 Q 1.64 -.8 .89 -1.75'),
'-':(5,'M .62 4.5 L 4.38 4.5'), '–':(7,'M .48 4.5 L 6.52 4.5'), '—':(9.6,'M .48 4.5 L 9.12 4.5'),
'&':(8.6,'M 8.0 0 L 2.15 7.13 Q -.62 12.05 3.22 12.05 C 6.98 12.05 6.68 8.9 2.86 6.16 C -1.7 2.9 .53 -.18 3.62 -.09 Q 6.95 0 7.8 4.24'),
"'":(2.9,'M 1.75 12 L 1.25 9.5'), '’':(2.9,'M 1.75 12 Q 1.9 10.6 .94 9.5'),
'/':(6,'M .53 -1.32 L 5.47 12.32'),
'(': (4.0,'M 3.43 12.58 C -.31 8.23 -.31 2.15 3.43 -2.2'),
')': (4.0,'M .57 12.58 C 4.31 8.23 4.31 2.15 .57 -2.2'),
'?': (6.6,'M .65 10.51 C 2.15 13.37 6.04 12.31 6.04 9.83 C 6.04 7.28 3.37 6.38 3.37 3.48 D 3.37 .24'),
'!': (3.0,'M 1.5 12 L 1.5 3.45 D 1.5 .24'),
' ': (3.85,''), '\u00a0': (3.85,'')
}

# (file stem, family, width scale, horizontal pen radius, vertical pen radius,
# stroke silhouette, side bearing, weight). Vector values are the actual design,
# not platform hinting that rounds thin portions to zero.
FACES=(
    ('vanda-intaglio','Vanda Intaglio',.99,.92,.275,'engraved',54,400),
    ('kiso-register','Kiso Register',.94,.91,.46,'block',60,400),
    ('alishan-signal','Alishan Signal',.77,1.25,.91,'ticket',62,400),
)
TOKEN = re.compile(r'[MLCQZDF]|-?(?:\d+(?:\.\d*)?|\.\d+)')

def strokes(source):
    seq=iter(TOKEN.findall(source))
    out, marks, dots, path = [], [], [], []
    command = None
    for item in seq:
        if item.isalpha():
            command = item
            if item=='Z':
                path.append(path[0])
                command=None
            elif item=='F':
                marks.append(path[-1])
                command='L'
            continue
        end=(float(item),float(next(seq)))
        if command=='D':
            dots.append(end)
        elif command=='M':
            path=[end]; out.append(path); command='L'
        elif command=='L':
            path.append(end)
        elif command=='Q':
            a,b,z=path[-1],end,(float(next(seq)),float(next(seq)))
            for i in range(1,15):
                t=i/14; u=1-t
                path.append(tuple(u*u*x+2*t*u*y+t*t*w for x,y,w in zip(a,b,z)))
        elif command=='C':
            a,b,c,z=path[-1],end,(float(next(seq)),float(next(seq))),(float(next(seq)),float(next(seq)))
            for i in range(1,17):
                t=i/16; u=1-t
                path.append(tuple(u**3*x+3*t*u*u*y+3*t*t*u*v+t**3*w for x,y,v,w in zip(a,b,c,z)))
    return out,marks,dots

def ring(cx,cy,rx,ry,n=12,slant=0):
    return [(cx+rx*cos(2*pi*k/n)+slant*ry*sin(2*pi*k/n),cy+ry*sin(2*pi*k/n)) for k in range(n)]

def clipped(cx,cy,rx,ry,cut):
    return [(cx+rx*a,cy+ry*b) for a,b in
       [(-1,-1+cut),(-1,1-cut),(-1+cut,1),(1-cut,1),(1,1-cut),(1,-1+cut),(1-cut,-1),(-1+cut,-1)]]

def outline(ch,rx,ry,style):
    paths, marks, dots = strokes(GLYPHS[ch][1])
    contours=[]
    n=16 if style=='engraved' else 10
    for path in paths:
        for point in path:
            contours.append(ring(*point,rx,ry,n,-.07 if style=='engraved' else 0))
        # Tangent in pen-scaled space: each quadrilateral is a nib sweep.
        for a,b in zip(path,path[1:]):
            dx,dy=(b[0]-a[0])/rx,(b[1]-a[1])/ry
            norm=hypot(dx,dy)
            if norm < 1e-7: continue
            nx,ny=-dy/norm*rx,dx/norm*ry
            contours.append([(a[0]+nx,a[1]+ny),(b[0]+nx,b[1]+ny),(b[0]-nx,b[1]-ny),(a[0]-nx,a[1]-ny)])
        # Square journal/register and chamfered ticket terminals. Don't disrupt counters.
        if path[0]!=path[-1] and style!='engraved':
            for pt,near in ((path[0],path[1]),(path[-1],path[-2])):
                if abs(pt[0]-near[0])<.25:
                    contours.append(clipped(*pt,rx,.68*ry,.18 if style=='block' else .45))
    if style=='engraved':
        for x,y in marks:
            # Hand-cast flare with a thin outer tail and a short bracket.
            sign=1 if y < 1 else -1
            contours.append([(x+a,y+sign*b) for a,b in [(-1.35,-.25),(1.35,-.25),(1.32,.06),(.75,.21),(.5,.51),(-.5,.51),(-.75,.21),(-1.32,.06)]])
    for x,y in dots:
        contours.append(ring(x,y,.73,.73,16) if style=='engraved' else clipped(x,y,.68,.72,.2 if style=='block' else .45))
    return contours

def glyph_from(contours,sx,side):
    pen=TTGlyphPen(None)
    if not contours: return pen.glyph(),0,0
    xmin=min(x for c in contours for x,y in c); xmax=max(x for c in contours for x,y in c)
    for c,hole in union_outlines(contours):
        coords=[]
        for x,y in c:
            q=round((x-xmin)*sx*57+side),round(y*57)
            if not coords or coords[-1]!=q: coords.append(q)
        if len(coords)<3: continue
        area=sum(x*v-u*y for (x,y),(u,v) in zip(coords,coords[1:]+coords[:1]))
        if not area: continue
        # All sweeping contours use the same winding, so overlap is the union.
        if (area>0)!=hole: coords.reverse()
        pen.moveTo(coords[0])
        for q in coords[1:]: pen.lineTo(q)
        pen.closePath()
    glyph=pen.glyph()
    if getattr(glyph,'flags',None): glyph.flags[0] |= flagOverlapSimple
    return glyph,xmin,xmax

def build(destination,face):
    stem,name,sx,rx,ry,style,side,weight=face
    fb=FontBuilder(1000,isTTF=True)
    cmap={ord(ch):'uni%04X'%ord(ch) for ch in GLYPHS}
    order=['.notdef',*cmap.values()]
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    outlines={'.notdef':TTGlyphPen(None).glyph()}
    metrics={'.notdef':(400,0)}
    for ch,(nominal,_) in GLYPHS.items():
        glyph,xmin,xmax=glyph_from(outline(ch,rx,ry,style),sx,side)
        key=cmap[ord(ch)]
        advance=round(max(nominal,xmax-xmin)*sx*57+2*side)
        outlines[key]=glyph
        metrics[key]=(advance,side if GLYPHS[ch][1] else 0)
    fb.setupGlyf(outlines)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=815,descent=-226)
    fb.setupNameTable({'familyName':name,'styleName':'Regular','uniqueFontIdentifier':name+' 1.0',
                       'fullName':name,'psName':name.replace(' ','')+'-Regular','version':'Version 1.0',
                       'copyright':'Original display outlines for Python Asia Orchid Press.'})
    fb.setupOS2(sTypoAscender=815,sTypoDescender=-226,sTypoLineGap=0,sxHeight=476,sCapHeight=684,
                usWinAscent=850,usWinDescent=245,usWeightClass=weight,version=4,fsSelection=0xC0)
    fb.setupPost()
    fb.font['head'].created=fb.font['head'].modified=3881520000
    fb.font.recalcTimestamp=False
    import fontTools.ttLib.woff2 as woff2
    fb.font.flavor='woff2' if woff2.haveBrotli else 'woff'
    path=destination/(stem+'.'+fb.font.flavor)
    fb.save(path)
    f=TTFont(path)
    assert len(f.getBestCmap())==len(GLYPHS)
    return path,f

if __name__=='__main__':
    destination=Path(sys.argv[1] if len(sys.argv)>1 else 'site/type')
    destination.mkdir(parents=True,exist_ok=True)
    formats={'woff2':'woff2','woff':'woff'}
    css=[]
    sample=['Python', 'Asia 2027', 'Call for', 'Proposals','Coming Soon','Gold Tier','Silver Tier','Bronze Tier']
    for face in FACES:
        path,f=build(destination,face)
        assert all(ord(c) in f.getBestCmap() for label in sample for c in label)
        widths={s: round(sum(f['hmtx'][f.getBestCmap()[ord(c)]][0] for c in s)/1000,3) for s in sample}
        print(path.name,path.stat().st_size,widths)
        css.append("@font-face { font-family: '%s'; src: url('%s') format('%s'); font-style: normal; font-weight: 400; font-display: swap; }"%(face[1],path.name,formats[f.flavor]))
    css.extend([
      ".opening h1 { font-family: 'Vanda Intaglio', Georgia, 'Times New Roman', serif; }",
      ".invitation h2 { font-family: 'Kiso Register', Georgia, 'Times New Roman', serif; }",
      ".impressions h2 { font-family: 'Alishan Signal', 'Arial Narrow', Arial, sans-serif; }",
      ".invitation h2 .soon { font-family: 'Kiso Register', Arial, sans-serif; }",
      "@media (max-aspect-ratio: 1/1) { .invitation h2 { font-size: min(19.5vw, calc(var(--vh) * .156)); } }",
    ])
    (destination/'orchid-type.css').write_text('\n'.join(css)+'\n',encoding='utf-8')
