"""Export the standalone assets and assemble the site's shared SVG sprite."""
from pathlib import Path
import re
root=Path(__file__).resolve().parent
plate=(root/'identity.svg').read_text()
def content(key):
    return re.search(r'<symbol id="'+key+r'"[^>]*>(.*?)</symbol>',plate,re.S)[1]
art=content('brand')
name=content('serifName')
def svg(w,h,body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="currentColor" role="img" aria-label="SpanReady">{body}</svg>'
def group(p,x,y,k,col):
    return f'<g color="{col}" fill="{col}" transform="translate({x} {y}) scale({k})">{p}</g>'
def signature(kind,portrait,ink):
    if kind=='Surveyor': return svg(5340,6900,group(art,0,0,1,portrait))
    if kind=='Wordmark': return svg(872,112,group(name,5,6,1,ink))
    if kind=='Stacked': return svg(882,720,group(art,235.41,0,.077,portrait)+group(name,10,609,1,ink))
    if kind=='Horizontal': return svg(1137,276,group(art,0,0,.04,portrait)+group(name,267,88,1,ink))
    raise ValueError(kind)

def tile(bg,fg):
    return svg(1024,1024,f'<rect width="1024" height="1024" fill="{bg}"/>'+group(art,218.3,132.5,.11,fg))
def stamp():
    # Large enough to see the bent arm, brim and tripod even in a tab.
    return '''<path d="M4.5 7.9Q4.6 7.5 6.8 6.9L7.1 4.5Q7.2 4 8 3.9L11.7 3.5Q12.5 3.4 12.7 4.2L13.2 6.4Q15.8 6.4 15.7 7.2Q15.4 8.1 4.9 8.5Z
 M7.7 9.4L13.2 8.9L13 10L13.8 11.4L12.8 11.6L12.5 13.1L10.8 12.8L9.9 14L10.2 16.1L13.4 12.5Q14.6 11.2 15.3 12L15.8 13L14.6 14.7L11.4 18.9Q10.1 20 8.9 18.2L7.8 16.6L8.5 19.5L7.7 21.1L10.1 23.6L10.5 27.6L12.5 28.1V29H8L7.8 25.5L6.1 23.5L5.2 27.6L6.8 28.3V29H2L3.4 21.6L3.1 19.5Q4 13.7 6.4 12L8.2 11Z
 M14.4 8.8H18.6V8H25.7V7.2H28.2V11.8H25.7V11.2H23.6L23.9 13H22.9L28.8 29H26.7L21.9 15.7V29H20V15.7L15.3 29H13.2L19 13H18V11.2H14.4Z"/>'''
def favicon(bg='#191611',fg='#ffe1a4'):
    return svg(32,32,f'<rect width="32" height="32" rx="6" fill="{bg}"/>'+group(stamp(),0,0,1,fg))
def export(folder):
    colors={'Ink':'#1e1915','Ivory':'#fff3dc','Gold':'#e7bd76','Black':'#000000','White':'#ffffff'}
    for kind in ['Horizontal','Stacked','Surveyor','Wordmark']:
        directory=folder/kind
        directory.mkdir(parents=True,exist_ok=True)
        for key,col in colors.items():
            (directory/(kind+'-'+key+'.svg')).write_text(signature(kind,col,col))
        if kind in ('Horizontal','Stacked'):
            for key,mark,word in [('On-Dark','#ffe0a5','#fff4df'),('On-Light','#852d19','#21190f')]:
                (directory/(kind+'-'+key+'.svg')).write_text(signature(kind,mark,word))
    icons=folder/'Icons'
    icons.mkdir(exist_ok=True)
    for key,markup in {'favicon':favicon(),'favicon-light':favicon('#f6edda','#21190f'),'app-icon':tile('#191611','#ffe1a4'),'app-icon-light':tile('#f6edda','#21190f'),'pinned-tab':svg(32,32,stamp())}.items():
        (icons/(key+'.svg')).write_text(markup)
if __name__=='__main__':
    import sys
    export(Path(sys.argv[1] if len(sys.argv)>1 else 'SpanReady-SVG'))
