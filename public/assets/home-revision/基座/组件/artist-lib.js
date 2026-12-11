// 艺人库 · <ty-artist-lib>：资产板块与首页 Tab 共用同一套筛选、卡片、申请合作
(() => {
  const { icon, toast, validate } = window.TY;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const IMG = (n) => new URL(`../../资产/assets/艺人/艺人-${n}.jpg`, import.meta.url).href;

  const ARTISTS = [
    { name: "曾奕淇", gender: "男", age: "18–25岁", star: "双子座", price: 500, kinds: ["AI短剧", "商业广告"], intro: "阳光少年感，五官立体、笑容干净，适配校园青春、甜宠恋爱题材，也能演热血励志的成长型主角。" },
    { name: "余招胜", gender: "男", age: "18–25岁", star: "白羊座", price: 400, kinds: ["AI短剧", "实拍短剧"], intro: "清瘦少年脸，眼神灵动，擅长邻家弟弟、逆袭学霸一类角色，情绪转换自然。" },
    { name: "杨丽", gender: "女", age: "36–40岁", star: "处女座", price: 600, kinds: ["AI短剧", "商业广告"], intro: "温婉知性的都市女性形象，适配家庭伦理、职场母亲、品牌口播，亲和力强。" },
    { name: "邢警锋", gender: "男", age: "26–30岁", star: "水瓶座", price: 500, kinds: ["AI短剧"], intro: "清冷疏离型青年脸，气质忧郁高级，适配都市情感、悬疑AI短剧，可演深情男主，也能塑造偏执的反派角色。" },
    { name: "巫传碧", gender: "女", age: "50岁以上", star: "巨蟹座", price: 450, kinds: ["AI短剧", "实拍短剧"], intro: "慈祥稳重的长辈形象，适配家庭剧中的母亲、奶奶，以及年代题材里的坚韧女性。" },
    { name: "韦家业", gender: "男", age: "18–25岁", star: "狮子座", price: 550, kinds: ["AI短剧", "AI直播"], intro: "轮廓分明、气场干练，适配霸总、少帅、电竞选手等高光男主，镜头表现力强。" },
    { name: "林晓棠", gender: "女", age: "18–25岁", star: "双鱼座", price: 500, kinds: ["AI短剧", "AI直播", "商业广告"], intro: "清透初恋脸，长发素颜也耐看，适配甜宠、校园、古装仙侠女主，直播亲和力好。" },
    { name: "宋知远", gender: "男", age: "31–35岁", star: "摩羯座", price: 650, kinds: ["实拍短剧", "商业广告"], intro: "成熟稳重的精英男性形象，适配职场、商战、律政题材，也适合金融与汽车品牌广告。" },
    { name: "苏念", gender: "女", age: "26–30岁", star: "天秤座", price: 550, kinds: ["AI短剧", "商业广告"], intro: "气质清冷带一点慵懒，适配大女主、复仇逆袭题材，美妆与服饰广告表现佳。" },
    { name: "周以恒", gender: "男", age: "41–50岁", star: "金牛座", price: 600, kinds: ["AI短剧", "实拍短剧"], intro: "沉稳可靠的中年男性，适配父亲、企业家、警队队长等角色，台词功底扎实。" },
    { name: "许佳宁", gender: "女", age: "31–35岁", star: "天蝎座", price: 550, kinds: ["AI短剧", "AI直播"], intro: "干练知性的轻熟女形象，适配职场女强人、医生、律师，也适合知识类直播。" },
    { name: "陈小满", gender: "男", age: "18岁以下", star: "射手座", price: 300, kinds: ["AI短剧"], intro: "青涩少年感，适配校园剧中的学生角色与家庭剧中的儿子，需监护人陪同签约。" },
  ].map((a, i) => ({ ...a, id: `ar${i + 1}`, img: IMG(String(i + 1).padStart(2, "0")), type: "素人" }));

  const AGES = ["全部", "18岁以下", "18–25岁", "26–30岁", "31–35岁", "36–40岁", "41–50岁", "50岁以上"];
  const KINDS = ["全部", "AI短剧", "实拍短剧", "商业广告", "AI直播"];

  class ArtistLib extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = "1";
      this.classList.add("artist");
      this.innerHTML = `
        <div class="htabs__chips artist__ages" role="toolbar" aria-label="年龄段" data-ages>
          ${AGES.map((age, i) => `<button type="button"${i ? "" : ' class="is-on"'} aria-pressed="${!i}" data-age="${age}">${age}</button>`).join("")}
        </div>
        <div class="artist__bar">
          <div class="htabs__chips artist__kinds" role="toolbar" aria-label="可合作类型" data-kinds>
            ${KINDS.map((kind, i) => `<button type="button"${i ? "" : ' class="is-on"'} aria-pressed="${!i}" data-kind="${kind}">${kind}</button>`).join("")}
          </div>
          <div class="artist__tools">
            <ty-select class="htabs__filter"><select aria-label="性别" data-gender><option value="" disabled selected>性别</option><option value="">全部</option><option value="男">男</option><option value="女">女</option></select><svg class="i" aria-hidden="true"><use href="#i-chevron" /></svg></ty-select>
            <label class="htabs__search artist__find">
              <svg class="i" aria-hidden="true"><use href="#i-search" /></svg>
              <input type="search" placeholder="搜索艺人" aria-label="搜索艺人" autocomplete="off" data-q />
            </label>
            <button type="button" class="btn btn--strong btn--compact" aria-pressed="false" data-select-toggle><span data-select-label>申请合作</span></button>
            <button type="button" class="btn btn--strong btn--compact">申请入驻</button>
          </div>
        </div>
        <div class="htabs__grid artist__grid" data-grid></div>
        <ty-empty class="artist__empty" type="project" data-empty hidden>没有符合条件的艺人<small>换个年龄段或合作类型试试</small></ty-empty>
        <div class="batch-bar artist__batch" role="toolbar" aria-label="批量申请合作" data-batch hidden>
          <div class="batch-bar__info">
            <button type="button" class="batch-bar__all" aria-pressed="false" data-batch-all><span class="check" aria-hidden="true">${icon("i-check")}</span>全选</button>
            <span>已选 <b class="artist__count" data-batch-count>0</b> 位艺人</span>
          </div>
          <div class="batch-bar__acts">
            <button type="button" class="modal__btn modal__btn--primary" data-batch-apply disabled>申请合作</button>
            <button type="button" class="modal__btn" data-batch-exit>退出</button>
          </div>
        </div>
        <div class="modal-mask" data-coop hidden>
          <form class="modal coop" role="dialog" aria-modal="true" aria-labelledby="coop-title" style="--modal-w: 760px" data-validate data-coop-form>
            <header class="modal__head">
              <h2 class="modal__title" id="coop-title">申请合作</h2>
              <button type="button" class="modal__close" aria-label="关闭" data-coop-close>${icon("i-close")}</button>
            </header>
            <div class="modal__body">
              <div class="field">
                <span class="field__label">合作艺人<span class="coop__hint" data-coop-hint hidden></span></span>
                <div class="coop__artists" role="tablist" aria-label="合作艺人" data-coop-artists></div>
              </div>
              <div class="field">
                <span class="field__label"><span class="modal__req">*</span>合作类型<span class="coop__hint" data-coop-for hidden></span></span>
                <div class="coop__kinds" role="radiogroup" aria-label="合作类型" data-coop-kinds></div>
              </div>
              <div class="coop__row">
                <label class="field">
                  <span class="field__label"><span class="modal__req">*</span>联系人</span>
                  <span class="control"><input class="control__input" name="contact" placeholder="请输入" data-error="请填写联系人" maxlength="20" required autocomplete="name" /></span>
                </label>
                <label class="field">
                  <span class="field__label"><span class="modal__req">*</span>联系电话</span>
                  <span class="control"><input class="control__input" name="phone" type="tel" placeholder="请输入" maxlength="11" pattern="1[3-9][0-9]{9}" required autocomplete="tel" data-error="请填写正确的手机号" /></span>
                </label>
              </div>
              <label class="field">
                <span class="field__label"><span class="modal__req">*</span>合作内容</span>
                <span class="control control--area"><textarea class="control__input coop__content" name="content" placeholder="请输入合作内容" data-error="请填写合作内容" maxlength="500" required></textarea></span>
              </label>
              <div class="field">
                <span class="field__label">个人作品案例</span>
                <span class="control"><input class="control__input" name="link" type="url" placeholder="您可以输入公开可以访问的作品链接或在下方上传附件" aria-label="作品链接" /></span>
                <div class="drop coop__drop" role="button" tabindex="0" aria-label="点击或拖拽文件上传" data-coop-drop>
                  <span class="coop__plus" aria-hidden="true">${icon("i-plus")}</span>
                  <b class="drop__title">点击或拖拽文件上传</b>
                  <span class="drop__hint">支持图片、视频和文档<br />JPG / JPEG / PNG / WEBP、MP4 / MOV / WEBM、DOCX / PDF / TXT，单文件不超过 50MB，最多 100 个</span>
                  <ul class="drop__files" data-coop-files hidden></ul>
                </div>
                <input type="file" multiple hidden accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,.webm,.docx,.pdf,.txt" data-coop-file />
              </div>
            </div>
            <footer class="modal__foot">
              <label class="radio coop__agree"><input type="checkbox" name="agree" required data-error="请先阅读并同意《艺人合作须知》" /><span class="radio__dot" aria-hidden="true"></span>已阅读并同意<button type="button" class="coop__rule">《艺人合作须知》</button></label>
              <button type="button" class="modal__btn" data-coop-close>取消</button>
              <button type="submit" class="modal__btn modal__btn--primary">确认申请</button>
            </footer>
          </form>
        </div>`;
      this.bind();
    }

    disconnectedCallback() {
      this._onKey && document.removeEventListener("keydown", this._onKey);
    }

    bind() {
      const root = this;
      const $ = (s) => root.querySelector(s);
      const els = { grid: $("[data-grid]"), empty: $("[data-empty]"), q: $("[data-q]"), gender: $("[data-gender]"), toggle: $("[data-select-toggle]"), bar: $("[data-batch]"), count: $("[data-batch-count]"), all: $("[data-batch-all]"), apply: $("[data-batch-apply]") };
      const state = { age: "全部", kind: "全部", gender: "", q: "", batch: false, picked: new Set() };

      const visible = () => ARTISTS.filter((a) => (state.age === "全部" || a.age === state.age)
        && (state.kind === "全部" || a.kinds.includes(state.kind))
        && (!state.gender || a.gender === state.gender)
        && (!state.q || a.name.includes(state.q)));

      const card = (a) => `<article class="hcard hcard--artist${state.picked.has(a.id) ? " is-picked" : ""}" data-id="${a.id}">
          <div class="hcard__media"><img src="${a.img}" alt="${esc(a.name)}" loading="lazy" />
            <span class="check check--float acard__check" aria-hidden="true">${icon("i-check")}</span>
            <div class="artist-card__foot"><p class="artist-card__name">${esc(a.name)}</p><span class="artist-card__meta">${a.type} · ${a.age}</span></div>
          </div>
          <div class="artist-card__info">
            <div class="artist-card__head"><p class="artist-card__name">${esc(a.name)}</p><ty-tag>${a.type}</ty-tag></div>
            <dl class="artist-card__rows">
              <div><dt>年龄段</dt><dd>${a.age}</dd></div>
              <div><dt>星座</dt><dd>${a.star}</dd></div>
              <div><dt>价格</dt><dd>${a.price}元/部</dd></div>
            </dl>
            <div class="artist-card__sec"><span class="artist-card__label">可合作类型</span><div class="hcard__tags">${a.kinds.map((k) => `<span>${k}</span>`).join("")}</div></div>
            <div class="artist-card__sec"><span class="artist-card__label">艺人介绍</span><p class="artist-card__intro">${esc(a.intro)}</p></div>
            <button type="button" class="btn btn--strong btn--compact" data-apply>申请合作</button>
          </div>
        </article>`;

      const render = (animate) => {
        const list = visible();
        els.grid.innerHTML = list.map(card).join("");
        els.grid.hidden = !list.length;
        els.empty.hidden = !!list.length;
        if (animate && list.length) {
          els.grid.classList.remove("is-enter");
          void els.grid.offsetWidth;
          els.grid.classList.add("is-enter");
        }
        syncBatch();
      };

      const syncBatch = () => {
        const ids = visible().map((a) => a.id);
        const n = ids.filter((id) => state.picked.has(id)).length;
        els.count.textContent = n;
        els.apply.disabled = !n;
        const all = n > 0 && n === ids.length;
        els.all.setAttribute("aria-pressed", String(all));
        els.all.querySelector(".check").classList.toggle("is-on", all);
      };

      const setBatch = (on) => {
        state.batch = on;
        if (!on) state.picked.clear();
        root.classList.toggle("is-batch", on);
        els.bar.hidden = !on;
        els.toggle.setAttribute("aria-pressed", String(on));
        els.toggle.classList.toggle("btn--strong", !on);
        els.toggle.classList.toggle("btn--primary", on);
        els.toggle.innerHTML = on ? `${icon("i-close")}<span>退出选择</span>` : "<span>申请合作</span>";
        els.grid.querySelectorAll(".hcard.is-picked").forEach((c) => c.classList.remove("is-picked"));
        syncBatch();
      };

      const chips = (box, key) => box.addEventListener("click", (e) => {
        const b = e.target.closest(`[data-${key}]`);
        if (!b || b.dataset[key] === state[key]) return;
        state[key] = b.dataset[key];
        box.querySelectorAll(`[data-${key}]`).forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
        render(true);
      });
      chips($("[data-ages]"), "age");
      chips($("[data-kinds]"), "kind");

      els.gender.addEventListener("change", () => { state.gender = els.gender.value; render(true); });
      els.q.addEventListener("input", () => { state.q = els.q.value.trim(); render(); });

      els.toggle.addEventListener("click", () => setBatch(!state.batch));
      $("[data-batch-exit]").addEventListener("click", () => setBatch(false));
      els.all.addEventListener("click", () => {
        const ids = visible().map((a) => a.id);
        const all = ids.every((id) => state.picked.has(id));
        ids.forEach((id) => (all ? state.picked.delete(id) : state.picked.add(id)));
        els.grid.querySelectorAll(".hcard").forEach((c) => c.classList.toggle("is-picked", state.picked.has(c.dataset.id)));
        syncBatch();
      });
      els.apply.addEventListener("click", () => {
        const list = ARTISTS.filter((a) => state.picked.has(a.id));
        if (list.length) openCoop(list);
      });

      els.grid.addEventListener("click", (e) => {
        const c = e.target.closest(".hcard");
        if (!c) return;
        const a = ARTISTS.find((x) => x.id === c.dataset.id);
        if (state.batch) {
          state.picked.has(a.id) ? state.picked.delete(a.id) : state.picked.add(a.id);
          c.classList.toggle("is-picked", state.picked.has(a.id));
          return syncBatch();
        }
        if (e.target.closest("[data-apply]")) openCoop([a]);
      });

      const coop = { mask: $("[data-coop]"), form: $("[data-coop-form]"), artists: $("[data-coop-artists]"), hint: $("[data-coop-hint]"), forName: $("[data-coop-for]"), kinds: $("[data-coop-kinds]"), drop: $("[data-coop-drop]"), file: $("[data-coop-file]"), files: $("[data-coop-files]"), agree: $(".coop__agree"), list: [], cur: 0, picks: [], uploads: [] };
      validate(coop.form);

      const renderArtists = () => {
        const multi = coop.list.length > 1;
        coop.artists.classList.toggle("is-solo", !multi);
        coop.artists.setAttribute("role", multi ? "tablist" : "list");
        coop.artists.innerHTML = coop.list.map((a, i) => {
          const meta = multi ? coop.picks[i] : `${a.age} · ${a.star} · ${a.price}元/部`;
          const attrs = multi ? `type="button" role="tab" aria-selected="${i === coop.cur}" tabindex="${i === coop.cur ? 0 : -1}" data-coop-artist="${i}"` : `role="listitem"`;
          const tag = multi ? "button" : "div";
          return `<${tag} class="coop__artist" ${attrs}><img src="${a.img}" alt="" /><span class="coop__artist-name">${esc(a.name)}${multi ? "" : `<ty-tag>${a.type}</ty-tag>`}</span><span class="coop__artist-meta">${meta}</span></${tag}>`;
        }).join("");
        coop.hint.hidden = !multi;
        coop.hint.textContent = `共 ${coop.list.length} 位，点击艺人分别选择合作类型`;
      };
      const renderKinds = () => {
        const a = coop.list[coop.cur];
        coop.kinds.innerHTML = a.kinds.map((k) => {
          const on = k === coop.picks[coop.cur];
          return `<button type="button" class="coop__kind" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-coop-kind="${k}">${k}</button>`;
        }).join("");
        coop.forName.hidden = coop.list.length < 2;
        coop.forName.textContent = `当前：${a.name}`;
      };
      const pickArtist = (i) => {
        if (i === coop.cur) return;
        coop.cur = i;
        renderArtists();
        renderKinds();
        coop.artists.querySelector(`[data-coop-artist="${i}"]`).focus();
      };
      const pickKind = (k) => {
        coop.picks[coop.cur] = k;
        renderKinds();
        if (coop.list.length > 1) renderArtists();
        coop.kinds.querySelector(`[data-coop-kind="${k}"]`).focus();
      };

      coop.artists.addEventListener("click", (e) => {
        const b = e.target.closest("[data-coop-artist]");
        if (b) pickArtist(Number(b.dataset.coopArtist));
      });
      coop.kinds.addEventListener("click", (e) => {
        const b = e.target.closest("[data-coop-kind]");
        if (b) pickKind(b.dataset.coopKind);
      });
      const arrows = (box, sel, read, go) => box.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step || !e.target.closest(sel)) return;
        e.preventDefault();
        const items = [...box.querySelectorAll(sel)];
        const next = items[(items.indexOf(e.target.closest(sel)) + step + items.length) % items.length];
        go(read(next));
      });
      arrows(coop.artists, "[data-coop-artist]", (b) => Number(b.dataset.coopArtist), pickArtist);
      arrows(coop.kinds, "[data-coop-kind]", (b) => b.dataset.coopKind, pickKind);
      const MAX_FILES = 100;
      const MAX_SIZE = 50 * 1024 * 1024;

      const syncFiles = () => {
        coop.files.hidden = !coop.uploads.length;
        coop.files.innerHTML = coop.uploads.map((f, i) => `<li class="drop__file">${f.url ? `<img src="${f.url}" alt="" />` : `<span>${esc(f.file.name)}</span>`}<button type="button" aria-label="移除 ${esc(f.file.name)}" data-coop-remove="${i}">${icon("i-close")}</button></li>`).join("");
      };
      const addFiles = (list) => {
        const files = [...list];
        const big = files.filter((f) => f.size > MAX_SIZE);
        const room = MAX_FILES - coop.uploads.length;
        const ok = files.filter((f) => f.size <= MAX_SIZE).slice(0, Math.max(0, room));
        ok.forEach((file) => coop.uploads.push({ file, url: file.type.startsWith("image") ? URL.createObjectURL(file) : "" }));
        if (big.length) toast(`${big.length} 个文件超过 50MB，未添加`);
        else if (ok.length < files.length) toast(`最多上传 ${MAX_FILES} 个文件`);
        syncFiles();
      };

      const openCoop = (list) => {
        coop.list = list;
        coop.form.reset();
        coop.uploads.forEach((f) => f.url && URL.revokeObjectURL(f.url));
        coop.uploads = [];
        syncFiles();
        coop.form.querySelectorAll(".is-error").forEach((el) => el.classList.remove("is-error"));
        coop.form.querySelectorAll(".field__error").forEach((el) => { el.hidden = true; });
        coop.cur = 0;
        coop.picks = list.map((a) => a.kinds[0]);
        renderArtists();
        renderKinds();
        coop.form.dispatchEvent(new Event("input"));
        coop.mask.hidden = false;
        coop.form.querySelector(".modal__body").scrollTop = 0;
        coop.form.elements.contact.focus();
      };
      const closeCoop = () => { coop.mask.hidden = true; };

      coop.mask.addEventListener("click", (e) => {
        if (e.target === coop.mask || e.target.closest("[data-coop-close]")) return closeCoop();
        const rm = e.target.closest("[data-coop-remove]");
        if (rm) {
          e.stopPropagation();
          const [f] = coop.uploads.splice(Number(rm.dataset.coopRemove), 1);
          if (f?.url) URL.revokeObjectURL(f.url);
          return syncFiles();
        }
        if (e.target.closest("[data-coop-drop]")) coop.file.click();
      });
      coop.drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); coop.file.click(); } });
      coop.file.addEventListener("change", () => { addFiles(coop.file.files); coop.file.value = ""; });
      ["dragenter", "dragover"].forEach((t) => coop.drop.addEventListener(t, (e) => { e.preventDefault(); coop.drop.classList.add("is-over"); }));
      ["dragleave", "drop"].forEach((t) => coop.drop.addEventListener(t, (e) => { e.preventDefault(); coop.drop.classList.remove("is-over"); }));
      coop.drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

      coop.form.querySelector('[type="submit"]').addEventListener("click", () => {
        if (coop.form.elements.agree.checked) return;
        coop.agree.classList.remove("is-shake");
        void coop.agree.offsetWidth;
        coop.agree.classList.add("is-shake");
        const rest = [...coop.form.querySelectorAll("[required]")].filter((el) => el.name !== "agree" && !el.checkValidity());
        if (!rest.length) toast("请先阅读并同意《艺人合作须知》");
      });
      coop.agree.addEventListener("animationend", () => coop.agree.classList.remove("is-shake"));

      coop.form.addEventListener("submit", (e) => {
        e.preventDefault();
        const n = coop.list.length;
        closeCoop();
        toast(n > 1 ? `已向 ${n} 位艺人提交合作申请，等待艺人方确认` : `已向「${coop.list[0].name}」提交合作申请，等待艺人方确认`);
        if (state.batch) setBatch(false);
      });

      this._onKey = (e) => {
        if (e.key !== "Escape") return;
        if (!coop.mask.hidden) return closeCoop();
        if (state.batch) setBatch(false);
      };
      document.addEventListener("keydown", this._onKey);

      render();
    }
  }

  if (!customElements.get("ty-artist-lib")) customElements.define("ty-artist-lib", ArtistLib);
})();
