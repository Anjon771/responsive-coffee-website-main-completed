document.getElementById("kitadd").onclick = () => document.dispatchEvent(new CustomEvent("take", { detail: { id: "kit", img: document.querySelector(".pair img") } }));
