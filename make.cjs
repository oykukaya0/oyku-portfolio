const g=new (require('./dashboard/node_modules/three').TorusKnotGeometry)(1,.46,360,48,2,3);
g.rotateX(.4);g.rotateZ(.8);
let a=g.attributes.position,parts=[],xs=[],ys=[];
for(let i=0;i<360;i++){
 let pts=[],z=0;
 for(let j=0;j<48;j++){
  let n=i*49+j,x=a.getX(n)*126,y=-a.getY(n)*126;
  xs.push(x);ys.push(y);pts.push(x.toFixed(1)+' '+y.toFixed(1));z+=a.getZ(n)/48
 }
 parts.push({pts,z})
}
let body=parts.sort((a,b)=>a.z-b.z).map(({pts,z})=>'<path fill="url(#g)" stroke="hsl(252,90%,'+(70+16*z).toFixed(1)+'%)" stroke-width=".85" d="M'+pts.join('L')+'Z"/>').join('');
let box=[Math.min(...xs)-4,Math.min(...ys)-4,Math.max(...xs)-Math.min(...xs)+8,Math.max(...ys)-Math.min(...ys)+8];
require('fs').writeFileSync('knot.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box.join(' ')+'"><defs><linearGradient id="g" x2="1" y2=".8"><stop stop-color="#bdceff"/><stop offset=".24" stop-color="#8363ff"/><stop offset=".55" stop-color="#5127ee"/><stop offset=".86" stop-color="#27128c"/><stop offset="1" stop-color="#926dff"/></linearGradient></defs>'+body+'</svg>')
console.log(box)
