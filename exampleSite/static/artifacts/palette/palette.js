const swatches = document.querySelector("#swatches");
const statusLine = document.querySelector("[role=status]");
const hint = statusLine.textContent;

function showPalette(colors) {
  statusLine.textContent = hint;
  swatches.replaceChildren();
  for (const hex of colors) {
    const button = document.createElement("button");
    button.textContent = hex;
    button.style.background = hex;
    const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
      const value = parseInt(pair, 16) / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    button.style.color = .2126 * r + .7152 * g + .0722 * b > .18 ? "#000" : "#fff";
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(hex);
        statusLine.textContent = "Copied " + hex;
      } catch {
        window.prompt("Copy this hex code", hex);
      }
    };
    swatches.append(button);
  }
}

const context = document.createElement("canvas").getContext("2d");
document.querySelector("#shuffle").onclick = () => {
  const hue = Math.floor(Math.random() * 360);
  const colors = [[0, 85, 62], [22, 97, 68], [45, 95, 79], [160, 38, 49], [183, 47, 22]];
  showPalette(colors.map(([offset, saturation, lightness]) => {
    context.fillStyle = `hsl(${hue + offset} ${saturation}% ${lightness}%)`;
    return context.fillStyle.toUpperCase();
  }));
};
showPalette(["#EF6343", "#FFAA58", "#F8D984", "#66AC98", "#224652"]);
