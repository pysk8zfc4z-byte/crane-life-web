function e(e){let t=document.createElement(`dialog`);t.className=`vgame fs yoru-window`,t.dataset.game=`yorunobori`,t.setAttribute(`aria-label`,`よるのぼり`),t.innerHTML=`
    <header>
      <button type="button" class="yoru-back" aria-label="ビデオゲームの一覧へ戻る">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        <span>ゲーム一覧</span>
      </button>
      <strong>よるのぼり</strong>
      <span class="yoru-status">無料</span>
    </header>
    <div class="yoru-stage">
      <div class="yoru-loading" role="status">
        <span>よるのぼりを準備中…</span>
        <button type="button" hidden>もう一度読み込む</button>
      </div>
    </div>`;let n=t.querySelector(`.yoru-stage`),r=t.querySelector(`.yoru-loading`),i=r.querySelector(`span`),a=r.querySelector(`button`),o=t.querySelector(`.yoru-back`),s=t.querySelector(`.yoru-status`);document.body.append(t);let c,l,u=0,d=!1;function f(){t.open&&t.close()}function p(){window.clearTimeout(u),c?.remove(),c=void 0,l=void 0,d=!1}function m(){p(),r.hidden=!1,a.hidden=!0,i.textContent=`よるのぼりを準備中…`;let m=document.createElement(`iframe`);c=m,m.title=`よるのぼり`,m.hidden=!0,m.yoru={get sound(){return t.open&&e.soundEnabled()},get vibrate(){return t.open&&e.vibrationEnabled()},close:f,begin:()=>c===m&&t.open&&e.beginVideo(),phase(e){c===m&&(d=e,t.dataset.phase=e?`play`:`title`,s.textContent=e?`プレイ中`:`無料`,o.querySelector(`span`).textContent=e?`中断して戻る`:`ゲーム一覧`)},attach(e){c===m&&t.open&&(window.clearTimeout(u),l=e,r.hidden=!0,m.hidden=!1,this.phase(!1),m.focus({preventScroll:!0}))}},m.src=`./yorunobori/index.html`;let h=()=>{l||c!==m||(i.textContent=navigator.onLine?`読み込めませんでした。通信を確認してください。`:`よるのぼりの保存が途中です。オンラインで保存を再開してください。`,a.hidden=!1)};m.addEventListener(`load`,h),u=window.setTimeout(h,18e3),n.append(m)}return t.addEventListener(`close`,()=>{t.open||(l?.hide()||p(),e.onExit())}),o.addEventListener(`click`,f),a.addEventListener(`click`,m),{get active(){return d},open(){t.open||(t.showModal(),l?(l.show(),c?.focus({preventScroll:!0})):m())},close:f}}export{e as createWindow};