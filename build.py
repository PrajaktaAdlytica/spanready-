from pathlib import Path
from base64 import b64encode
def uri(file,mime):return 'data:'+mime+';base64,'+b64encode(Path(file).read_bytes()).decode()
fonts=''.join("@font-face{font-family:"+name+";src:url("+uri(name+'.woff2','font/woff2')+") format('woff2');font-display:swap}" for name in ['film','body','city'])
txt=Path('cinema.html').read_text().replace('@@FONTS@@',fonts)
txt=txt.replace('@@TAB@@',uri('tab.svg','image/svg+xml')).replace('@@IDENTITY@@',Path('identity.svg').read_text())
for slot,source in [('PROGRAMME','programme.html'),('FOOTER','footer.html'),('PROGRAMJS','programme.js'),('GALLERY','gallery-scroll.js')]:
 txt=txt.replace('@@'+slot+'@@',Path(source).read_text())
txt=txt.replace('@@TEAM@@',Path('team.js').read_text())
for photo in Path('public/portraits').glob('*.webp'):
 txt=txt.replace('portraits/'+photo.name,uri(str(photo),'image/webp'))
txt=txt.replace('@@STYLE@@',Path('site.css').read_text()+'\n'+Path('programme.css').read_text()+'\n'+Path('arcade.css').read_text()+'\n'+Path('feature.css').read_text()+'\n'+Path('end-credits.css').read_text()+'\n'+Path('marquee.css').read_text()+'\n'+Path('pages.css').read_text()+'\n'+Path('identity.css').read_text()+'\n'+Path('team.css').read_text()).replace('@@APP@@',Path('feature-film.js').read_text()+';\n'+Path('feature-ui.js').read_text()+';\n'+Path('pages.js').read_text()+';\n'+Path('site.js').read_text()+';\n'+Path('moon.js').read_text()+';\n'+Path('film.js').read_text()+';\n'+Path('archive.js').read_text()+';\n'+Path('dial.js').read_text()+';\n'+Path('theatre.js').read_text()+';\n'+Path('arcade.js').read_text()+';\n'+Path('reel.js').read_text()+';\n'+Path('marquee.js').read_text())
for k,f,m in [('TAB16','tab-16.png','image/png'),('TAB32','tab-32.png','image/png'),('TOUCH','touch.png','image/png'),('PIN','pin.svg','image/svg+xml'),('NAMEPLATE','wordmark.svg','image/svg+xml'),('WINGS','wings.webp','image/webp'),('WINGSSMALL','wings-small.webp','image/webp'),('ALBEDO','lunar.jpg','image/jpeg'),('HEIGHT','height.png','image/png'),('GRAIN','grain.jpg','image/jpeg'),('MOON','moon.jpg','image/jpeg'),('CLOUD','cloud.webp','image/webp'),('SEATS','seats.svg.webp','image/webp'),('DUST','dust.svg.webp','image/webp'),('LICENSE','licenses.txt','text/plain')]:
 txt=txt.replace('@@'+k+'@@',uri(f,m))
for i in range(4):
 txt=txt.replace('@@FRAME'+str(i)+'@@',uri('station'+str(i)+'.jpg','image/jpeg'))
 txt=txt.replace('@@PIC'+str(i)+'@@',uri('still'+str(i)+'.jpg','image/jpeg'))
assert '@@' not in txt
import sys
Path(sys.argv[1] if len(sys.argv)>1 else 'SpanReady.html').write_text(txt)
