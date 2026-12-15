// Hash router (ARCHITECTURE §10): "#/<name>" → routes[name](main, ctx), which renders into main and may
// return a cleanup function. Unknown routes go to #/learn. After a navigation the page heading gets
// focus, so screen readers announce the new view.

export const routeName = (hash) => String(hash).replace(/^#\/?/, "").split(/[/?]/, 1)[0] || "learn";

export function startRouter(main, ctx, routes, onRoute) {
  let cleanup = null;
  function show(focus) {
    const name = routeName(location.hash);
    if (!Object.hasOwn(routes, name)) {
      location.replace("#/learn"); // fires hashchange, which shows learn
      return;
    }
    cleanup?.();
    main.replaceChildren();
    cleanup = routes[name](main, ctx) ?? null;
    onRoute?.(name);
    if (focus) main.querySelector("h1")?.focus();
  }
  const onHash = () => show(true);
  window.addEventListener("hashchange", onHash);
  show(Boolean(ctx.focusHeading));
  return () => {
    window.removeEventListener("hashchange", onHash);
    cleanup?.();
  };
}
