export interface Material { stiffness: number; damping: number; mass?: number }
export type MaterialName = 'akide' | 'lokum' | 'jole' | 'bal' | (string & {});

export const materials: Record<string, Required<Material>>;
export function setMaterial(name: MaterialName, root?: HTMLElement): void;
export function defineMaterial(name: string, material: Material): void;
/** Yayı CSS linear() eğrisine çevirir. duration milisaniyedir. */
export function curve(material: Material): { easing: string; duration: number };

export interface SpringOptions {
  host?: Element; tune?: number; precision?: number; onRest?: () => void;
}
export class Spring {
  constructor(value?: number, onChange?: (value: number, spring: Spring) => void, options?: SpringOptions);
  value: number;
  target: number;
  velocity: number;
  readonly moving: boolean;
  to(target: number, options?: { velocity?: number }): this;
  set(value: number): this;
  stop(): this;
}

export interface ToastOptions {
  /** ms. 0 ise kendiliğinden kapanmaz. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}
export function toast(message: string, options?: ToastOptions): { close(): void };
export function pour(update: () => void | Promise<void>, options?: { from?: 'top' | 'bottom' }): Promise<void>;
export function setText(text: Partial<{
  close: string; notifications: string; holdAgain: string;
  sortLifted(position: number, total: number): string;
  sortMoved(position: number, total: number): string;
  sortDropped(position: number): string;
  sortCancelled: string;
  deckCard(position: number, total: number): string;
}>): void;

export class KvButton extends HTMLElement { busy: boolean }
export class KvHold extends HTMLElement {}
export class KvSwitch extends HTMLElement { refresh(): void }
export class KvSegment extends HTMLElement { value: string | null; refresh(): void }
export class KvSlider extends HTMLElement { refresh(): void }
export class KvCounter extends HTMLElement { value: number }
export class KvSheet extends HTMLElement {
  readonly isOpen: boolean;
  open(trigger?: Element): void;
  close(value?: string): void;
}
export class KvAccordion extends HTMLElement { toggle(item: HTMLDetailsElement, open?: boolean): void }
export class KvMenu extends HTMLElement { open(): void; close(): void }
export class KvTip extends HTMLElement { show(): void; hide(): void }
export class KvDeck extends HTMLElement { readonly index: number; next(): void; prev(): void }
export class KvSort extends HTMLElement {}
export class KvCord extends HTMLElement { tug(): void }
export class KvSquish extends HTMLElement { press(x: number, force?: number): void; release(): void }
export class KvMorph extends HTMLElement { text: string }
export class KvMagnet extends HTMLElement {}
export class KvEdge extends HTMLElement {}
export class KvReveal extends HTMLElement { play(): void }

declare global {
  interface HTMLElementTagNameMap {
    'kv-button': KvButton; 'kv-hold': KvHold; 'kv-switch': KvSwitch; 'kv-segment': KvSegment;
    'kv-slider': KvSlider; 'kv-counter': KvCounter; 'kv-sheet': KvSheet; 'kv-accordion': KvAccordion;
    'kv-menu': KvMenu; 'kv-tip': KvTip; 'kv-deck': KvDeck; 'kv-sort': KvSort; 'kv-cord': KvCord;
    'kv-squish': KvSquish; 'kv-morph': KvMorph; 'kv-magnet': KvMagnet; 'kv-edge': KvEdge; 'kv-reveal': KvReveal;
  }
  interface HTMLElementEventMap {
    'kv-confirm': CustomEvent<undefined>;
    'kv-close': CustomEvent<{ value: string }>;
    'kv-select': CustomEvent<{ value: string; item: HTMLElement }>;
    'kv-change': CustomEvent<{ index: number; item: HTMLElement }>;
    'kv-sort': CustomEvent<{ from: number; to: number; item: HTMLElement }>;
  }
}
