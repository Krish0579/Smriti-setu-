/* SmritiSetu declarative UI runtime — dependency-free hook lifecycle for offline boot. */
let activeRoot = null;
let hookCursor = 0;
const roots = new WeakMap();

const sameDeps = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

export function createRoot(node) {
  const state = { node, component: null, hooks: [], pending: false, effects: [], mounted: false };
  roots.set(node, state);
  const renderNow = () => {
    state.pending = false;
    activeRoot = state;
    hookCursor = 0;
    state.effects = [];
    const output = state.component();
    if (typeof output === 'string') node.innerHTML = output;
    else if (output instanceof Node) node.replaceChildren(output);
    activeRoot = null;
    for (const run of state.effects) queueMicrotask(run);
    state.mounted = true;
    node.dispatchEvent(new CustomEvent('smriti:rendered'));
  };
  state.schedule = () => {
    if (state.pending) return;
    state.pending = true;
    queueMicrotask(renderNow);
  };
  return {
    render(component) { state.component = component; renderNow(); },
    refresh() { state.schedule(); },
    unmount() { for (const h of state.hooks) h?.cleanup?.(); node.replaceChildren(); roots.delete(node); }
  };
}

function slot(initializer) {
  if (!activeRoot) throw new Error('Hooks must run inside a root component');
  const index = hookCursor++;
  if (!(index in activeRoot.hooks)) activeRoot.hooks[index] = initializer();
  return [activeRoot, activeRoot.hooks[index], index];
}

export function useState(initialValue) {
  const [root, entry, index] = slot(() => ({ value: typeof initialValue === 'function' ? initialValue() : initialValue }));
  const setValue = next => {
    const value = typeof next === 'function' ? next(root.hooks[index].value) : next;
    if (!Object.is(value, root.hooks[index].value)) { root.hooks[index].value = value; root.schedule(); }
  };
  return [entry.value, setValue];
}

export function useRef(initialValue) {
  const [, entry] = slot(() => ({ current: initialValue }));
  return entry;
}

export function useMemo(factory, deps) {
  const [root, entry, index] = slot(() => ({ value: factory(), deps }));
  if (!sameDeps(entry.deps, deps)) root.hooks[index] = { value: factory(), deps };
  return root.hooks[index].value;
}

export function useCallback(callback, deps) { return useMemo(() => callback, deps); }

export function useEffect(effect, deps) {
  const [root, entry, index] = slot(() => ({ deps: undefined, cleanup: null }));
  if (!sameDeps(entry.deps, deps)) {
    root.hooks[index].deps = deps;
    root.effects.push(() => {
      root.hooks[index].cleanup?.();
      const cleanup = effect();
      root.hooks[index].cleanup = typeof cleanup === 'function' ? cleanup : null;
    });
  }
}

export const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
export const join = (...parts) => parts.flat(Infinity).filter(Boolean).join('');
export const cx = (...parts) => parts.flatMap(p => typeof p === 'object' ? Object.entries(p).filter(([,v]) => v).map(([k]) => k) : [p]).filter(Boolean).join(' ');
export function announce(message) { const live = document.getElementById('live-region'); if (live) { live.textContent = ''; requestAnimationFrame(() => live.textContent = message); } }
