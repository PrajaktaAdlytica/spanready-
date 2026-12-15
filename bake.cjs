const sharp=require("sharp");
(async()=>{
 const width=2880,height=1440;
 const {data,info}=await sharp("relief.tif").resize(width,height).toColourspace("grey16").raw({depth:'ushort'}).toBuffer({resolveWithObject:true});
 const input=new Uint16Array(data.buffer,data.byteOffset,width*height);
 const gray=Buffer.alloc(width*height);
 let sum=0;for(let i=0;i<gray.length;i++){sum+=input[i];gray[i]=Math.min(255,Math.max(0,Math.round((input[i]-20000)/134+128)))}
 console.log(info,sum/gray.length);if(sum/gray.length<10000)throw Error('invalid DEM');
 await sharp(gray,{raw:{width,height,channels:1}}).toColourspace('b-w').png({compressionLevel:9}).toFile('height.png');
})()
