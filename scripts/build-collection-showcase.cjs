/* Art-direct the existing product images; no text is redrawn and no new product is invented. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const media=[
 ['fep-workbook-concept.webp',[[.258,.086],[.846,.113],[.800,.831],[.17,.799]]],
 ['helyed-van-koztunk-03.jpg',[[.307,.188],[.372,.188],[.372,.096],[.533,.096],[.533,.188],[.699,.188],[.709,.844],[.285,.844]]],
 ['karacsonyi-borito.webp',null],
 ['fep-adhd-concept.webp',[[.228,.114],[.847,.133],[.79,.842],[.166,.824]]],
 ['fep-mesek-vilag-korul-concept.svg',null],
 ['fep-mesek-vilag-korul-szinezo-concept.svg',null],
 ['fep-na-most-mit-csinaljak-concept.svg',null],
 ['fep-teacher-classic-concept.webp',[[.226,.115],[.836,.103],[.824,.806],[.229,.848]]],
 ['fep-teacher-warm-concept.webp',[[.187,.107],[.801,.089],[.849,.823],[.253,.881]]],
 ['fep-veled-a-mindennapokban-concept.webp',[[.228,.107],[.795,.089],[.830,.774],[.249,.864]]]
];
const stages={
 wide:{w:1800,h:732,layout:[[2,254,214,178,-11],[8,562,170,182,7],[1,883,181,190,-6],[0,1192,187,190,8],[6,1526,222,189,-7],[4,295,510,192,5],[3,606,491,177,-9],[7,919,514,185,7],[9,1221,501,184,-6],[5,1507,512,182,10]]},
 mobile:{w:810,h:980,layout:[[2,143,169,152,-10],[1,408,171,160,1],[8,670,177,150,9],[4,113,480,135,-7],[3,310,451,141,7],[0,502,456,146,-6],[6,698,481,124,8],[7,151,758,158,7],[9,407,764,161,-7],[5,664,759,149,9]]}
};
const serve=http.createServer((q,r)=>{
 if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<!doctype html><meta charset=utf-8><title>Hero artwork proof</title>')}
 const file=path.basename(new URL(q.url,'http://127.0.0.1').pathname);
 try{r.setHeader('content-type',file.endsWith('.svg')?'image/svg+xml':file.endsWith('.webp')?'image/webp':'image/jpeg');r.end(fs.readFileSync(path.join(root,'assets',file)))}catch(_){r.writeHead(404).end()}
});
(async()=>{
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve));
 const b=await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{});
 try{
 const page=await b.newPage();await page.goto('http://127.0.0.1:'+serve.address().port);
 for(const [key,stage] of Object.entries(stages)){
  const data=await page.evaluate(async({stage,media})=>{
   const c=document.createElement('canvas');c.width=stage.w;c.height=stage.h;
   const g=c.getContext('2d');const {w,h}=stage;
   const table=g.createLinearGradient(w*.07,0,w*.85,h);table.addColorStop(0,'#e1d6c6');table.addColorStop(.52,'#d7c7af');table.addColorStop(1,'#c7b397');
   g.fillStyle=table;g.fillRect(0,0,w,h);
   const img=g.getImageData(0,0,w,h);let s=1351;
   for(let i=0;i<img.data.length;i+=4){s=(s*1664525+1013904223)>>>0;let delta=((s>>>27)-16)*.15;img.data[i]+=delta;img.data[i+1]+=delta;img.data[i+2]+=delta}
   g.putImageData(img,0,0);
   const images=await Promise.all(media.map(([f])=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src='/'+f})));
   function shape(g,points){g.beginPath();for(const [i,[x,y]] of points.entries())i?g.lineTo(x,y):g.moveTo(x,y);g.closePath()}
   for(const [i,x,y,width,angle] of stage.layout){
    const src=images[i],raw=media[i][1]||[[0,0],[1,0],[1,1],[0,1]];
    const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),d=Math.min(...ys),e=Math.max(...ys);
    const scale=width/((b-a)*src.width),height=(e-d)*src.height*scale;
    const points=raw.map(([u,v])=>[(u-a)*src.width*scale-width/2,(v-d)*src.height*scale-height/2]);
    g.save();g.translate(x,y);g.rotate(angle*Math.PI/180);
    g.shadowColor='rgba(52,36,19,.23)';g.shadowBlur=22;g.shadowOffsetX=7;g.shadowOffsetY=12;
    g.fillStyle='#aa9579';shape(g,points.map(([u,v])=>[u+2,v+5]));g.fill();
    g.shadowColor='transparent';
    g.fillStyle='#eee4d4';shape(g,points.map(([u,v])=>[u+1,v+2]));g.fill();
    shape(g,points);g.clip();g.drawImage(src,-a*src.width*scale-width/2,-d*src.height*scale-height/2,src.width*scale,src.height*scale);
    g.restore();
   }
   return c.toDataURL('image/webp',.83).split(',')[1];
  },{stage,media});
  const out=path.join(root,'assets','fep-showcase-'+key+'.webp');fs.writeFileSync(out,Buffer.from(data,'base64'));
  console.log(out,fs.statSync(out).size);
 }
 }finally{await b.close();serve.close()}
})().catch(err=>{console.error(err);process.exitCode=1;serve.close()});
