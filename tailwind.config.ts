import type { Config } from "tailwindcss";
export default { content:["./app/**/*.tsx","./components/**/*.tsx"],
 theme:{extend:{colors:{cream:"#FFF8F0",blush:"#FFE3EA",rose:"#E8688A",berry:"#6B2A44",peach:"#FFC9B5"},
 fontFamily:{display:["Fredoka","sans-serif"],body:["Nunito","sans-serif"]}}}} satisfies Config;
