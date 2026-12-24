// Generates placeholder product art (public/products/*.svg) so the demo works offline.
// Run: npm run seed:images
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "products");
mkdirSync(out, { recursive: true });

const glyphs = {
  Footwear:
    '<path d="M70 300 L70 215 Q70 195 95 195 L170 195 L225 248 Q300 256 335 280 L335 322 L70 322 Z"/><rect x="70" y="322" width="265" height="14" rx="7" opacity=".55"/>',
  "Ethnic Wear":
    '<path d="M150 70 L250 70 L305 125 L272 168 L262 150 L262 335 L138 335 L138 150 L128 168 L95 125 Z"/><path d="M175 70 Q200 110 225 70" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>',
  "Home & Kitchen":
    '<rect x="95" y="160" width="210" height="165" rx="22"/><rect x="85" y="125" width="230" height="46" rx="14" opacity=".75"/><path d="M165 125 Q200 75 235 125" fill="none" stroke="currentColor" stroke-width="12"/>',
  Accessories:
    '<rect x="80" y="170" width="240" height="160" rx="28"/><path d="M135 170 Q135 90 200 90 Q265 90 265 170" fill="none" stroke="currentColor" stroke-width="14"/><circle cx="200" cy="245" r="16" fill="#fff" opacity=".7"/>',
};

const products = [
  ["jaipuri-embroidered-flat-sandals", "Footwear", 22],
  ["mens-casual-canvas-sneakers", "Footwear", 210],
  ["women-block-heel-sandals", "Footwear", 340],
  ["mens-slip-on-loafers", "Footwear", 30],
  ["cotton-anarkali-kurti-set", "Ethnic Wear", 330],
  ["bandhani-print-dupatta", "Ethnic Wear", 350],
  ["mens-cotton-kurta-pajama-set", "Ethnic Wear", 195],
  ["printed-palazzo-co-ord-set", "Ethnic Wear", 280],
  ["stainless-steel-lunch-box-set", "Home & Kitchen", 200],
  ["double-bedsheet-with-2-pillow-covers", "Home & Kitchen", 170],
  ["microfibre-cleaning-cloth-pack-of-6", "Home & Kitchen", 150],
  ["borosilicate-glass-water-bottle-set", "Home & Kitchen", 185],
  ["women-sling-bag-vegan-leather", "Accessories", 12],
  ["mens-analog-wrist-watch", "Accessories", 225],
  ["oxidised-silver-jhumka-earrings", "Accessories", 45],
  ["mens-bifold-wallet", "Accessories", 25],
];

for (const [slug, category, hue] of products) {
  for (let v = 1; v <= 3; v += 1) {
    const h = (hue + (v - 1) * 14) % 360;
    const dots =
      v === 2
        ? Array.from({ length: 24 }, (_, i) => `<circle cx="${(i % 6) * 80 + 20}" cy="${Math.floor(i / 6) * 100 + 30}" r="5" fill="hsl(${h} 50% 45%)" opacity=".18"/>`).join("")
        : "";
    const transform = v === 3 ? 'transform="translate(-60 -50) scale(1.3)"' : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="${slug} view ${v}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 70% 92%)"/><stop offset="1" stop-color="hsl(${(h + 25) % 360} 60% 78%)"/></linearGradient></defs>
<rect width="400" height="400" fill="url(#g)"/>${dots}
<g ${transform} fill="hsl(${h} 55% 34%)" color="hsl(${h} 55% 34%)">${glyphs[category]}</g>
<text x="200" y="380" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="hsl(${h} 40% 25%)" opacity=".7">Marwar Kart · ${category}</text>
</svg>`;
    writeFileSync(join(out, `${slug}-${v}.svg`), svg);
  }
}
console.log(`Wrote ${products.length * 3} images to ${out}`);
