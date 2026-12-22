// Both previews and published slides use the same 554 × 522 viewport.
// Offsets are fractions of the available travel along the photo's own axes.
function applyCrop(img, crop = {}, drag) {
  if (!img.naturalWidth) return
  const {angle=0,zoom=1}=crop
  const rad=angle*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad)
  const w=554, h=522
  const across=w*Math.abs(c)+h*Math.abs(s)
  const down=h*Math.abs(c)+w*Math.abs(s)
  const scale=zoom*Math.max(across/img.naturalWidth,down/img.naturalHeight)
  const width=img.naturalWidth*scale, height=img.naturalHeight*scale
  const maxX=Math.max(0,(width-across)/2), maxY=Math.max(0,(height-down)/2)
  const clamp=n=>Math.min(1,Math.max(-1,n))
  if(drag){
    const factor=w/img.parentElement.getBoundingClientRect().width
    if(maxX>.01) crop.x=clamp((crop.x??0)+factor*(c*drag.x+s*drag.y)/maxX)
    if(maxY>.01) crop.y=clamp((crop.y??.04)+factor*(c*drag.y-s*drag.x)/maxY)
  }
  const x=maxX*(crop.x??0), y=maxY*(crop.y??.04)
  img.style.width=100*width/w+'%'
  img.style.height=100*height/h+'%'
  img.style.left=50+100*(c*x-s*y)/w+'%'
  img.style.top=50+100*(s*x+c*y)/h+'%'
  img.style.transform='translate(-50%,-50%) rotate('+angle+'deg)'
}
