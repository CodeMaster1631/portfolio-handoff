import type { ComponentType, ReactNode } from "react";

const accent = "var(--accent)";
const muted = "var(--muted)";
const border = "var(--border)";
const surface = "var(--surface)";
const onAccent = "var(--on-accent)";
const diagramWidth = 420;
const diagramHeight = 182;

type DiagramProps = { elapsed: number };
type LoaderVariant = {
  title: string;
  category: string;
  formula: string;
  description: string;
  Diagram: ComponentType<DiagramProps>;
};

function CenteredLabel({ x = 210, y, children, fill = muted, size = 10 }: {
  x?: number;
  y: number;
  children: ReactNode;
  fill?: string;
  size?: number;
}) {
  return <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill={fill} fontSize={size}>{children}</text>;
}

function interpolate(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

const pegPositions = [79, 210, 341];
const hanoiMoves = [
  [0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2],
] as const;

const hanoiFrames = hanoiMoves.reduce<number[][][]>((frames, [from, to]) => {
  const pegs = frames[frames.length - 1].map((peg) => [...peg]);
  pegs[to].push(pegs[from].pop()!);
  frames.push(pegs);
  return frames;
}, [[[3, 2, 1], [], []]]);

function Hanoi({ elapsed }: DiagramProps) {
  const moveDuration = 750;
  const travelTime = hanoiMoves.length * moveDuration;
  const time = elapsed % (travelTime + 1000);
  const step = Math.min(Math.floor(time / moveDuration), hanoiMoves.length);
  const pegs = hanoiFrames[step];
  const move = hanoiMoves[step];
  const progress = (time % moveDuration) / moveDuration;
  const diskHeight = 16;
  const diskY = (level: number) => 141 - diskHeight - level * 18;
  const diskColors = ["#E9978F", "#E4685B", accent];

  return (
    <>
      <path d="M13 141 H407" stroke={border} />
      {pegPositions.map((x, index) => (
        <g key={x}>
          <path d={`M${x} 23 V141`} stroke={border} strokeWidth="3.8" strokeLinecap="round" />
          <CenteredLabel x={x} y={155}>{["A", "B", "C"][index]}</CenteredLabel>
        </g>
      ))}
      {pegs.flatMap((disks, peg) => disks.map((disk, level) => {
        let x = pegPositions[peg];
        let y = diskY(level);
        if (move && peg === move[0] && level === disks.length - 1) {
          const destination = move[1];
          const liftHeight = 10;
          if (progress < 1 / 3) y = interpolate(y, liftHeight, progress * 3);
          else if (progress < 2 / 3) {
            x = interpolate(x, pegPositions[destination], progress * 3 - 1);
            y = liftHeight;
          } else {
            x = pegPositions[destination];
            y = interpolate(liftHeight, diskY(pegs[destination].length), progress * 3 - 2);
          }
        }
        const width = 34 + disk * 21.5;
        return <rect key={disk} x={x - width / 2} y={y} width={width} height={diskHeight} rx="6" fill={diskColors[disk - 1]} />;
      }))}
    </>
  );
}

const searchValues = [4, 9, 15, 23, 32, 42, 57, 71, 89];
const searchSteps = [
  { active: 4, first: 0, last: 8, message: "32 < 42 → SEARCH RIGHT" },
  { active: 6, first: 5, last: 8, message: "57 > 42 → SEARCH LEFT" },
  { active: 5, first: 5, last: 5, message: "42 FOUND AT INDEX 5" },
];

function BinarySearch({ elapsed }: DiagramProps) {
  const time = elapsed % 3450;
  const { active, first, last, message } = searchSteps[Math.min(Math.floor(time / 850), searchSteps.length - 1)];

  return (
    <>
      <CenteredLabel y={29} fill={accent} size={13}>TARGET = 42</CenteredLabel>
      {searchValues.map((value, index) => {
        const x = 42 + index * 42;
        const current = index === active;
        const discarded = index < first || index > last;
        return (
          <g key={value} opacity={discarded ? .55 : 1}>
            <rect x={x - 18} y="57" width="36" height="36" rx="5" fill={current ? accent : surface} stroke={current ? accent : border} />
            <CenteredLabel x={x} y={76} fill={current ? onAccent : "var(--ink)"} size={14}>{value}</CenteredLabel>
            <CenteredLabel x={x} y={105}>{index}</CenteredLabel>
          </g>
        );
      })}
      <CenteredLabel y={135}>{message}</CenteredLabel>
    </>
  );
}

const chipPins = Array.from({ length: 8 }, (_, index) => 152 + index * 16);

function Moore({ elapsed }: DiagramProps) {
  const step = Math.min(Math.floor((elapsed % 6060) / 740), 6);
  const columns = 2 ** Math.ceil(step / 2);
  const rows = 2 ** Math.floor(step / 2);
  const cellWidth = 112 / columns;
  const cellHeight = 112 / rows;
  const count = rows * columns;

  return (
    <>
      {chipPins.map((x, index) => (
        <path key={x} d={`M${x} 4 V152 M133 ${22 + index * 16} H287`} stroke="var(--ink)" strokeWidth=".8" />
      ))}
      <rect x="144" y="12" width="132" height="132" rx="7" fill={surface} stroke="var(--ink)" />
      {Array.from({ length: count }, (_, index) => (
        <rect key={index} x={154 + (index % columns) * cellWidth} y={22 + Math.floor(index / columns) * cellHeight}
          width={cellWidth - 2.5} height={cellHeight - 2.5} rx={Math.min(cellWidth / 8, 4)}
          fill={index % 2 === 0 ? "#E4685B" : accent} />
      ))}
      <CenteredLabel y={168}>{count} SIMULATED {count === 1 ? "ELEMENT" : "ELEMENTS"} · {count}× DENSITY</CenteredLabel>
    </>
  );
}

function createBubbleSortFrames(values: number[]) {
  const bars = [...values];
  const frames = [];
  for (let end = bars.length - 1; end > 0; end--) {
    for (let left = 0; left < end; left++) {
      frames.push({ bars: [...bars], left, sortedFrom: end + 1, swaps: bars[left] > bars[left + 1] });
      if (bars[left] > bars[left + 1]) {
        [bars[left], bars[left + 1]] = [bars[left + 1], bars[left]];
      }
    }
  }
  frames.push({ bars, left: -2, sortedFrom: 0, swaps: false });
  return frames;
}

const bubbleFrames = createBubbleSortFrames([7, 3, 9, 2, 6, 4, 8, 1, 5]);

function BubbleSort({ elapsed }: DiagramProps) {
  const comparisonDuration = 300;
  const comparisons = bubbleFrames.length - 1;
  const time = elapsed % (comparisons * comparisonDuration + 1000);
  const step = Math.min(Math.floor(time / comparisonDuration), comparisons);
  const { bars, left, sortedFrom, swaps } = bubbleFrames[step];
  const nextBars = bubbleFrames[Math.min(step + 1, comparisons)].bars;
  const progress = Math.max(0, ((time % comparisonDuration) / comparisonDuration - .55) / .45);

  return (
    <>
      <path d="M76 139 H344" stroke={border} />
      {bars.map((value, index) => {
        const destination = swaps ? nextBars.indexOf(value) : index;
        const x = 86 + interpolate(index, destination, progress) * 27;
        const height = value * 13.25;
        const comparing = index === left || index === left + 1;
        return <rect key={value} x={x} y={138 - height} width="21" height={height} rx="3"
          fill={comparing ? accent : index >= sortedFrom ? "#E9978F" : border} />;
      })}
      <CenteredLabel y={158}>
        {left >= 0 ? `COMPARING A[${left}] AND A[${left + 1}]` : "ARRAY SORTED"}
      </CenteredLabel>
    </>
  );
}

type Point = { x: number; y: number };

const networkLayers = [
  { name: "Input", x: 79, positions: [41, 78, 115] },
  { name: "Hidden", x: 210, positions: [22, 59, 96, 133] },
  { name: "Output", x: 341, positions: [59, 96] },
];

const networkEdges = networkLayers.slice(0, -1).flatMap((layer, stage) =>
  layer.positions.flatMap((y) => networkLayers[stage + 1].positions.map((nextY) => ({
    stage, from: { x: layer.x, y }, to: { x: networkLayers[stage + 1].x, y: nextY },
  }))),
);

function ForwardPropagation({ elapsed }: DiagramProps) {
  const layerDuration = 740;
  const time = elapsed % (2 * layerDuration + 900);
  const stage = Math.floor(time / layerDuration);
  const progress = (time % layerDuration) / layerDuration;

  return (
    <>
      {networkEdges.map(({ from, to, stage: edgeStage }) => (
        <g key={`${edgeStage}-${from.y}-${to.y}`}>
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={border} />
          {stage === edgeStage && progress > 0 &&
            <circle cx={interpolate(from.x, to.x, progress)} cy={interpolate(from.y, to.y, progress)} r="2.7" fill={accent} />}
        </g>
      ))}
      {networkLayers.map(({ name, x, positions }, index) => (
        <g key={name}>
          {positions.map((y) => (
            <circle key={y} cx={x} cy={y} r="8.8" fill={index <= stage ? accent : surface} stroke={index <= stage ? accent : border} />
          ))}
          <CenteredLabel x={x} y={158}>{name.toUpperCase()}</CenteredLabel>
        </g>
      ))}
    </>
  );
}

const graph = {
  A: { x: 34, y: 77 }, B: { x: 116, y: 24 }, C: { x: 116, y: 136 },
  D: { x: 210, y: 77 }, E: { x: 304, y: 24 }, F: { x: 385, y: 77 },
} satisfies Record<string, Point>;

const graphEdges = [
  ["A", "B", 2], ["A", "C", 5], ["B", "C", 4], ["B", "D", 2],
  ["C", "D", 3], ["B", "E", 8], ["D", "E", 4], ["D", "F", 3], ["E", "F", 2],
] as const;
const shortestRoute = ["A", "B", "D", "F"] as const;

function ShortestPath({ elapsed }: DiagramProps) {
  const edgeDuration = 600;
  const edgeCount = shortestRoute.length - 1;
  const time = elapsed % (edgeCount * edgeDuration + 1100);
  const step = Math.min(Math.floor(time / edgeDuration), edgeCount);
  const progress = (time % edgeDuration) / edgeDuration;
  const from = graph[shortestRoute[step]];
  const to = graph[shortestRoute[Math.min(step + 1, edgeCount)]];

  return (
    <>
      {graphEdges.map(([start, end]) => {
        const a = graph[start];
        const b = graph[end];
        const visited = shortestRoute.slice(0, step).some((node, index) =>
          node === start && shortestRoute[index + 1] === end,
        );
        return <line key={`${start}${end}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          stroke={visited ? accent : border} strokeWidth={visited ? 1.8 : 1} />;
      })}
      {graphEdges.map(([start, end, weight]) => {
        const x = (graph[start].x + graph[end].x) / 2;
        const y = (graph[start].y + graph[end].y) / 2 - 6;
        return (
          <g key={`${start}${end}`}>
            <rect x={x - 5} y={y - 5} width="10" height="10" fill="var(--background)" />
            <CenteredLabel x={x} y={y}>{weight}</CenteredLabel>
          </g>
        );
      })}
      {Object.entries(graph).map(([name, { x, y }]) => {
        const visited = shortestRoute.slice(0, step + 1).some((node) => node === name);
        return (
          <g key={name}>
            <circle cx={x} cy={y} r="11.5" fill={visited ? accent : surface} stroke={visited ? accent : border} />
            <CenteredLabel x={x} y={y} fill={visited ? onAccent : "var(--ink)"} size={12}>{name}</CenteredLabel>
          </g>
        );
      })}
      {step < edgeCount && progress > 0 &&
        <circle cx={interpolate(from.x, to.x, progress)} cy={interpolate(from.y, to.y, progress)} r="3.5" fill={accent} />}
      <CenteredLabel y={164}>{step === edgeCount ? "DESTINATION F · COST 7" : "TRANSMITTING PACKET"}</CenteredLabel>
    </>
  );
}

export const loaderVariants = [
  { title: "Tower of Hanoi", category: "Recursion", formula: "T(n) = 2T(n − 1) + 1",
    description: "Complex problems, simpler subproblems.", Diagram: Hanoi },
  { title: "Binary search", category: "Search algorithms", formula: "O(log n)",
    description: "Efficiency begins by eliminating possibilities.", Diagram: BinarySearch },
  { title: "Moore’s law", category: "Computing history", formula: "Exponential scaling",
    description: "Transistor counts on integrated circuits roughly double every two years.", Diagram: Moore },
  { title: "Bubble sort", category: "Sorting algorithms", formula: "O(n²)",
    description: "Making order out of chaos.", Diagram: BubbleSort },
  { title: "Forward propagation", category: "Artificial intelligence", formula: "a = σ(Wx + b)",
    description: "From inputs to understanding.", Diagram: ForwardPropagation },
  { title: "Shortest path", category: "Graph algorithms", formula: "Dijkstra’s algorithm",
    description: "Every destination begins with a path.", Diagram: ShortestPath },
] as const satisfies readonly LoaderVariant[];

export function LoaderDiagram({ Diagram, elapsed }: DiagramProps & Pick<LoaderVariant, "Diagram">) {
  return (
    <svg viewBox={`0 0 ${diagramWidth} ${diagramHeight}`} aria-hidden="true">
      <Diagram elapsed={elapsed} />
    </svg>
  );
}
