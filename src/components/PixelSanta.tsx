const ROWS = [
"........WW..",
"...RRRRRWW..",
"..RRRRRRR...",
".RRRRRRRR...",
".WWWWWWWW...",
".WWWWWWWW...",
".WSSSSSSW...",
".WSKSSKSW...",
".WWSSSSWW...",
".WWWWWWWW...",
"..WWWWWW....",
".RRWWWWRR...",
"RRRRWWRRRR..",
"WRRRRRRRRW..",
".KKKGGKKK...",
".RRRRRRRR...",
".WWWWWWWW...",
"..KK..KK....",
".KKK..KKK...",
];

const FILL: Record<string, string> = {
R: "fill-red-600",
W: "fill-white",
S: "fill-orange-200",
K: "fill-black",
G: "fill-yellow-500",
};

export function PixelSanta({ className }: { className?: string }) {
return (
<svg
viewBox={`0 0 10 ${ROWS.length}`} // <--- ТУТ ОБРАТНЫЕ КАВЫЧКИ
className={className}
shapeRendering="crispEdges"
aria-hidden="true"
focusable="false"
>
{ROWS.flatMap((row, y) =>
[...row].map((cell, x) => {
const fill = FILL[cell];
return fill ? (
<rect
key={`${x}-${y}`} // <--- И ТУТ ОБРАТНЫЕ КАВЫЧКИ
x={x}
y={y}
width="1.02"
height="1.02"
className={fill}
/>
) : null;
})
)}
</svg>
);
}