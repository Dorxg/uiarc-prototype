/** 三步创作流程插图。几何由组件维护，颜色继承 Primitives。 */
const asset = path => new URL(path, import.meta.url).href;
const rolePhoto = asset('../../影视/短剧/assets/roles/subs/林渊-觉醒形态.jpg');
const dramaPhoto = asset('../../影视/assets/video/drama-ep.jpg');
const narrationPhoto = asset('../../影视/assets/video/explain-movie.jpg');
const script = `
  <g data-step="1" transform="rotate(-10 22 66)">
    <rect class="panel-shadow" x="8" y="48" width="31" height="43" rx="6"/>
    <rect class="panel" x="6" y="44" width="31" height="43" rx="6"/>
    <rect class="panel-glaze" x="6" y="44" width="31" height="43" rx="6"/>
    <path d="M16 53h8l5 5v19H15V54a1 1 0 0 1 1-1" fill="var(--feature-wash, var(--surface-secondary))" stroke="var(--feature-ink, var(--icon-secondary-weak))" stroke-width="1"/>
    <path d="M24 53v5h5M18 63h8m-8 5h8m-8 5h5" fill="none" stroke="var(--feature-ink, var(--icon-secondary-weak))" stroke-width="1.2" stroke-linecap="round" opacity=".65"/>
  </g>`;
const film = `
  <defs>
    <clipPath id="role-photo"><rect x="49" y="15" width="24" height="28" rx="3"/></clipPath>
    <clipPath id="film-photo"><rect x="87" y="51" width="24" height="24" rx="3"/></clipPath>
  </defs>
  ${script}
  <g data-step="2" transform="rotate(-5 61 30)">
    <rect class="panel-shadow" x="47" y="12" width="32" height="45" rx="6"/>
    <rect class="panel" x="45" y="8" width="32" height="45" rx="6"/>
    <rect class="panel-glaze" x="45" y="8" width="32" height="45" rx="6"/>
    <image href="${rolePhoto}" x="49" y="15" width="24" height="28" preserveAspectRatio="xMinYMin slice" clip-path="url(#role-photo)"/>
    <rect class="photo-tint" x="49" y="15" width="24" height="28" clip-path="url(#role-photo)"/>
    <path class="detail" d="M51 48h8m4 0h7"/>
  </g>
  <g data-step="3" transform="rotate(9 99 66)">
    <rect class="panel-shadow" x="85" y="48" width="32" height="43" rx="6"/>
    <rect class="panel" x="83" y="44" width="32" height="43" rx="6"/>
    <rect class="panel-glaze" x="83" y="44" width="32" height="43" rx="6"/>
    <image href="${dramaPhoto}" x="87" y="51" width="24" height="24" preserveAspectRatio="xMidYMid slice" clip-path="url(#film-photo)"/>
    <rect class="photo-tint" x="87" y="51" width="24" height="24" clip-path="url(#film-photo)"/>
    <circle cx="99" cy="63" r="6" fill="var(--surface-chat-bg)" opacity=".75"/>
    <path d="m97 59 6 4-6 4z" fill="var(--feature-ink, var(--icon-secondary-weak))"/>
    <path class="detail" d="M89 81h16"/>
  </g>`;
const narration = `
  <defs>
    <clipPath id="video-photo"><rect x="87" y="51" width="24" height="24" rx="3"/></clipPath>
  </defs>
  ${script}
  <g data-step="2" transform="rotate(-5 61 30)">
    <rect class="panel-shadow" x="47" y="12" width="32" height="45" rx="6"/>
    <rect class="panel" x="45" y="8" width="32" height="45" rx="6"/>
    <rect class="panel-glaze" x="45" y="8" width="32" height="45" rx="6"/>
    <rect x="49" y="16" width="24" height="24" rx="5" fill="var(--feature-wash, var(--surface-secondary))" stroke="var(--border-input-pressed)" stroke-width="1"/>
    <path d="M53 26v5m4-9v13m4-16v19m4-14v9m4-7v5" stroke="var(--feature-ink, var(--icon-secondary-weak))" stroke-width="1.2" stroke-linecap="round"/>
    <path class="detail" d="M51 47h8m4 0h7"/>
  </g>
  <g data-step="3" transform="rotate(9 99 66)">
    <rect class="panel-shadow" x="85" y="48" width="32" height="43" rx="6"/>
    <rect class="panel" x="83" y="44" width="32" height="43" rx="6"/>
    <rect class="panel-glaze" x="83" y="44" width="32" height="43" rx="6"/>
    <image href="${narrationPhoto}" x="87" y="51" width="24" height="24" preserveAspectRatio="xMidYMid slice" clip-path="url(#video-photo)"/>
    <rect class="photo-tint" x="87" y="51" width="24" height="24" clip-path="url(#video-photo)"/>
    <circle cx="99" cy="61" r="6" fill="var(--surface-chat-bg)" opacity=".75"/>
    <path d="m97 57 6 4-6 4z" fill="var(--feature-ink, var(--icon-secondary-weak))"/>
    <path d="M90 71h18" stroke="var(--feature-ink, var(--icon-secondary-weak))" stroke-width="1.2" stroke-linecap="round"/>
    <path class="detail" d="M89 81h16"/>
  </g>`;
const connections = `
  <g class="connections">
    <path d="M22 35C22 22 29 20 38 20M84 20c15 0 17 7 17 15" stroke-dasharray="2 4"/>
    <path d="m34 16 4 4-4 4m63 7 4 4 4-4"/>
  </g>`;
class FeatureCardArt extends HTMLElement {
  static observedAttributes = ['kind'];
  constructor() { super(); this.attachShadow({mode:'open'}); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if(this.isConnected)this.render(); }
  render() {
    this.setAttribute('aria-hidden','true');
    const voice=this.getAttribute('kind')==='narration';
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;pointer-events:none}
      svg{display:block;width:100%;height:100%;overflow:visible}
      .panel{fill:var(--surface-modal-surface);stroke:var(--feature-ink, var(--border-secondary));stroke-opacity:.4;stroke-width:1}
      .panel-glaze{fill:var(--feature-wash, var(--surface-input))}
      .photo-tint{fill:var(--feature-wash, var(--surface-input));pointer-events:none}
      .panel-shadow{fill:var(--surface-background);opacity:.35}
      image{filter:grayscale(1);opacity:.7}
      .connections{fill:none;stroke:var(--feature-ink, var(--border-canvas-connection-selected));opacity:.5;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
      .detail{fill:none;stroke:var(--feature-ink, var(--text-secondary-weak-hover));stroke-width:1.2;stroke-linecap:round;opacity:.65}
    </style><svg viewBox="0 0 120 100" aria-hidden="true" data-flow="${voice?'copy-voice-video':'script-assets-film'}">${connections}${voice?narration:film}</svg>`;
  }
}
if(!customElements.get('ty-feature-card-art'))customElements.define('ty-feature-card-art',FeatureCardArt);
