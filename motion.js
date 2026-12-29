// All the movement on the page. Everything still works with animations turned off.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pins = [...document.querySelectorAll("[data-pin]")], onPin = {};
{
  const rise = "main h2, .item, .two > *, #board li, tbody tr";
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.12 });
  const watch = () => document.querySelectorAll(rise).forEach((el) => {
    if (el.closest("[data-pin]") || (el.matches("h2") && el.closest(".two"))) return;
    el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 4);
    el.classList.add("rise"); seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  // Each [data-pin] section gets --p, from 0 to 1 as you scroll through it
  const scrolled = () => pins.forEach((el) => {
    const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    el.style.setProperty("--p", p.toFixed(4)); onPin[el.id]?.(p);
  });
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); addEventListener("load", scrolled);

  const hero = document.querySelector(".hero");
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3)); hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // Items fly to the basket
  document.addEventListener("added", ({ detail: img }) => {
    const open = document.getElementById("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
{
  const $ = (id) => document.getElementById(id), svg = document.querySelector(".brew svg");
  // [seconds, what to do]
  const steps = [[0, "30 g of ground coffee, about as coarse as sea salt. Pour just enough to wet it."], [18, "Wait. It bubbles and swells. That's fresh coffee letting its gas out."], [45, "Pour slowly in circles, up to 300 g."], [90, "Let it sink a little."], [105, "Last pour, up to 500 g."], [150, "Hands off. Let it drip."], [235, "Done. That's two cups, so find a friend."]];
  const water = [[0, 0], [15, 60], [45, 60], [90, 300], [105, 300], [150, 500], [240, 500]], out = [[0, 0], [20, 0], [45, 25], [90, 180], [105, 235], [150, 350], [235, 445], [240, 445]];
  const at = (rows, t) => { const i = Math.max(1, rows.findIndex((r) => r[0] >= t)), [a, x] = rows[i - 1], [b, y] = rows[i]; return x + ((y - x) * (t - a)) / (b - a); };
  let was = "";
  onPin.brew = (p) => {
    const t = still ? 240 : p * 240, w = at(water, t), o = at(out, t), s = Math.round(t);
    $("clk").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $("grams").textContent = Math.round(w);
    $("slurry").setAttribute("y", 212 - Math.min(125, (w - o) * 0.85)); $("pot").style.transform = `translateY(${436 - o * 0.32}px)`;
    $("stream").style.opacity = !still && ((t > 0.5 && t < 15) || (t > 45 && t < 90) || (t > 105 && t < 150)) ? 1 : 0;
    svg.classList.toggle("dripping", t > 24 && t < 235); svg.style.setProperty("--fall", 205 - o * 0.32 + "px");
    const m = steps.filter(([k]) => t >= k).pop()[1];
    if (m !== was) { was = $("step").textContent = m; if (!still) $("step").animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], 320); }
  };
}
