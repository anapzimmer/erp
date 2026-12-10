const fs=require('fs'),path=require('path'),ts=require('typescript'),React=require('react');
(async()=>{
 const pdf=await import('@react-pdf/renderer');const cache=new Map();
 function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const m={exports:{}};cache.set(file,m);const source=fs.readFileSync(file,'utf8').replaceAll('/fonts/',path.resolve('public/fonts').replaceAll('\\','/')+'/');const js=ts.transpileModule(source,{compilerOptions:{module:1,jsx:2,target:9,esModuleInterop:true}}).outputText;
 const req=n=>{if(n==='@react-pdf/renderer')return pdf;if(n.startsWith('@/')||n.startsWith('.')){let f=n.startsWith('@/')?path.resolve('src',n.slice(2)):path.resolve(path.dirname(file),n);f=[f,f+'.ts',f+'.tsx',path.join(f,'index.ts')].find(x=>fs.existsSync(x)&&fs.statSync(x).isFile());if(!f)throw Error(n);return f.endsWith('.json')?JSON.parse(fs.readFileSync(f)):load(f);}return require(n);};new Function('require','module','exports',js)(req,m,m.exports);return m.exports;}
 const {CentralImpressaoPDF}=load('src/app/relatorios/centralimpressao/CentralImpressaoPDF.tsx');
 pdf.Font.register({family:'Inter',fonts:[400,500,600,700].map(fontWeight=>({src:path.resolve('public/fonts/'+(fontWeight===400?'Inter-Regular.ttf':'Inter-SemiBold.ttf')),fontWeight}))});
 const base={numero:'TESTE',cliente:'Ficticio',medidas:'1000 x 2000 mm',largura:1000,altura:2000,quantidade:1,modo:'Kit',desenhoUrl:'',vidro:'Incolor 8mm',valorTotal:200};
 const box={...base,id:'box',projeto:'Box - 2 folhas',origemRota:'/box2fls'};
 const porta={...base,id:'porta',projeto:'Porta de giro',origemRota:'/pg1f'};
 const glass=n=>({...base,id:'avulsos',projeto:'Vidros avulsos',vidrosAvulsos:Array.from({length:n},(_,i)=>({id:String(i),quantidade:1,medida:'500 x 1000 mm',vidro:'Incolor 8mm',areaCobradaM2:.5,precoVidroM2:100,valorTotal:50}))});
 const cases={box:[box],avulsos:[glass(2)],misto:[box,glass(2)],inverso:[glass(2),box],grande:[box,porta,glass(100)],relacao:[box,porta,glass(20)]};
 cases.cinco_boxes_31_vidros=[...Array.from({length:5},(_,i)=>({...box,id:'box-'+i,desenhoUrl:'data:image/png;base64,'+fs.readFileSync('public/desenhos/box-padrao.png').toString('base64')})),glass(31)];
 const name=process.argv[2];const b=await pdf.renderToBuffer(React.createElement(CentralImpressaoPDF,{itens:cases[name],nomeEmpresa:'Teste',numeroOrcamento:'TESTE',cliente:'Ficticio',somenteRelacaoObra:name==='relacao'}));if(b.subarray(0,5).toString()!=='%PDF-')throw Error('PDF invalido');console.log(name,b.length);
})().catch(e=>{console.error(e);process.exitCode=1});
