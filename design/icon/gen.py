import subprocess, os
BG='#0B3B2C'; AC='#F2A33C'
W=592/3
MARK=(f'<path fill="{{c}}" d="M300 196 H724 L808 372 H216 Z"/>'
      f'<path fill="{{c}}" d="M216 366 H808 V372 a{W/2:.2f} 64 0 0 1 -{W:.2f} 0 a{W/2:.2f} 64 0 0 1 -{W:.2f} 0 a{W/2:.2f} 64 0 0 1 -{W:.2f} 0 Z"/>'
      f'<path fill="{{c}}" fill-rule="evenodd" d="M512 470 C428 470 366 530 366 604 C366 690 450 758 512 850 C574 758 658 690 658 604 C658 530 596 470 512 470 Z M458 600 a54 54 0 1 0 108 0 a54 54 0 1 0 -108 0 Z"/>')
def mark(scale, c=AC, dy=0):
    return f'<g transform="translate(512 {512+dy}) scale({scale}) translate(-512 -523)">'+MARK.format(c=c)+'</g>'
def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{body}</svg>'
sq=f'<rect width="1024" height="1024" fill="{BG}"/>'
rd=f'<rect width="1024" height="1024" rx="230" fill="{BG}"/>'
V={'master':svg(sq+mark(1.0)),'any':svg(rd+mark(1.0)),'maskable':svg(sq+mark(0.66)),
   'fg':svg(mark(0.60)),'bgonly':svg(sq),'mono':svg(mark(0.60,'#fff')),
   'round':svg(f'<clipPath id="r"><circle cx="512" cy="512" r="512"/></clipPath><g clip-path="url(#r)">{sq}{mark(0.78)}</g>'),
   'fav':svg(rd+mark(1.22,dy=0))}
for k,v in V.items(): open(f'{k}.svg','w').write(v)
def render(name,size,out):
    open(f'_{name}.html','w').write(f'<html><body style="margin:0;background:transparent"><img src="{name}.svg" width="{size}" height="{size}" style="display:block"></body></html>')
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--default-background-color=00000000',f'--window-size={size},{size}',f'--screenshot={out}',f'file://{os.getcwd()}/_{name}.html'],capture_output=True)
jobs=[('master',1024,'out/icon-master-1024.png'),('any',512,'out/icon-512.png'),('any',192,'out/icon-192.png'),
 ('maskable',512,'out/icon-maskable-512.png'),('maskable',192,'out/icon-maskable-192.png'),
 ('master',180,'out/apple-touch-icon.png'),('fav',32,'out/favicon-32.png'),('bgonly',432,'out/ic_launcher_background_layer.png')]
for d,px in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    jobs+= [('master',px,f'out/mipmap-{d}-ic_launcher.png'),('round',px,f'out/mipmap-{d}-ic_launcher_round.png')]
for d,px in [('mdpi',108),('hdpi',162),('xhdpi',216),('xxhdpi',324),('xxxhdpi',432)]:
    jobs+= [('fg',px,f'out/mipmap-{d}-ic_launcher_foreground.png'),('mono',px,f'out/mipmap-{d}-ic_launcher_monochrome.png')]
for j in jobs: render(*j)
# sheet
def tile(px,bg,pad,src='any'):
    return f'<div style="background:{bg};padding:{pad}px;border-radius:14px;display:inline-block"><img src="out/{src}" width="{px}" height="{px}" style="display:block"></div>'
rows=f'''<div class="row"><div class="col">{tile(256,'#0f1613',24,'icon-512.png')}<small>dark · 256</small></div><div class="col">{tile(256,'#fff',24,'icon-512.png')}<small>white · 256</small></div>
<div class="col"><div class="mini">{tile(96,'#0f1613',14,'icon-192.png')}{tile(96,'#fff',14,'icon-192.png')}</div><small>96</small></div></div>
<div class="row"><div class="col"><div class="mini">{tile(48,'#0f1613',14,'icon-192.png')}{tile(48,'#fff',14,'icon-192.png')}</div><small>48px</small></div>
<div class="col"><div class="mini">{tile(32,'#0f1613',10,'favicon-32.png')}{tile(32,'#fff',10,'favicon-32.png')}</div><small>32px (favicon art)</small></div>
<div class="col"><div class="mini">{tile(32,'#0f1613',10,'icon-192.png')}{tile(32,'#fff',10,'icon-192.png')}</div><small>32px (same art as app icon)</small></div></div>
<div class="row"><div class="col"><div class="mini">{tile(144,'#222',10,'mipmap-xxhdpi-ic_launcher_round.png')}{tile(144,'#222',10,'icon-maskable-192.png')}{tile(144,'#222',10,'mipmap-xxxhdpi-ic_launcher_foreground.png')}{tile(144,'#555',10,'mipmap-xxxhdpi-ic_launcher_monochrome.png')}</div><small>round · maskable · adaptive foreground · monochrome</small></div></div>'''
open('sheet.html','w').write(f'<html><head><meta charset="utf-8"><style>body{{margin:0;background:#2a2f2d;font-family:sans-serif;color:#ddd;padding:20px;width:1060px}}.row{{display:flex;align-items:center;gap:30px;margin-bottom:24px}}.col small{{display:block;text-align:center;margin-top:6px;font-size:12px;opacity:.7;max-width:640px}}.mini{{display:flex;gap:10px}}</style></head><body>{rows}</body></html>')
subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--window-size=1100,740','--screenshot=sheet.png',f'file://{os.getcwd()}/sheet.html'],capture_output=True)
