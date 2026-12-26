import { KvElement, clamp, define, lerp, uid } from '../cekirdek/oge.js';

/**
 * Vurgusu öğeden öğeye akan açılır menü.
 * İlk çocuk tetik düğmesi (ya da onu saran bir kv-button), ikincisi menüdür.
 * <kv-menu><button>Dosya</button><div><button value="ad">Yeniden adlandır</button> …</div></kv-menu>
 * Olay: kv-select, detail { value, item }
 */
export class KvMenu extends KvElement {
  #arama = '';
  #aramaZamani = 0;

  get trigger() {
    const ilk = this.firstElementChild;
    return ilk?.matches('button') ? ilk : ilk?.querySelector('button');
  }

  get panel() { return this.children[1]; }

  get items() {
    return [...this.panel.querySelectorAll('button, a')].filter(o => !o.disabled);
  }

  mount() {
    const { trigger: t, panel: p } = this;
    if (!t || !p) return;
    t.id ||= uid('kv-menu');
    t.setAttribute('aria-haspopup', 'menu');
    p.setAttribute('role', 'menu');
    p.setAttribute('aria-labelledby', t.id);
    p.popover = 'auto'; // Esc ve dışarı tıklama tarayıcıdan gelir
    t.popoverTargetElement = p; // tetiğe basmak "dışarı tıklama" sayılmasın

    this.a = this.spring(0, v => {
      p.style.transform = v === 1 ? '' : `scale(${lerp(0.82, 1, v)}, ${lerp(0.35, 1, v)})`;
    }, { precision: 0.002, tune: 1.5 });
    this.vurgu = this.stretch((a, b) => {
      p.style.setProperty('--kv-a', `${a}px`);
      p.style.setProperty('--kv-h', `${Math.max(b - a, 6)}px`);
    }, { tune: 1.6 });

    this.on(t, 'click', e => {
      e.preventDefault(); // aç/kapa bizde: konumu aynı anda hesaplamamız gerekiyor
      if (p.matches(':popover-open')) p.hidePopover();
      else this.open(e.detail === 0);
    });
    this.on(t, 'keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      this.open(true, e.key === 'ArrowUp' ? -1 : 0);
    });
    this.on(p, 'toggle', e => {
      const acik = e.newState === 'open';
      t.setAttribute('aria-expanded', acik);
      if (!acik) p.removeAttribute('data-lit');
    });
    this.on(p, 'pointermove', e => {
      const oge = e.target.closest('button, a');
      if (oge && e.pointerType === 'mouse' && oge !== document.activeElement && !oge.disabled) oge.focus({ preventScroll: true });
    });
    this.on(p, 'focusin', e => this.#isaretle(e.target));
    this.on(p, 'keydown', e => this.#tus(e));
    this.on(p, 'click', e => {
      const oge = e.target.closest('button, a');
      if (!oge || oge.disabled) return;
      p.hidePopover();
      this.emit('kv-select', { value: oge.value || oge.dataset.value || oge.textContent.trim(), item: oge });
    });
    this.on(window, 'scroll', () => p.matches(':popover-open') && this.#yerlestir(), { capture: true, passive: true });
    this.on(window, 'resize', () => p.matches(':popover-open') && this.#yerlestir());
  }

  open(odakla = true, sira = 0) {
    const p = this.panel;
    if (p.matches(':popover-open')) return;
    for (const oge of p.querySelectorAll('button, a')) {
      oge.setAttribute('role', 'menuitem');
      oge.tabIndex = -1;
    }
    p.showPopover();
    this.#yerlestir();
    this.a.set(0);
    this.a.to(1);
    if (odakla) this.items.at(sira)?.focus({ preventScroll: true });
    else { p.tabIndex = -1; p.focus({ preventScroll: true }); }
  }

  close() {
    this.panel.hidePopover();
  }

  #yerlestir() {
    const p = this.panel;
    const r = this.trigger.getBoundingClientRect();
    const en = p.offsetWidth;
    const boy = p.offsetHeight;
    const yukari = r.bottom + boy + 14 > innerHeight && r.top > boy + 14;
    p.style.left = `${clamp(r.left, 8, Math.max(innerWidth - en - 8, 8))}px`;
    p.style.top = `${yukari ? r.top - boy - 6 : r.bottom + 6}px`;
    p.style.transformOrigin = `${clamp(r.left + r.width / 2 - parseFloat(p.style.left), 0, en)}px ${yukari ? '100%' : '0'}`;
  }

  #isaretle(oge) {
    if (oge === this.panel) return;
    const a = oge.offsetTop;
    const b = a + oge.offsetHeight;
    if (this.panel.hasAttribute('data-lit')) this.vurgu.to(a, b);
    else this.vurgu.set(a, b);
    this.panel.setAttribute('data-lit', '');
  }

  #tus(e) {
    const ogeler = this.items;
    const i = ogeler.indexOf(document.activeElement);
    const git = n => {
      e.preventDefault();
      ogeler[(n + ogeler.length) % ogeler.length]?.focus();
    };
    if (e.key === 'ArrowDown') git(i + 1);
    else if (e.key === 'ArrowUp') git(i < 0 ? -1 : i - 1);
    else if (e.key === 'Home') git(0);
    else if (e.key === 'End') git(-1);
    else if (e.key === 'Tab') this.close();
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Yazarak atlama: "ye" yazınca "Yeniden adlandır".
      const dil = document.documentElement.lang || 'tr';
      this.#arama = e.timeStamp - this.#aramaZamani > 600 ? e.key : this.#arama + e.key;
      this.#aramaZamani = e.timeStamp;
      const ara = this.#arama.toLocaleLowerCase(dil);
      const n = ogeler.findIndex(o => o.textContent.trim().toLocaleLowerCase(dil).startsWith(ara));
      if (n >= 0) git(n);
    }
  }
}
define('kv-menu', KvMenu);
