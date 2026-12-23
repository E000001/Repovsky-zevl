// Čas procesoru celého prohlížeče v ms. Swiftshader kreslí na procesoru, takže rozdíl je cena snímku i na vytíženém stroji.
const fs=require('fs');module.exports=pid=>{const D={};for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const s=fs.readFileSync('/proc/'+d+'/stat','utf8'),a=s.slice(s.lastIndexOf(')')+2).split(' ');(D[a[1]]??=[]).push([d,(+a[11]+ +a[12])*10])}catch{}
let t=0;const jdi=p=>{for(const[q,c]of D[p]||[]){t+=c;jdi(q)}};jdi(String(pid));return t};
