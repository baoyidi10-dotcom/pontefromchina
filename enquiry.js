'use strict';
/* PONTE's two-step enquiry. All answer state belongs to this dialog instance.
   Never use an answer to build a URL, analytics payload, filename or API call. */
(() => {
 const {t,one,all,lang,root,show,close,copy,focus,plan,clear,large}=Ponte;
 const dialog=one('#ponte-enquiry'),body=one('.brief-body',dialog),stepLabel=one('.brief-step',dialog);
 const sheetTitle=one('#brief-type',dialog),headingDefault=sheetTitle.textContent;
 const china=root.dataset.page==='site';
 const icon=name=>one('.ico-'+name,one('#brief-icons').content).cloneNode(true);
 const s={
   privacy:t('Your draft stays on this page. Closing it or reloading clears your answers.','O rascunho fica só nesta página. Fechar a consulta ou recarregar a página apaga as respostas.','草稿只保留在当前页面。关闭窗口或刷新页面会清除填写的内容。'),
   send:t('Copy the text and paste it into your preferred app. Attach photos there if needed. Nothing is sent automatically.','Copie o texto e cole no aplicativo que preferir. Se quiser, anexe as fotos por lá. Nada é enviado automaticamente.','复制文字后，在常用的应用里粘贴，需要时再附上照片。这里不会自动发送任何内容。'),
   next:t('Continue','Continuar','下一步'),back:t('Back','Voltar','上一步'),
   optional:t('Optional','Opcional','选填'),
   uncertain:t('To be confirmed','A confirmar','待确认'),
   flexible:t('Flexible','Flexível','时间灵活'),
   review:t('Review brief','Revisar consulta','预览需求单'),
   edit:t('Edit answers','Editar respostas','修改答案'),
   restart:t('Start again','Recomeçar','重新填写'),
   editMessage:t('Edit the message','Editar mensagem','编辑内容'),
   copy:t('Copy text','Copiar texto','复制文字'),
   copied:t('Copied. Paste into your message.','Texto copiado. Cole na sua mensagem.','已复制。请粘贴到要发送的消息中。'),
   manual:t('Select and copy your message above.','Selecione e copie a mensagem acima.','请选择上方内容并手动复制。'),
   contact:t('Talk to Idris','Falar com Idris','联系 Idris'),
   more:t('More ways I can help','Outros serviços','更多服务'),
   picture:t('Save PNG','Salvar PNG','保存图片'),
   save:t('Save as text','Salvar como texto','保存文本'),
   ready:t('Your download is ready.','Seu arquivo está pronto.','文件已生成。'),
   required:t('Please fill in this field.','Preencha este campo.','请填写此项。'),
   invalid:t('Write a message first.','Escreva uma mensagem primeiro.','请先填写消息内容。'),
   busy:t('Preparing your image…','Preparando a imagem…','正在生成图片…'),
   failed:t('Image unavailable. Save the text or copy it instead.','Não foi possível gerar a imagem. Salve ou copie o texto.','图片生成失败。可以保存或复制文字。'),
   step:t('Step','Etapa','步骤'),
   notes:t('Other details','Outros detalhes','其他补充'),
   budget:t('Target price or budget','Preço-alvo ou orçamento','目标价或预算'),
   tip:t('Skip sensitive details and documents.','Evite dados e documentos sigilosos.','请勿填写敏感信息或机密文件内容。')
 };
 const fields={
   product:[t('Product or link','Produto ou link','产品或链接'),t('Cotton T-shirts, sizes S–XL, my own label','Camisetas de algodão da P à GG com a minha marca','纯棉 T 恤，S 至 XL 码，自有品牌')],
   quantity:[t('Quantity','Quantidade','数量'),t('500 pieces','500 unidades','500 件'),s.uncertain],
   destination:[t('Destination country','País de destino','目的国'),t('Where will it be sold?','Onde vai vender o produto?','将在哪个国家销售或使用？'),s.uncertain],
   timeline:[t('Delivery timeframe','Prazo de entrega','期望交付时间'),t('September 2027','Setembro de 2027','2027 年 9 月'),s.flexible],
   budget:[s.budget,t('US$5 per item','US$ 5 a unidade','注明币种、单价或总额'),'',true],
   notes:[s.notes,t('Materials, packaging or any open questions','Material, embalagem ou alguma dúvida','材质、包装或还有哪些问题'),'',true],
   supplier:[t('Supplier name or link','Nome ou link do fornecedor','供应商名称或链接'),t('Company name or website','Nome ou site da empresa','公司全名或供应商主页')],
   check:[t('What should I check?','O que devo verificar?','希望核实什么？'),t('Match the approved sample, test the plug…','Conferir a amostra aprovada, testar o plugue…','与确认样比对、试用插头等')],
   order:[t('Order stage','Etapa do pedido','订单进度'),t('Quote, in production, ready…','Cotação, em produção, pronto…','报价、生产中或即将发货')],
   support:[t('What help do you need?','De que ajuda precisa?','需要哪些帮助？'),t('Supplier meetings and interpreting','Reuniões com fornecedores e interpretação','工厂洽谈、现场口译等')],
   date:[t('Travel dates','Datas da viagem','出行时间'),t('An approximate week is fine','Pode ser a semana aproximada','大致日期即可'),s.flexible],
   party:[t('How many visitors?','Número de visitantes','同行人数'),t('2 people','2 pessoas','2 人'),s.uncertain,true],
   phase:[t('Fair and dates','Feira e datas','展会和日期'),t('Canton Fair, spring 2027','Feira de Cantão, abril de 2027','2027 年春季广交会'),t('Help me choose a phase','Quero ajuda para escolher a fase','需要协助选择展期')],
   city:[t('City or area','Cidade ou região','城市或地区'),t('Guangzhou, Foshan…','Guangzhou, Foshan…','广州、佛山等'),s.uncertain],
   category:[t('Product or industry','Produto ou setor','产品或行业'),t('Textiles and garment accessories','Tecidos e aviamentos','纺织品和服装辅料')],
   audience:[t('Target customer','Público-alvo','目标客户'),t('Retailers or distributors','Lojas ou distribuidores','零售商、经销商或消费者'),s.uncertain],
   material:[t('What do you want to create?','O que deseja criar?','想制作什么内容？'),t('Catalogue, sales page, promotional film…','Catálogo, página de vendas, vídeo de divulgação…','产品目录、销售页面、宣传片等')],
   market:[t('Market or language','Mercado ou idioma','市场或语言'),t('Brazil, Brazilian Portuguese','Brasil, português do Brasil','巴西市场、巴西葡语等'),s.uncertain],
   frequency:[t('Order frequency','Frequência dos pedidos','下单频率'),t('Monthly or by season','Por mês ou por estação','每月或按季节'),s.uncertain],
   question:[t('Your first question','Sua primeira pergunta','最想解决的问题'),t('Can my current price work in Brazil?','Meu preço atual é viável no Brasil?','目前的价格在巴西有竞争力吗？')],
   call:[t('Preferred time for a call','Melhor horário para uma conversa','方便通话的时间'),t('Day, time and time zone','Dia, hora e fuso horário','请注明日期、时间和时区'),s.flexible,true],
   target:[t('What are you developing?','O que quer desenvolver?','要开发的产品'),t('A sketch, product idea or reference link','Um esboço, uma ideia ou um link de referência','草图、想法或参考链接')],
   service:[t('Service of interest','Serviço de interesse','意向服务'),t('Market entry audit','Estudo de mercado','市场进入评估')]
 };
 const names={
   source:t('Find a supplier','Buscar fornecedor','寻找供应商'),
   sample:t('Check a sample','Conferir uma amostra','核对样品'),
   supplier:t('Check a supplier','Verificar fornecedor','核查供应商'),
   order:t('Follow an order','Acompanhar um pedido','跟进订单'),
   brand:t('Develop a product','Desenvolver produto','开发产品'),
   digital:t('Present a product','Apresentar produto','产品推广'),
   desk:t('Ongoing China Desk','Apoio mensal na China','长期采购支持'),
   visit:t('Plan a visit','Planejar uma visita','安排考察'),
   fair:t('Visit a trade fair','Visitar uma feira','参加展会'),
   brazil:t('Brazil market entry','Entrada no Brasil','进入巴西市场')
 };
 const packages={
  audit:t('Market entry audit','Estudo de mercado','市场进入评估'),
  ongoing:t('Ongoing support','Apoio contínuo','长期支持'),
  launch:t('Launch support','Apoio ao lançamento','落地执行')
 };
 const sourcing=[['product','quantity'],['destination','timeline','budget','notes']];
 const schema={
   source:sourcing,sample:sourcing,
   supplier:[['supplier','product'],['check','timeline','destination','notes']],
   order:[['product','order'],['support','timeline','notes']],
   brand:[['target','quantity'],['destination','timeline','budget','notes']],
   digital:[['product','audience'],['material','market','timeline','notes']],
   desk:[['product','frequency'],['support','destination','notes']],
   visit:[['category','support'],['date','city','party','notes']],
   fair:[['category','phase'],['support','party','notes']],
   brazil:[['product','question'],['service','audience','call','notes']]
 };
 const first={
   source:t('What do you *need?*','O que você *procura?*','你在找*什么产品？*'),
   sample:t('Check the *details.*','Confira os *detalhes.*','核对*样品细节。*'),
   supplier:t('Which *supplier?*','Quem *fabrica?*','是哪家*供应商？*'),
   order:t('How’s the *order going?*','Como está *o pedido?*','订单*到哪一步了？*'),
   brand:t('Show me *the idea.*','Conte *sua ideia.*','说说你的*想法。*'),
   digital:t('Who’s it *for?*','Para *quem?*','面向*哪些客户？*'),
   desk:t('How often *do you buy?*','Com que frequência *você compra?*','多久*采购一次？*'),
   visit:t('Plan *your visit.*','Planeje *sua visita.*','规划你的*考察。*'),
   fair:t('At *the fair.*','Na *feira.*','安排*观展行程。*'),
   brazil:t('Selling *in Brazil.*','Vender *no Brasil.*','在巴西*销售。*')
 };
 const secondary={
   source:t('Where *and when?*','Onde *e quando?*','送往哪里，*何时交付？*'),
   supplier:t('What matters *most?*','O que é *essencial?*','重点*核实什么？*'),
   details:t('A few *details.*','Alguns *detalhes.*','再补充*几点。*'),
   visit:t('When *and where?*','Quando *e onde?*','时间与*地点。*'),
   brazil:t('Plan *a call.*','Vamos *conversar?*','预约*沟通。*')
 };
 const multi=['product','notes','support','check','question','target','material'];
 const pages={en:'brazil-audit-en.html',pt:'brazil-audit-pt.html',zh:'brazil-audit-zh.html'};
 const make=(tag,text='',cls='')=>{
   const el=document.createElement(tag);
   if(text)el.textContent=text;
   if(cls)el.className=cls;
   return el;
 };
 function action(text,fn,cls='line-link',svg){
   const el=make('button','',cls);
   el.type='button';
   el.append(make('span',text));
   if(svg)el.append(icon(svg));
   if(fn)el.addEventListener('click',fn);
   return el;
 }
 const image=()=>{
   const el=make('img');
   el.src='assets/badge.webp';el.alt='';el.width=340;el.height=222;
   return el;
 };
 function title(text){
   const el=make('h2');
   el.id='brief-title';el.tabIndex=-1;
   text.split('*').forEach((part,i)=>el.append(i%2?make('em',part):document.createTextNode(part)));
   return el;
 }
 let answers=Object.create(null),route='',session=0,message='',snapshot='',screen='',edition=0;
 const reset=()=>{
   answers=Object.create(null);route='';message='';snapshot='';screen='';session++;edition++;
   body.replaceChildren();stepLabel.textContent='';sheetTitle.textContent=headingDefault;
 };
 function fresh(view,status=''){
   screen=view;edition++;
   body.replaceChildren();
   body.dataset.view=view;
   sheetTitle.textContent=view==='choice'?headingDefault:names[route]||headingDefault;
   stepLabel.textContent=status;
   dialog.scrollTop=0;
 }
 function focusHeading(){dialog.scrollTop=0;focus(one('#brief-title',dialog))}
 function privacy(){
   const area=make('div','','privacy');
   area.append(make('p',s.privacy));
   const chat=action(s.contact,null,'line-link','ne');
   chat.dataset.talk='';
   chat.setAttribute('aria-haspopup','dialog');
   area.append(chat);
   return area;
 }


 function choose(){
   fresh('choice');
   const lead=make('div','','choice-lead');
   lead.append(title(t('Where can *I help?*','Como posso *ajudar?*','需要*哪些帮助？*')),image());
   const list=make('div','','route-list');
   const option=key=>{
     const el=action(names[key],()=>{
       const saved=key===route?{...answers}:{};
       begin(key,{},saved);
     },'route','east');
     el.dataset.route=key;
     return el;
   };
   ['source','supplier','visit','fair'].forEach(key=>list.append(option(key)));
   const details=make('details','','extra-routes');
   const heading=make('summary',s.more);
   heading.append(icon('down'));details.append(heading);
   ['order','brand','digital','desk'].forEach(key=>details.append(option(key)));
   const cross=make('a',names.brazil,'route');
   cross.href=pages[lang];cross.append(icon('ne'));details.append(cross);
   list.append(details);
   const help=make('a',t('Quick answers','Dúvidas frequentes','常见问题'),'quick-answers');
   help.href='#faq';help.append(icon('east'));
   help.addEventListener('click',()=>{close(dialog,false)});
   list.append(help);
   body.append(lead,list,privacy());
   focusHeading();
 }
 function begin(key,context={},saved={}){
   if(!Object.hasOwn(schema,key))key=china?'source':'brazil';
   reset();route=key;
   switch(key){
     case 'sample': {
       const outer=large()?86:80,inner=large()?80:74;
       answers.product=t(
         `Embroidered patch, ${outer} mm overall. Artwork ${inner} mm wide with a 3 mm border on each side.`,
         `Patch bordado, ${outer} mm no total. Arte de ${inner} mm com uma borda de 3 mm de cada lado.`,
         `刺绣布章，成品总宽 ${outer} 毫米。图案宽 ${inner} 毫米，两侧包边各 3 毫米。`);
       answers.notes=t('Please confirm whether the quote includes both edges. What tolerance can you hold? Can you send a sample photo with a ruler?','Os dois lados da borda entram na cotação? Qual é a tolerância? Pode enviar uma foto da amostra com uma régua?','请确认报价是否含两侧包边，并说明成品宽度的允许偏差。可以发一张带尺子的样品照片吗？');
       break;
     }
     case 'visit':
       answers.city=t('Guangzhou','Guangzhou','广州');
       answers.support=plan().join(lang==='zh'?'、':', ');
       break;
     case 'fair': {
       const canton=t('Canton Fair','Feira de Cantão','广交会');
       answers.phase=context.eventName || (context.event?canton+' · '+context.event:'');
       answers.support=plan().join(lang==='zh'?'、':', ')||t('Exhibitor research, interpreting and supplier follow-up','Pesquisa de expositores, interpretação e contato com fornecedores após a feira','筛选展商、现场口译和展后跟进');
       if(context.product)answers.category=context.product;
       break;
     }
     case 'brazil':
       answers.service=packages[context.pack]||packages.audit;
       break;
     default: if(context.product)answers.product=context.product;
   }
   Object.assign(answers,saved);
   form(0);
 }
 function clearError(el){
   el.removeAttribute('aria-invalid');
   one('#'+el.id+'-error',dialog).textContent='';
 }
 function field(key){
   const [name,hint,suggest,optional]=fields[key];
   const row=make('div','','field field-'+key);
   const label=make('label',name);
   label.htmlFor='ponte-'+key;
   if (optional)label.append(make('span',s.optional));
   const input=make(multi.includes(key)?'textarea':'input');
   input.name=key;
   input.id=label.htmlFor;
   input.placeholder=hint;
   input.autocomplete='off';
   input.spellcheck=false;
   input.required=!optional;
   input.maxLength=multi.includes(key)?350:120;
   if(multi.includes(key))input.rows=key==='product'||key==='target'?3:2;
   input.value=(answers[key]||'').slice(0,input.maxLength);
   const error=make('span','','field-error');
   error.id=input.id+'-error';error.setAttribute('role','alert');
   input.setAttribute('aria-describedby',error.id);
   input.addEventListener('input',()=>{
     answers[key]=input.value;
     if(input.value.trim())clearError(input);
   });
   row.append(label,input,error);
   if(suggest) {
     const fill=action(suggest,()=>{
       input.value=suggest;answers[key]=suggest;
       clearError(input);focus(input);
       if(input.setSelectionRange)input.setSelectionRange(0,suggest.length);
     },'fill');
     row.append(fill);
   }
   return row;
 }
 function form(index){
   fresh('step',s.step+' '+(index+1)+' / 2');
   const keys=schema[route][index];
   const head=index===0?first[route]:(secondary[route]||(['brand','sample'].includes(route)?secondary.source:secondary.details));
   const meter=make('div','','meter');
   meter.append(make('span','','done'),make('span','',index?'done':''));
   body.append(meter,title(head));
   if(index===0 && route==='sample')body.append(make('p',t('Illustrative details. Change them to match your product.','Exemplo ilustrativo. Adapte os dados ao seu produto.','以下为示例，请按你的产品修改。'),'example-warning'));
   if(index===0 && route==='brazil')body.append(make('p',t('The first 30-minute conversation is free. This prepares a request for a call.','A primeira conversa de 30 minutos é gratuita. Aqui você prepara uma solicitação de contato.','首次沟通免费，约 30 分钟。请先整理准备咨询的问题。'),'example-warning'));
   const formEl=make('form','','brief-form');
   formEl.autocomplete='off';formEl.noValidate=true;
   const rows=make('div','','brief-fields');
   keys.forEach(key=>rows.append(field(key)));
   const actions=make('div','','form-actions');
   const next=action(index?s.review:s.next,null,'button ink','east');
   next.type='submit';
   actions.append(next);
   if(index || china)actions.append(action(s.back,()=>{
     if(index)form(0);
     else choose();
   },'back','back'));
   formEl.append(rows,actions);
   formEl.addEventListener('submit',e=>{
     e.preventDefault();
     let failed;
     for(const key of keys){
       const input=formEl.elements.namedItem(key);
       if(input.required&&!input.value.trim()){
         input.setAttribute('aria-invalid','true');
         one('#'+input.id+'-error',dialog).textContent=s.required;
         if (!failed)failed=input;
       }else answers[key]=input.value.trim();
     }
     if(failed){
       failed.focus();
       failed.scrollIntoView({block:'nearest',behavior:'instant'});
       return;
     }
     if(index)review();else form(1);
   });
   body.append(formEl,privacy());
   focusHeading();
 }
 function draft(){
   const greeting=t('Hello Idris,','Olá, Idris!','Idris，你好！');
   const intro={
     source:t('I’d like your help finding a supplier in China.','Quero ajuda para encontrar um fornecedor na China.','我想请你帮忙在中国寻找供应商。'),
     sample:t('Could you check a sample with the supplier?','Você pode conferir uma amostra com o fornecedor?','可以帮我向供应商核对一下样品吗？'),
     supplier:t('Could you help me check a supplier?','Gostaria de verificar um fornecedor.','想请你帮忙核查一家供应商。'),
     order:t('I’d like your help following up on an order.','Preciso de ajuda para acompanhar um pedido.','我需要协助跟进一笔订单。'),
     brand:t('Can you help me develop this product?','Você pode me ajudar a desenvolver este produto?','我想请你帮忙开发这款产品。'),
     digital:t('I’d like to present this product in a new market.','Quero apresentar este produto em um novo mercado.','我想把这款产品介绍给海外客户。'),
     desk:t('Could we discuss ongoing support through China Desk?','Gostaria de conversar sobre o apoio mensal do China Desk.','想咨询长期采购支持。'),
     visit:t('Can we plan a business visit together?','Gostaria de planejar uma viagem de negócios com você.','想请你帮我安排一次商务考察。'),
     fair:t('Could you help me plan a trade fair visit?','Preciso de ajuda para planejar a visita a uma feira.','我想请你协助安排观展。'),
     brazil:t('Can we arrange a first call about the Brazilian market?','Podemos marcar uma conversa sobre o mercado brasileiro?','我想预约一次巴西市场咨询。')
   }[route];
   const join=lang==='zh'?'　':' — ';
   const values=schema[route].flat().filter(k=>answers[k]).map(k=>fields[k][0]+join+answers[k]);
   return [greeting,intro,'',...values].join('\n');
 }
 function review(){
   fresh('review',t('Draft','Rascunho','草稿'));
   const current=draft();
   const prior=message;
   const changed=snapshot && current!==snapshot;
   if(!snapshot||changed)message=current;
   const offerRestore=changed && prior!==snapshot;
   snapshot=current;
   body.append(title(t('Ready to *share.*','Pronto para *enviar.*','确认*需求单。*')));
   const card=make('div','','paper-draft');
   const band=make('div','','draft-band');
   const name=make('label',s.editMessage);
   name.htmlFor='ponte-message';
   band.append(name,icon('pen'));
   const box=make('textarea','','ponte-summary');
   box.id='ponte-message';box.value=message;box.rows=9;
   box.autocomplete='off';box.spellcheck=false;
   box.maxLength=Math.max(1800,box.value.length);
   box.setAttribute('aria-describedby','draft-status');
   card.append(band,box);
   body.append(card);
   const actions=make('div','','draft-actions');
   const status=make('p','','draft-status');status.id='draft-status';status.setAttribute('role','status');
   if(offerRestore) {
     const restore=action(t('Restore earlier wording','Recuperar o texto anterior','恢复之前的文字'),()=>{
       message=prior;box.value=message;box.removeAttribute('aria-invalid');
       status.textContent='';restore.remove();box.focus();
     },'fill');
     body.append(restore);
   }
   box.addEventListener('input',()=>{message=box.value;status.textContent='';box.removeAttribute('aria-invalid')});
   function valid(){
     if(box.value.trim())return true;
     box.setAttribute('aria-invalid','true');
     box.focus();status.textContent=s.invalid;
     return false;
   }
   const identity=session,layout=edition;
   const same=()=>dialog.open && session===identity&&edition===layout&&screen==='review';
   const copyBtn=action(s.copy,async()=>{
     if(!valid())return;
     const text=box.value;
     const ok=await copy(text);
     if(!same()||box.value!==text)return;
     status.textContent=ok?s.copied:s.manual;
     if(!ok){box.focus();box.select();box.setSelectionRange(0,box.value.length)}
   },'button ink','copy');
   const pngBtn=action(s.picture,async()=>{
     if(!valid())return;
     const text=box.value;
     pngBtn.disabled=true;
     try {
       status.textContent=s.busy;
       const render=await getRenderer();
       if(!same()||box.value!==text)return;
       const blob=await render(text,names[route]);
       if(same() && box.value===text){download(blob,'png');status.textContent=s.ready}
     } catch {if(same()&&box.value===text)status.textContent=s.failed}
     finally{pngBtn.disabled=false}
   },'button outline','save');
   const textBtn=action(s.save,()=>{
     if(!valid())return;
     download(new Blob(['\uFEFF',box.value],{type:'text/plain;charset=utf-8'}),'txt');
     status.textContent=s.ready;
   },'text-save');
   actions.append(copyBtn,pngBtn,textBtn);
   const share=make('div','','message-apps');
   const wa=make('a','WhatsApp'),mail=make('a',t('Email','E-mail','电子邮件'));
   wa.href='https://wa.me/33766312130';wa.target='_blank';wa.rel='noopener noreferrer';
   mail.href='mailto:baoyidi10@gmail.com';
   [wa,mail].forEach(el=>el.append(icon('ne')));
   const qr=action(t('WeChat','WeChat','微信'),null,'','plus');qr.dataset.wechat='';
   qr.setAttribute('aria-haspopup','dialog');
   share.append(wa,mail,qr);
   const edits=make('div','','edit-draft');
   edits.append(action(s.edit,()=>form(0),'back','back'),action(s.restart,()=>{reset();clear();if(china)choose();else begin('brazil')},'start-over'));
   body.append(actions,status,make('p',s.send,'share-note'),share,edits,make('p',s.privacy,'fine'));
   focusHeading();
 }
 // Load the illustrated export only when the visitor asks for it.
 let renderer;
 function getRenderer(){
   if(!renderer)renderer=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.src='keepsake.js';
     script.onload=()=>resolve(window.renderPonteCard);
     script.onerror=()=>{renderer=null;script.remove();reject(new Error('Local image renderer unavailable'))};
     document.head.append(script);
   });
   return renderer;
 }
 const downloads=new Set();
 function revoke(href){URL.revokeObjectURL(href);downloads.delete(href)}
 function download(blob,ext){
   if(!blob)throw new Error('Bad file');
   const url=URL.createObjectURL(blob);
   downloads.add(url);
   const a=make('a');
   a.download='PONTE-'+(china?'Guangzhou':'Brasil')+'-'+lang+'.'+ext;
   a.href=url;
   dialog.append(a);a.click();a.remove();
   setTimeout(()=>revoke(url),4500);
 }
 function start(kind,context,from){
   if(dialog.open)return;
   reset();
   show(dialog,from);
   if(kind==='choose')choose();
   else begin(kind,context);
 }
 document.addEventListener('click',e=>{
   const launch=e.target.closest('[data-enquire]');
   if(launch)start(launch.dataset.enquire,launch.dataset,launch);
 });
 document.addEventListener('ponte:enquiry',e=>{
   const {product,eventName}=e.detail||{};
   const item=typeof product==='string'?product.slice(0,350):'';
   const event=typeof eventName==='string'?eventName.slice(0,120):'';
   start(china?event?'fair':'source':'brazil',{product:item,eventName:event},document.activeElement);
 });
 dialog.addEventListener('ponte:reset',()=>{
   const visit=['fair','visit'].includes(route);
   reset();if(visit)clear();
   downloads.forEach(revoke);
 });
 window.addEventListener('pagehide',reset);
})();
