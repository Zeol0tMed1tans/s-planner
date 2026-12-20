// Loaded in both the shell and Galaxy. Frame events do not bubble to the shell.
(() => {
  const editor = 'input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]';
  const reading = '.note-md,.note-grid,pre,code,.att-preview-text,[data-selectable]';
  const inPath = (event,selector) => event.composedPath().some(el=>el.matches?.(selector));
  window.addEventListener('keydown',event=>{
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey) {
      const key = event.key.toLowerCase();
      if (key==='p' || (key==='s' && !inPath(event,editor+',.note-desk,.instant-pad'))) {
        event.preventDefault();
      }
    }
  },true);
  document.addEventListener('contextmenu',event=>{
    if (event.defaultPrevented || inPath(event,editor+','+reading+',a[href]')) return;
    event.preventDefault();
    const target = event.target.closest('.tt-cell,.note-card');
    if (!target) return;
    // Reuse existing non-destructive commands and their normal dirty guards.
    const note = target.matches('.note-card');
    const zh = window.Store?.settings().lang?.startsWith('zh');
    const dialog = document.createElement('dialog');
    dialog.className = 'planner-menu';
    dialog.setAttribute('aria-label',zh?'快捷操作':'Quick actions');
    const close = () => dialog.close();
    function add(label,action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = () => {close(); if(target.isConnected) action();};
      dialog.append(button);
    }
    const title = note ? (zh?'阅读笔记':'Read note') : (zh?'编辑课程':'Edit lesson');
    add(!note && target.textContent.trim()==='+' ? (zh?'添加课程':'Add lesson') : title,()=>target.click());
    if (note) {
      const star = target.querySelector('[data-testid=note-card-header] button');
      if (star) add(zh?'切换星标':'Toggle star',()=>star.click());
    } else {
      const colors = document.querySelector('[data-testid=tt-colors-btn]');
      if (colors) add(zh?'科目颜色':'Subject colors',()=>colors.click());
    }
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
    document.body.append(dialog);
    dialog.showModal();
    dialog.style.left = Math.max(4,Math.min(event.clientX,innerWidth-dialog.offsetWidth-6))+'px';
    dialog.style.top = Math.max(4,Math.min(event.clientY,innerHeight-dialog.offsetHeight-6))+'px';
  });
})();
