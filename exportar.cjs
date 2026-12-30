// Exporta cada personaje por separado con color de vértice y piezas independientes.
const {writeFileSync}=require('node:fs');
const {mage}=require('./taller.js');
function uint(n){
 const b=Buffer.alloc(4);
 b.writeUInt32LE(n);
 return b;
}
function exportar(nombre,rojo){
 const {head,torso,arms}=mage(rojo);
 const doc={
  asset:{version:'2.0'},scene:0,scenes:[{nodes:[]}],
  nodes:[],meshes:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],
  materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.85}}]
 };
 const chunks=[];
 for(const [name,data] of Object.entries({Cabeza:head,Tunica:torso,BrazoDerecho:arms[0],BrazoIzquierdo:arms[1]})){
  const index=chunks.length,attributes={};
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
  const origin=index<2?[0,0,0]:[index===2?-.8:.8,-.96,0];
  for(let j=0;j<data.length;j+=10){
   for(let k=0;k<3;k++){
    const x=data[j+k]-=origin[k];
    min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x);
    data[j+k+6]**=2.2;
   }
  }
  doc.scenes[0].nodes.push(index);
  doc.nodes.push({mesh:index,name,translation:origin});
  doc.meshes.push({name,primitives:[{attributes,material:0}]});
  doc.bufferViews.push({buffer:0,byteOffset:doc.buffers[0].byteLength,byteLength:data.byteLength,byteStride:40,target:34962});
  doc.buffers[0].byteLength+=data.byteLength;
  for(const [k,key] of ['POSITION','NORMAL','COLOR_0'].entries()){
   attributes[key]=doc.accessors.length;
   doc.accessors.push({bufferView:index,byteOffset:k*12,componentType:5126,count:data.length/10,type:'VEC3',...(k?{}:{min,max})});
  }
  chunks.push(Buffer.from(data.buffer));
 }
 const json=JSON.stringify(doc),meta=Buffer.from(json.padEnd(Math.ceil(json.length/4)*4));
 const bin=Buffer.concat(chunks);
 writeFileSync(nombre+'.glb',Buffer.concat([
  Buffer.from('glTF'),uint(2),uint(28+meta.length+bin.length),
  uint(meta.length),Buffer.from('JSON'),meta,uint(bin.length),Buffer.from('BIN\0'),bin
 ]));
}
exportar('maga',true);
exportar('mago',false);
