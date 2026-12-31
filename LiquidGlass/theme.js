// Tints the Liquid Glass backdrop with the current cover art.
(function liquidGlass() {
  if (!window.Spicetify?.Player?.addEventListener || !document.body) {
    setTimeout(liquidGlass, 200);
    return;
  }
  if (document.getElementById("lg-ambient")) return;

  const ambient = document.createElement("div");
  ambient.id = "lg-ambient";
  ambient.setAttribute("aria-hidden", "true");
  const layers = [0, 1].map(() => {
    const layer = document.createElement("canvas");
    layer.width = layer.height = 96;
    layer.className = "lg-layer";
    ambient.append(layer);
    return layer;
  });
  document.body.prepend(ambient);

  let active = 0;
  let current = "";

  function update() {
    const meta = Spicetify.Player.data?.item?.metadata;
    const raw = meta?.image_url || meta?.image_large_url || meta?.image_xlarge_url;
    if (!raw) return;
    const url = raw.replace(/^spotify:image:/, "https://i.scdn.co/image/");
    if (url === current || !/^https:\/\//.test(url)) return;
    current = url;
    const img = new Image();
    img.onload = () => {
      if (url !== current) return;
      const next = 1 - active;
      // Blur once on a tiny canvas; a live full-window CSS blur is costly on every repaint
      const ctx = layers[next].getContext("2d");
      ctx.filter = "blur(9px) saturate(165%) brightness(.62)";
      ctx.drawImage(img, -14, -14, 124, 124);
      layers[next].classList.add("lg-on");
      layers[active].classList.remove("lg-on");
      active = next;
    };
    img.src = url;
  }

  Spicetify.Player.addEventListener("songchange", update);
  update();
  setTimeout(update, 3000);
})();
