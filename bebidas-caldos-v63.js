/* Algaroba Shakes Grills — Cardápio v2.9.7.70
 * Cachaças e Destilados dentro de Bebidas; caldos/sopas em porções de 300 ml.
 * Não converte automaticamente o estoque legado de recipientes de 500 ml. */
(function(){
 const menu=catalog;
 const broths=menu['Caldos/Sopas']||[];
 const transitions=[
   ['Caldo da Casa 500 ml','Caldo da Casa 300 ml']
 ];
 for(const [oldName,newName] of transitions){
   const item=broths.find(p=>p[0]===oldName);
   if(item)item[0]=newName;
 }
 const drinks=menu.Bebidas||[];
 const legacyIndex=drinks.findIndex(p=>p[0]==='Ypióca Lata');
 if(legacyIndex>=0){
   const newer=drinks.find(p=>p[0]==='Ypióca Prata (Lata 350 ml)');
   if(newer)drinks.splice(legacyIndex,1);
   else drinks[legacyIndex][0]='Ypióca Prata (Lata 350 ml)';
 }
 const cachaçaNames=new Set([
  'Matuta Bálsamo (Garrafa 300 ml)','Matuta Black Blend (Garrafa 300 ml)','Matuta Single Blend (Garrafa 300 ml)','Matuta Cristal (Garrafa 300 ml)','Matuta Umburana (Garrafa 300 ml)',
  'Matuta Maçã Verde (Garrafa 300 ml)','Matuta Canela (Garrafa 300 ml)',
  'Matuta Mel & Limão (Garrafa 300 ml)','Matuta Banana (Garrafa 300 ml)',
  'Sam Valle Prata (Garrafa)','Sam Valle Umburana (Garrafa)','Sam Valle Blend de Madeiras (Garrafa)',
  'Serra de Areia (Garrafa 275 ml)','São Tomé Cristal (Garrafa 275 ml)',
  'Ypióca Prata (Lata 350 ml)'
 ]);
 function cachaçaBrand(name){
   if(/^Matuta\s/.test(name))return 'MATUTA';
   if(/^Sam Valle\s/.test(name))return 'SAM VALLE';
   if(/^(?:Serra de Areia|São Tomé)/.test(name))return 'REGIONAIS';
   if(/^Ypióca\s/.test(name))return 'YPIÓCA';
   return 'OUTRAS CACHAÇAS';
 }
 const originalAdd=add;
 add=function(category,index){
   const product=category==='Bebidas'&&catalog.Bebidas[index];
   if(product&&cachaçaNames.has(product[0])){
     // Um único lançamento com preço integral; a cortesia aparece no
     // comprovante e na ficha de produção, sem criar cobrança adicional.
     return pushCart(product[0]+' • Aperitivo da Casa incluso',product[1]);
   }
   return originalAdd(category,index);
 };
 let selectedGroup='Todas';
 const sections=['Refrigerantes','Cervejas','Águas','Cafés','Sucos','Ice, Drinks e Energéticos','Cachaças e Destilados','Outras bebidas'];
 function drinkGroup(name){
   const n=String(name||'');
   if(/^(?:Matuta|Sam Valle|Serra de Areia|São Tomé|Ypióca|Ipioca|Cachaça|Pit[uú]|Vodka|Whisk(?:y|e)y|Gin\b|Rum\b|Tequila|Conhaque|Licor)/i.test(n))return 'Cachaças e Destilados';
   if(/^(?:Lata (?:Coca-Cola|Fanta|Sprite)|(?:Coca-Cola|Fanta|Sprite).*Lata 350 ml|KS\s*290\s*ml|Refrigerante\s*1\s*L|Refrigerante\b)/i.test(n))return 'Refrigerantes';
   if(/(?:litrinho|long neck|cerveja|^(?:Lata (?:Corona|Heineken|Império))|(?:Corona|Heineken).*Lata)/i.test(n))return 'Cervejas';
   if(/^Água\b/i.test(n))return 'Águas';
   if(/^Café(?:\s|$)/i.test(n))return 'Cafés';
   if(/^(?:Ice\b|Red Bull\b|Monster\b|Lata (?:Red Bull|Monster)\b|Caipirinha\b)/i.test(n))return 'Ice, Drinks e Energéticos';
   if(/^(?:Suco|Del Valle)\b/i.test(n))return 'Sucos';
   return 'Outras bebidas';
 }

 function beverageFamily(name,group){
   if(group==='Refrigerantes'&&/^Lata (?:Coca-Cola|Fanta|Sprite)\b/i.test(name))return 'Refrigerante lata';
   if(group!=='Cervejas')return '';
   if(/(?:\b0[.,]0\b|\bCero\b|\bZero\b|sem álcool)/i.test(name))return 'Zero Álcool';
   if(/\bUltra\b/i.test(name))return 'Ultra';
   if(/\bGold(?:en)?\b/i.test(name))return 'Gold / Golden';
   if(/^Litrinho /i.test(name))return 'Litrinho';
   if(/^Long Neck /i.test(name))return 'Long Neck';
   if(/^Lata /i.test(name))return 'Lata';
   return '';
 }
 function openBeverageFamily(label,entries){
   const modal=document.getElementById('modal'), content=document.getElementById('modalContent');
   content.innerHTML='';
   const heading=document.createElement('h2');heading.textContent=label;content.appendChild(heading);
   const grid=document.createElement('div');grid.className='choice-grid';
   for(const entry of entries){
     const p=entry.p, index=drinks.indexOf(p);
     const btn=document.createElement('button');btn.type='button';btn.className='choice';
     const name=document.createElement('b');name.textContent=p[0]==='Lata Império 0.0'?'Lata Império Zero Álcool (0.0)':p[0];
     const price=document.createElement('div');price.textContent=Number.isFinite(p[1])?brl(p[1]):'Preço a definir';
     btn.append(name,price);btn.disabled=!Number.isFinite(p[1]);
     btn.addEventListener('click',()=>{closeModal();add('Bebidas',index)});
     grid.appendChild(btn);
   }
   content.appendChild(grid);
   const back=document.createElement('button');back.type='button';back.className='btn';back.textContent='Voltar';back.addEventListener('click',closeModal);content.appendChild(back);
   modal.classList.remove('hide');
 }
 function renderBeverageFamilies(area,matches,group){
   const families=new Map();
   for(const entry of matches){
     const family=beverageFamily(entry.p[0],group);
     if(family){if(!families.has(family))families.set(family,[]);families.get(family).push(entry);}
   }
   const order=group==='Cervejas'?['Litrinho','Long Neck','Lata','Ultra','Gold / Golden','Zero Álcool']:['Refrigerante lata'];
   for(const family of order){
     const entries=families.get(family);if(!entries?.length)continue;
     const row=document.createElement('div');row.className='product';
     const info=document.createElement('div'),title=document.createElement('b'),sub=document.createElement('div');
     title.textContent=family;sub.className='muted';sub.textContent=entries.length+' opções';info.append(title,sub);
     const btn=document.createElement('button');btn.type='button';btn.textContent='ESCOLHER';btn.addEventListener('click',()=>openBeverageFamily(family,entries));
     row.append(info,btn);area.appendChild(row);
   }
   for(const entry of matches)if(!beverageFamily(entry.p[0],group)&&entry.node)area.appendChild(entry.node);
 }
 const baseShowCat=showCat;
 showCat=function(c,button){
   if(c!=='Bebidas')return baseShowCat(c,button);
   baseShowCat(c,button);
   const area=document.getElementById('products');
   if(!area)return;
   const products=[...area.children].slice(0,drinks.length);
   const nav=document.createElement('div');
   nav.className='skewer-category-tabs beverage-tabs';
   const available=sections.filter(group=>group==='Cachaças e Destilados'||drinks.some(p=>drinkGroup(p[0])===group));
   const control=[];
   function draw(){
     area.innerHTML='';
     area.appendChild(nav);
     sections.forEach(group=>{
       if(selectedGroup!=='Todas'&&selectedGroup!==group)return;
       const matches=drinks.map((p,i)=>({p,node:products[i]})).filter(x=>drinkGroup(x.p[0])===group);
       if(group==='Cervejas'){const rank=n=>/^Litrinho /i.test(n)?0:/^Long Neck /i.test(n)?1:/^Lata /i.test(n)?2:3;matches.sort((a,b)=>rank(a.p[0])-rank(b.p[0])||a.p[0].localeCompare(b.p[0],'pt-BR'));}
       if(!matches.length)return;
       const title=document.createElement('div');
       title.className='beverage-group-head';
       title.textContent=(group==='Cachaças e Destilados'?'🥃 ':'🥤 ')+group.toUpperCase();
       area.appendChild(title);
       if(group==='Cachaças e Destilados'){
         const note=document.createElement('div');
         note.className='cachaca-kit-note';
         note.innerHTML='<b>🎁 APERITIVO DA CASA INCLUSO</b><span>Queijo coalho em cubinhos dourados, azeitonas verdes, gomos de limão e laranja-cravo. Cortesia em cada unidade. Venda exclusiva para maiores de 18 anos.</span>';
         area.appendChild(note);
         let previousBrand='';
         for(const x of matches){
           const currentBrand=cachaçaBrand(x.p[0]);
           if(currentBrand!==previousBrand){
             const sub=document.createElement('div');
             sub.className='cachaca-brand-head';sub.textContent='🥃 '+currentBrand;
             area.appendChild(sub);previousBrand=currentBrand;
           }
           if(x.node)area.appendChild(x.node);
         }
       }else if(group==='Cervejas'||group==='Refrigerantes'){renderBeverageFamilies(area,matches,group);}else matches.forEach(x=>{if(x.node)area.appendChild(x.node)});
     });
     for(const o of control)o.node.classList.toggle('active',o.group===selectedGroup);
   }
   for(const group of ['Todas',...available]){
     const node=document.createElement('button');
     node.type='button';
     node.className='skewer-category-chip beverage-chip';
     node.textContent=group==='Todas'?'Todas as bebidas':group;
     node.addEventListener('click',()=>{selectedGroup=group;draw()});
     nav.appendChild(node);control.push({node,group});
   }
   draw();
 };
 const originalReportCategory=reportCategory;
 reportCategory=function(name){
   const raw=String(name||'');
   if(/^(?:Sopa de Costela|Caldo da Casa)\s+(?:300|500)\s*ml(?:\s*•|$)/i.test(raw))return 'Caldos/Sopas';
   if(/^Ypióca Lata(?: •|$)/i.test(raw))return 'Bebidas';
   const withoutKit=raw.replace(/\s*•\s*Aperitivo da Casa incluso(?:\s*•.*)?$/i,'').trim();
   return originalReportCategory(withoutKit);
 };
 const originalRenderInventory=renderInventory;
 renderInventory=function(){
   originalRenderInventory();
   if(inventoryViewCategory==='Bebidas'){
     // O saldo antigo da Ypióca é usado sem duplicar unidades e o rótulo
     // exibido no estoque passa a coincidir com a nova apresentação.
     for(const node of document.querySelectorAll('#inventoryList .stock-name')){
       if(node.textContent.trim()==='Ypióca Lata'){
         node.textContent='Ypióca Prata (Lata 350 ml)';
         node.title='Cadastro de estoque original: Ypióca Lata';
       }
     }
   }
   if(inventoryViewCategory!=='Grelhados / Caldos')return;
   const area=document.getElementById('inventoryList');
   if(!area||area.querySelector('#legacyBroth500Notice'))return;
   const legacy=transitions.map(([key,newKey])=>({key,newKey,qty:Number(state.inventory?.items?.[key]?.qty||0)})).filter(x=>x.qty>0);
   if(!legacy.length)return;
   const note=document.createElement('div');
   note.id='legacyBroth500Notice';note.className='panel';
   note.style.border='1px solid #c78f3b';
   note.innerHTML='<b>⚠️ Estoque antigo de 500 ml preservado</b><p class="muted">O cardápio vende agora porções de 300 ml. Não houve conversão automática: faça a contagem física das porções de 300 ml e cadastre a quantidade pelo botão ⚖️. O saldo antigo permanece no histórico, sem ser apagado.</p>'+
     legacy.map(x=>'<div><b>'+esc(x.key)+'</b>: '+x.qty.toLocaleString('pt-BR')+' unidade(s) anteriores</div>').join('');
   area.insertAdjacentElement('afterbegin',note);
 };
})();
