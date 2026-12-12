export function watchReveals(root: HTMLElement) {
  if (!("IntersectionObserver" in window)) {
    root.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
  return () => io.disconnect();
}
