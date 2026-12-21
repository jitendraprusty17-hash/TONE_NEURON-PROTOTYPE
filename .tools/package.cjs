// Bundle the working static site into a single offline presentation file.
const fs = require('node:fs')
const read = file => fs.readFileSync('frontend/' + file,'utf8')
function data(file) {
  const mime = file.endsWith('.svg') ? 'image/svg+xml' : file.endsWith('.png') ? 'image/png' : 'font/woff2'
  return 'data:' + mime + ';base64,' + fs.readFileSync('frontend/' + file).toString('base64')
}
const css = read('style.css').replace(/assets\/[\w.-]+\.woff2/g, data)
const licenses = ['dm-sans','instrument-serif'].map(font => read('assets/'+font+'-LICENSE.txt')).join('\n')
const js = 'document.querySelectorAll("#eyes image").forEach(el=>el.setAttribute("href",document.querySelector(".portrait img").src))\n' + read('../shared/coach.js') + '\n' + read('app.js')
const html = read('index.html')
  .replace(/assets\/mark.svg/g, data)
  .replace('src="assets/neuro.png"', 'src="' + data('assets/neuro.png') + '"')
  .replaceAll('href="assets/neuro.png"','')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n/*\n'+licenses+'\n*/\n'+css+'</style>')
  .replace(/<script defer.*?<\/script>/g,'')
  .replace('</body>',()=>'<script>\n'+js+'\n'+read('sample.js')+'\n'+read('voice.js')+'\n</script>\n</body>')
fs.writeFileSync('Tone Neuron Demo.html',html)
