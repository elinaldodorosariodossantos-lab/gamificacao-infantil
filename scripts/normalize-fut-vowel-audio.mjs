import fs from 'node:fs';
// Preserve native PCM samples; trim only silence and apply gentle endpoint fades.
for(const vowel of ['a','e','i','o','u']){
 const file=new URL('../dist/assets/fut-letras/som/vogais/'+vowel+'.wav',import.meta.url),input=fs.readFileSync(file);let fmt,data;
 for(let p=12;p+8<=input.length;){const size=input.readUInt32LE(p+4),id=input.toString('ascii',p,p+4);if(id==='fmt ')fmt=input.subarray(p+8,p+8+size);if(id==='data')data=input.subarray(p+8,p+8+size);p+=8+size+(size%2);}
 if(!fmt||!data||fmt.readUInt16LE(0)!==1||fmt.readUInt16LE(14)!==16||fmt.readUInt16LE(2)!==1)throw Error('Expected native mono PCM16 WAV: '+vowel);
 const rate=fmt.readUInt32LE(4),frames=data.length/2;let first=0,last=frames-1,peak=0;for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(data.readInt16LE(i*2)));const threshold=peak*.003;
 while(first<frames&&Math.abs(data.readInt16LE(first*2))<threshold)first++;while(last>first&&Math.abs(data.readInt16LE(last*2))<threshold)last--;first=Math.max(0,first-Math.round(rate*.06));last=Math.min(frames-1,last+Math.round(rate*.16));
 const samples=last-first+1,pcm=Buffer.alloc(samples*2),gain=Math.min(2.5,32767*Math.pow(10,-2/20)/Math.max(1,peak)),fade=Math.max(1,Math.round(rate*.006));
 for(let i=0;i<samples;i++){const envelope=Math.min(1,i/fade,(samples-1-i)/fade),value=Math.round(data.readInt16LE((first+i)*2)*gain*envelope);pcm.writeInt16LE(Math.max(-32768,Math.min(32767,value)),i*2);}
 const header=Buffer.alloc(44);header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);fmt.copy(header,20,0,16);header.write('data',36);header.writeUInt32LE(pcm.length,40);fs.writeFileSync(file,Buffer.concat([header,pcm]));console.log(vowel+': '+(samples/rate).toFixed(2)+'s, '+rate+' Hz, peak -2 dBFS');
}
