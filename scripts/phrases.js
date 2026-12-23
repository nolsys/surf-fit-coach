// Every fixed phrase each coach can say, as [key, text]. Used by the recorder and by the app.
import { COACHES } from "../coaches.js";
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty one", "twenty two", "twenty three", "twenty four", "twenty five", "twenty six", "twenty seven", "twenty eight", "twenty nine", "thirty"];
export function phrases(c) {
  const out = [["intro", c.lines.intro], ...(c.lines.hi ? [["hi", c.lines.hi]] : []), ["go", c.lines.go], ["nearly", c.lines.nearly]];
  c.lines.praise.forEach((t, i) => out.push([`praise${i}`, t]));
  for (const [k, t] of Object.entries(c.lines.faults)) out.push([`fault_${k}`, t]);
  for (let n = 1; n <= 8; n++) out.push([`setDone${n}`, c.lines.setDone.replace("{n}", String(n))]);
  for (let n = 1; n <= 30; n++) out.push([`n${n}`, NUM[n][0].toUpperCase() + NUM[n].slice(1) + "."]);
  return out;
}
export { COACHES };
