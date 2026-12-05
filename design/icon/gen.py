import subprocess, os
BODY="M40 14 C40 26 40 28 34 36 C18 46 14 70 28 92 C34 102 44 106 50 106 C56 106 66 102 72 92 C86 70 82 46 66 36 C60 28 60 26 60 14 Z"
def jar(scale, cx=512, cy=512, ground=True, mono=False):
    # jar art lives in a 100x120 box; centre it on (cx,cy) of a 1024 canvas
    s=scale*1024/120
    tx=cx-50*s; ty=cy-60*s
    if mono:
        return f'''<g transform="translate({tx} {ty}) scale({s})" fill="#fff" stroke="none">
<path d="{BODY}"/><rect x="35" y="5" width="30" height="10" rx="4"/>
<path d="M40 20 C22 20 20 36 33 42" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
<path d="M60 20 C78 20 80 36 67 42" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></g>'''
    g='<ellipse cx="50" cy="111" rx="30" ry="4.5" fill="#000" opacity=".28"/>' if ground else ''
    return f'''<g transform="translate({tx} {ty}) scale({s})">
<defs><clipPath id="b"><path d="{BODY}"/></clipPath>
<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#ffbf5e"/><stop offset=".55" stop-color="#f2a33c"/><stop offset="1" stop-color="#c2741c"/></linearGradient></defs>
{g}
<path d="M40 20 C22 20 20 36 33 42" fill="none" stroke="#c2741c" stroke-width="5.5" stroke-linecap="round"/>
<path d="M60 20 C78 20 80 36 67 42" fill="none" stroke="#a8620f" stroke-width="5.5" stroke-linecap="round"/>
<path d="{BODY}" fill="url(#c)"/>
<g clip-path="url(#b)">
<path d="M10 54 Q50 64 90 54 L90 61 Q50 71 10 61 Z" fill="#0c3b2b"/>
<path d="M10 76 Q50 86 90 76 L90 83 Q50 93 10 83 Z" fill="#0c3b2b"/>
<g fill="#8ae9c5"><circle cx="30" cy="69" r="1.7"/><circle cx="40" cy="71" r="1.7"/><circle cx="50" cy="72" r="1.7"/><circle cx="60" cy="71" r="1.7"/><circle cx="70" cy="69" r="1.7"/></g>
<ellipse cx="31" cy="56" rx="4" ry="14" fill="#fff" opacity=".22" transform="rotate(12 31 56)"/>
</g>
<rect x="35" y="5" width="30" height="10" rx="4" fill="#d98a25"/>
<rect x="35" y="5" width="30" height="4" rx="2" fill="#ffc86e"/>
</g>'''
def bg(round_):
    r='rx="230"' if round_ else ''
    return f'<defs><radialGradient id="g" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="#17795a"/><stop offset="1" stop-color="#0a2f23"/></radialGradient></defs><rect width="1024" height="1024" {r} fill="url(#g)"/>'
def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{body}</svg>'
variants={
 'master': svg(bg(False)+jar(0.80)),
 'any': svg(bg(True)+jar(0.74)),
 'maskable': svg(bg(False)+jar(0.52)),          # jar inside the 60% safe circle
 'fg': svg(jar(0.50,ground=True)),               # adaptive foreground, transparent
 'bgonly': svg(bg(False)),
 'mono': svg(jar(0.50,mono=True)),
 'round': svg(f'<clipPath id="r"><circle cx="512" cy="512" r="512"/></clipPath><g clip-path="url(#r)">{bg(False)}{jar(0.62)}</g>'),
 'fav': svg(bg(True)+jar(0.92,cy=520,ground=False)),
}
for k,v in variants.items(): open(f'{k}.svg','w').write(v)
def render(name,size,out):
    html=f'<html><body style="margin:0;background:transparent"><img src="{name}.svg" width="{size}" height="{size}" style="display:block"></body></html>'
    open(f'_{name}.html','w').write(html)
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--default-background-color=00000000',f'--window-size={size},{size}',f'--screenshot={out}',f'file://{os.getcwd()}/_{name}.html'],capture_output=True)
os.makedirs('out',exist_ok=True)
jobs=[('master',1024,'out/icon-master-1024.png'),('any',512,'out/icon-512.png'),('any',192,'out/icon-192.png'),
 ('maskable',512,'out/icon-maskable-512.png'),('maskable',192,'out/icon-maskable-192.png'),
 ('master',180,'out/apple-touch-icon.png'),('fav',32,'out/favicon-32.png')]
for d,px in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    jobs.append(('master',px,f'out/mipmap-{d}-ic_launcher.png')); jobs.append(('round',px,f'out/mipmap-{d}-ic_launcher_round.png'))
for d,px in [('mdpi',108),('hdpi',162),('xhdpi',216),('xxhdpi',324),('xxxhdpi',432)]:
    jobs.append(('fg',px,f'out/mipmap-{d}-ic_launcher_foreground.png')); jobs.append(('mono',px,f'out/mipmap-{d}-ic_launcher_monochrome.png'))
for j in jobs: render(*j)
