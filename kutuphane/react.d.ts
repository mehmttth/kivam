// React 19 + TypeScript için: herhangi bir dosyaya  import type {} from 'kivam/react'  yaz.
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type {
  KvAccordion, KvButton, KvCord, KvCounter, KvDeck, KvEdge, KvHold, KvMagnet, KvMenu, KvMorph,
  KvReveal, KvSegment, KvSheet, KvSlider, KvSort, KvSquish, KvSwitch, KvTip,
} from './index.js';

type El<T extends HTMLElement, P = {}> = DetailedHTMLProps<HTMLAttributes<T>, T> & P;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kv-button': El<KvButton, { variant?: 'solid' | 'soft' | 'line'; busy?: boolean }>;
      'kv-hold': El<KvHold, { duration?: number | string; hint?: string; 'onkv-confirm'?: (e: CustomEvent) => void }>;
      'kv-switch': El<KvSwitch>;
      'kv-segment': El<KvSegment>;
      'kv-slider': El<KvSlider, { bubble?: boolean; suffix?: string }>;
      'kv-counter': El<KvCounter, { value: number | string; locale?: string; currency?: string; decimals?: number | string; suffix?: string }>;
      'kv-sheet': El<KvSheet, { persistent?: boolean; 'onkv-close'?: (e: CustomEvent<{ value: string }>) => void }>;
      'kv-accordion': El<KvAccordion, { single?: boolean }>;
      'kv-menu': El<KvMenu, { 'onkv-select'?: (e: CustomEvent<{ value: string; item: HTMLElement }>) => void }>;
      'kv-tip': El<KvTip, { text: string }>;
      'kv-deck': El<KvDeck, { 'onkv-change'?: (e: CustomEvent<{ index: number; item: HTMLElement }>) => void }>;
      'kv-sort': El<KvSort, { manual?: boolean; 'onkv-sort'?: (e: CustomEvent<{ from: number; to: number; item: HTMLElement }>) => void }>;
      'kv-cord': El<KvCord, { length?: number | string }>;
      'kv-squish': El<KvSquish, { min?: number | string; max?: number | string; fit?: boolean; intro?: boolean }>;
      'kv-morph': El<KvMorph>;
      'kv-magnet': El<KvMagnet, { strength?: number | string; reach?: number | string }>;
      'kv-edge': El<KvEdge, { reach?: number | string }>;
      'kv-reveal': El<KvReveal, { effect?: 'rise' | 'squash' | 'pour'; stagger?: number | string }>;
    }
  }
}
