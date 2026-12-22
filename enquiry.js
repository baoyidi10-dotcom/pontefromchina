(() => {
  'use strict';
  const copy = {
    en: {
      launch: 'Discuss your product', name: 'PONTE enquiry', badge: 'Guided sourcing enquiry', close: 'Close enquiry',
      title: 'A clearer brief. A quicker conversation.', intro: 'Tell Idris what you need to source from China. Prepare your brief here, then choose how to share it.',
      begin: 'Prepare my enquiry', faq: 'Quick answers', privacy: 'Your answers stay in this page until you choose to share them. Nothing is saved by this widget. Closing or reloading the page clears your answers.',
      step: 'Step', of: 'of', first: 'What are you looking for?', second: 'Where and when?', review: 'Review your enquiry',
      product: 'Product and specifications', productHint: 'For example: cotton T-shirts, sizes S–XL, own label', quantity: 'Quantity', quantityHint: 'For example: 500 units, or not decided yet',
      destination: 'Destination country', destinationHint: 'Where will the goods be used or sold?', timeline: 'Target delivery date or timeline', timelineHint: 'For example: September 2027, or flexible',
      budget: 'Target price or budget (optional)', budgetHint: 'Include the currency and whether it is per unit or total', notes: 'Other details (optional)', notesHint: 'Materials, packaging or the support you need. Please omit sensitive documents.',
      next: 'Continue', back: 'Back', edit: 'Edit enquiry', restart: 'Start again', whatsapp: 'Open WhatsApp', email: 'Open email', copy: 'Copy enquiry', copied: 'Enquiry copied.', failed: 'Copy was unavailable. Select and copy the text above.',
      sendNote: 'Copy your enquiry, then paste it into WhatsApp. Email opens a draft containing your enquiry. Avoid sharing confidential information. PONTE receives your message only when you send it.',
      hello: 'Hello Idris, I would like help sourcing from China.', subject: 'PONTE sourcing enquiry', unspecified: 'Not specified', priceLink: 'Service details (Portuguese)',
      faqTitle: 'Before we start', faqs: [
        ['Do you only work with Brazil?', 'No. Sourcing is the main offer, for buyers serving different destination markets. Requirements depend on the agreed destination.'],
        ['Who pays the factory?', 'The buyer pays the factory directly. PONTE never handles payment for the goods.'],
        ['What does a factory check cover?', 'Visual and functional checks against an agreed checklist. It is not laboratory testing, legal advice or certification.'],
        ['Where can I see your fees?', 'Sourcing fees, currency, scope and payment terms are confirmed in a proposal before work starts.']
      ]
    },
    pt: {
      launch: 'Conte o que procura', name: 'Contato PONTE', badge: 'Pedido de sourcing guiado', close: 'Fechar pedido',
      title: 'Um pedido claro. Uma conversa mais rápida.', intro: 'Conte ao Idris o que você precisa buscar na China. Prepare seu pedido aqui e escolha como compartilhar.',
      begin: 'Preparar meu pedido', faq: 'Dúvidas rápidas', privacy: 'Suas respostas ficam apenas nesta página até você decidir compartilhá-las. Este formulário não salva seus dados. Fechar ou recarregar a página apaga as respostas.',
      step: 'Etapa', of: 'de', first: 'O que você está procurando?', second: 'Para onde e para quando?', review: 'Revise seu pedido',
      product: 'Produto e especificações', productHint: 'Exemplo: camisetas de algodão, tamanhos P a GG, marca própria', quantity: 'Quantidade', quantityHint: 'Exemplo: 500 unidades, ou ainda não definido',
      destination: 'País de destino', destinationHint: 'Onde os produtos serão usados ou vendidos?', timeline: 'Data ou prazo de entrega desejado', timelineHint: 'Exemplo: setembro de 2027, ou flexível',
      budget: 'Preço-alvo ou orçamento (opcional)', budgetHint: 'Inclua a moeda e indique se é por unidade ou total', notes: 'Outras informações (opcional)', notesHint: 'Materiais, embalagem ou apoio necessário. Não inclua documentos sensíveis.',
      next: 'Continuar', back: 'Voltar', edit: 'Editar pedido', restart: 'Recomeçar', whatsapp: 'Abrir WhatsApp', email: 'Abrir e-mail', copy: 'Copiar pedido', copied: 'Pedido copiado.', failed: 'Não foi possível copiar. Selecione e copie o texto acima.',
      sendNote: 'Copie seu pedido e cole no WhatsApp. O e-mail abre um rascunho com seu pedido. Evite compartilhar informações confidenciais. A PONTE recebe sua mensagem quando você a envia.',
      hello: 'Olá, Idris. Gostaria de ajuda para buscar fornecedores na China.', subject: 'Pedido de sourcing PONTE', unspecified: 'Não informado', priceLink: 'Detalhes dos serviços',
      faqTitle: 'Antes de começar', faqs: [
        ['Vocês trabalham apenas com o Brasil?', 'Não. O sourcing é a principal oferta, para compradores que atendem diferentes mercados. Os requisitos dependem do destino acordado.'],
        ['Quem paga a fábrica?', 'Você paga a fábrica diretamente. O valor da mercadoria nunca passa pela PONTE.'],
        ['O que inclui a verificação da fábrica?', 'Verificações visuais e funcionais com base em uma lista acordada. Não é ensaio laboratorial, parecer jurídico nem certificação.'],
        ['Onde posso consultar os preços?', 'Valores, moeda, escopo e pagamento são confirmados na proposta antes do início do trabalho.']
      ]
    },
    zh: {
      launch: '咨询采购需求', name: 'PONTE 桥 · 采购咨询', badge: '采购需求填写助手', close: '关闭咨询',
      title: '需求更清楚，沟通更高效。', intro: '告诉 Idris 您需要从中国采购什么。在这里整理需求，然后选择发送方式。',
      begin: '整理我的需求', faq: '常见问题', privacy: '在您选择分享前，答案只保留在当前页面。本工具不会保存您的资料。关闭或刷新页面后，答案将被清除。',
      step: '第', of: '/', first: '您需要采购什么？', second: '发往哪里，何时需要？', review: '确认您的采购需求',
      product: '产品与规格', productHint: '例如：纯棉 T 恤，S–XL 码，自有品牌', quantity: '采购数量', quantityHint: '例如：500 件，或尚未确定',
      destination: '目的地国家', destinationHint: '产品将在哪个国家使用或销售？', timeline: '期望交货日期或时间安排', timelineHint: '例如：2027 年 9 月，或时间灵活',
      budget: '目标价格或预算（选填）', budgetHint: '请注明币种，以及是单价还是总预算', notes: '其他信息（选填）', notesHint: '材质、包装或需要的服务。请勿填写敏感文件内容。',
      next: '继续', back: '返回', edit: '修改需求', restart: '重新填写', whatsapp: '打开 WhatsApp', email: '打开邮件', copy: '复制需求', copied: '需求已复制。', failed: '无法自动复制，请选中上方文字手动复制。',
      sendNote: '请先复制需求，再粘贴到 WhatsApp。邮件会打开包含您需求的草稿。请避免分享保密信息。发送后 PONTE 才会收到您的消息。',
      hello: 'Idris 您好，我想咨询从中国采购的服务。', subject: 'PONTE 采购咨询', unspecified: '未填写', priceLink: '查看服务详情（葡萄牙语）',
      faqTitle: '开始前了解一下', faqs: [
        ['只服务巴西市场吗？', '不是。采购是主要服务，面向不同目的地市场的买家。具体要求以双方约定的目的地为准。'],
        ['由谁向工厂付款？', '买家直接向工厂付款。PONTE 不经手货款。'],
        ['工厂检查包含什么？', '依据约定清单进行目视与功能检查，不属于实验室检测、法律意见或认证。'],
        ['在哪里查看费用？', '服务费用、币种、范围与付款条款将在工作开始前的方案中确认。']
      ]
    }
  };
  const language = document.documentElement.lang.split('-')[0];
  const t = copy[language] || copy.en;
  const answers = {product: '', quantity: '', destination: '', timeline: '', budget: '', notes: ''};
  let eventContext = '';
  let suggestedProduct = '';
  const make = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  const launcher = make('button', t.launch, 'ponte-launcher');
  launcher.type = 'button'; launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', 'ponte-enquiry');
  const dialog = make('dialog', undefined, 'ponte-dialog');
  dialog.id = 'ponte-enquiry'; dialog.setAttribute('aria-labelledby', 'ponte-enquiry-name');
  const head = make('div', undefined, 'ponte-head');
  const identity = make('div');
  const name = make('strong', t.name); name.id = 'ponte-enquiry-name';
  identity.append(name, make('small', t.badge));
  const close = make('button', '×', 'ponte-close'); close.type = 'button'; close.setAttribute('aria-label', t.close);
  head.append(identity, close);
  const body = make('div', undefined, 'ponte-body');
  dialog.append(head, body); document.body.append(launcher, dialog);
  const button = (label, action, secondary = false) => {
    const el = make('button', label, 'ponte-action' + (secondary ? ' secondary' : ''));
    el.type = 'button'; el.addEventListener('click', action); return el;
  };
  const actions = (...children) => {const el = make('div', undefined, 'ponte-actions'); el.append(...children); return el;};
  const focusTitle = () => {const h = body.querySelector('h2'); h.tabIndex = -1; h.focus(); dialog.scrollTop = 0;};
  const title = text => body.append(make('h2', text));
  const priceLink = () => {const a = make('a', t.priceLink, 'ponte-textlink'); a.href = 'china-desk.html#servicos'; return a;};
  function start() {
    body.replaceChildren(); title(t.title); body.append(make('p', t.intro, 'ponte-intro'));
    body.append(actions(button(t.begin, () => form(0)), button(t.faq, faq, true)), make('p', t.privacy, 'ponte-note'));
    focusTitle();
  }
  function faq() {
    body.replaceChildren(); title(t.faqTitle);
    const list = make('div', undefined, 'ponte-faq');
    t.faqs.forEach(([q, a]) => {const d = make('details'); d.append(make('summary', q), make('p', a)); list.append(d);});
    body.append(list, make('p')); body.lastChild.append(priceLink());
    body.append(actions(button(t.begin, () => form(0)), button(t.back, start, true))); focusTitle();
  }
  function form(step) {
    body.replaceChildren();
    body.append(make('p', `${t.step} ${step + 1} ${t.of} 2`, 'ponte-progress')); title(step === 0 ? t.first : t.second);
    const formEl = make('form'); const fields = make('div', undefined, 'ponte-fields');
    const keys = step === 0 ? ['product', 'quantity'] : ['destination', 'timeline', 'budget', 'notes'];
    keys.forEach(key => {
      const label = make('label', undefined, 'ponte-field'); label.append(make('span', t[key]));
      const input = make(key === 'product' || key === 'notes' ? 'textarea' : 'input');
      input.name = key; input.id = `ponte-${key}`; input.value = answers[key]; input.placeholder = t[key + 'Hint'];
      input.required = !eventContext && ['product', 'quantity', 'destination', 'timeline'].includes(key);
      input.maxLength = key === 'product' || key === 'notes' ? 350 : 120;
      input.autocomplete = 'off';
      input.addEventListener('input', () => {answers[key] = input.value;}); label.append(input); fields.append(label);
    });
    const next = make('button', step === 0 ? t.next : t.review, 'ponte-action'); next.type = 'submit';
    formEl.addEventListener('submit', event => {
      event.preventDefault();
      for (const key of keys) {
        const input = formEl.elements.namedItem(key);
        if (input.required && !input.value.trim()) {input.value = ''; input.reportValidity(); input.focus(); return;}
        answers[key] = input.value.trim();
      }
      step === 0 ? form(1) : review();
    });
    formEl.append(fields, actions(next, button(t.back, () => step === 0 ? start() : form(0), true)));
    body.append(formEl); focusTitle();
  }
  function message() {
    const eventLabel = {en: 'Exhibition', pt: 'Feira', zh: '展会'}[language] || 'Exhibition';
    return t.hello + '\n\n' + (eventContext ? eventLabel + ': ' + eventContext + '\n' : '') + Object.keys(answers).filter(key => answers[key]).map(key => `${t[key]}: ${answers[key]}`).join('\n') + '\n\nhttps://pontefromchina.com/';
  }
  function reset() {
    Object.keys(answers).forEach(key => answers[key] = '');
    eventContext = '';
    suggestedProduct = '';
    body.replaceChildren();
  }
  function review() {
    body.replaceChildren(); title(t.review); const text = message();
    const summary = make('div', text, 'ponte-summary'); summary.tabIndex = 0;
    const wa = make('a', t.whatsapp, 'ponte-action'); wa.href = 'https://wa.me/33766312130'; wa.target = '_blank'; wa.rel = 'noopener noreferrer';
    const mail = make('a', t.email, 'ponte-action secondary'); mail.href = 'mailto:baoyidi10@gmail.com?subject=' + encodeURIComponent(t.subject) + '&body=' + encodeURIComponent(text);
    const status = make('p', '', 'ponte-status'); status.setAttribute('role', 'status');
    const copyButton = button(t.copy, async () => {
      try {await navigator.clipboard.writeText(text); status.textContent = t.copied;}
      catch {status.textContent = t.failed; const range = document.createRange(); range.selectNodeContents(summary); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); summary.focus();}
    }, true);
    body.append(summary, make('p', t.sendNote, 'ponte-intro'), actions(wa, mail, copyButton), status,
      actions(button(t.edit, () => form(0), true), button(t.restart, () => {reset(); start();}, true)));
    focusTitle();
  }
  document.addEventListener('ponte:enquiry', event => {
    const {product, eventName} = event.detail || {};
    if (product && (!answers.product.trim() || answers.product === suggestedProduct)) {
      answers.product = product;
      suggestedProduct = product;
    }
    eventContext = eventName || '';
    if (!dialog.open) dialog.showModal();
    launcher.hidden = true;
    form(0);
  });
  launcher.addEventListener('click', () => {dialog.showModal(); launcher.hidden = true; start();});
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {reset(); launcher.hidden = false; launcher.focus();});
})();
