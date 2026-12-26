// робить webp зі знімків проєктів і записує їхні розміри; потрібен sharp: node tools/shots.mjs <тека з node_modules/sharp> <тека з jpg>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const sharp = createRequire(path.join(process.argv[2], 'x.js'))('sharp'), src = process.argv[3], dst = path.resolve(import.meta.dirname, '../assets/work'), o = {};
for (const f of ['tatko-barbers', 'tatko-booking', 'tatko-profile', 'yae-desktop', 'yae-mobile', 'trish-desktop', 'trish-mobile']) { const i = await sharp(path.join(src, f + '.jpg')).resize({ width: f.includes('desktop') ? 1400 : 480, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(path.join(dst, f + '.webp')); o[f] = [i.width, i.height]; console.log(f, i.width, i.height, Math.round(i.size / 1024)); }
fs.writeFileSync(path.join(import.meta.dirname, 'shots.json'), JSON.stringify(o));
