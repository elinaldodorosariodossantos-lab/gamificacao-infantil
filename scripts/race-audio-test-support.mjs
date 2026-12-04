export const speechStubSource=`
window.__spoken=[];window.__speechActive=null;window.__speechOverlap=0;window.__voiceReads=0;window.__holdSpeech=false;window.__speechTimer=null;
window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
const raceSpeech=new EventTarget();raceSpeech.getVoices=()=>{window.__voiceReads++;return[{lang:'en-US',name:'English test'},{lang:'pt-BR',name:'Voz brasileira de teste'}];};
raceSpeech.cancel=()=>{clearTimeout(window.__speechTimer);window.__speechActive=null;};
window.__finishSpeech=()=>{const old=window.__speechActive;window.__speechActive=null;old?.onend?.();};
raceSpeech.speak=u=>{if(window.__speechActive)window.__speechOverlap++;window.__speechActive=u;window.__spoken.push({text:u.text,lang:u.lang,voice:u.voice?.lang,volume:u.volume,rate:u.rate});u.onstart?.();if(!window.__holdSpeech)window.__speechTimer=setTimeout(window.__finishSpeech,30);};
Object.defineProperty(window,'speechSynthesis',{value:raceSpeech,configurable:true});`;
export const audioSpySource=`
window.__audioContexts=[];window.__oscillators=[];window.__samplePlays=0;
const RaceNativeAudio=window.AudioContext;
window.AudioContext=class extends RaceNativeAudio{constructor(...args){super(...args);window.__audioContexts.push(this);}createOscillator(){const node=super.createOscillator();window.__oscillators.push(node);return node;}createBufferSource(){const node=super.createBufferSource(),start=node.start.bind(node);node.start=(...args)=>{window.__samplePlays++;return start(...args);};return node;}};`;
