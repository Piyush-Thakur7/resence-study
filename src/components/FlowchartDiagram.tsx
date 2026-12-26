import { useId, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

export type FlowchartSpec =
  | {
      kind: 'sequence';
      title: string;
      input: string;
      steps: string[];
      output: string;
    }
  | {
      kind: 'if-else';
      title: string;
      input: string;
      prep?: string;
      condition: string;
      yesLabel?: string;
      noLabel?: string;
      yesBox: string;
      noBox: string;
      yesIsIO?: boolean;
      noIsIO?: boolean;
    }
  | {
      kind: 'loop';
      title: string;
      input: string;
      init: string;
      condition: string;
      body: string;
      update?: string;
      output: string;
    }
  | {
      kind: 'loop-then-branch';
      title: string;
      input: string;
      init: string;
      loopCondition: string;
      loopBody: string;
      checkCondition: string;
      yesOutput: string;
      noOutput: string;
    }
  | {
      kind: 'loop-with-if';
      title: string;
      input: string;
      init: string;
      loopCondition: string;
      innerCondition: string;
      innerYes: string;
      loopUpdate: string;
      output: string;
    }
  | {
      kind: 'nested-loop';
      title: string;
      input: string;
      outerCondition: string;
      innerCondition: string;
      innerBody: string;
      output: string;
    };

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function MultiLineText({
  x,
  y,
  text,
  maxChars,
  fontSize = 11.5,
  fontWeight = 500,
  fill = 'var(--fc-ink)',
}: {
  x: number;
  y: number;
  text: string;
  maxChars: number;
  fontSize?: number;
  fontWeight?: number;
  fill?: string;
}) {
  const lines = wrapLines(text, maxChars);
  const lineH = fontSize * 1.28;
  const startY = y - ((lines.length - 1) * lineH) / 2;
  return (
    <text
      x={x}
      y={startY}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={fontSize}
      fontWeight={fontWeight}
      fill={fill}
      fontFamily="var(--font-sans)"
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : lineH}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function OvalNode({ cx, cy, label }: { cx: number; cy: number; label: string }) {
  return (
    <g>
      <rect
        x={cx - 56}
        y={cy - 18}
        width={112}
        height={36}
        rx={18}
        fill="var(--fc-terminal-bg)"
        stroke="var(--fc-terminal-border)"
        strokeWidth={1.75}
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight={700}
        fill="var(--fc-terminal-ink)"
        fontFamily="var(--font-sans)"
      >
        {label}
      </text>
    </g>
  );
}

function ParallelogramNode({
  cx,
  cy,
  w = 210,
  h = 42,
  label,
}: {
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  label: string;
}) {
  const skew = 14;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const pts = [
    `${x0 + skew},${y0}`,
    `${x0 + w},${y0}`,
    `${x0 + w - skew},${y0 + h}`,
    `${x0},${y0 + h}`,
  ].join(' ');
  return (
    <g>
      <polygon
        points={pts}
        fill="var(--fc-io-bg)"
        stroke="var(--fc-io-border)"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <MultiLineText
        x={cx}
        y={cy}
        text={label}
        maxChars={Math.max(14, Math.floor((w - 34) / 6.8))}
        fontSize={11.5}
        fontWeight={600}
        fill="var(--fc-io-ink)"
      />
    </g>
  );
}

function ProcessNode({
  cx,
  cy,
  w = 220,
  h = 44,
  label,
}: {
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  label: string;
}) {
  return (
    <g>
      <rect
        x={cx - w / 2}
        y={cy - h / 2}
        width={w}
        height={h}
        rx={5}
        fill="var(--fc-proc-bg)"
        stroke="var(--fc-proc-border)"
        strokeWidth={1.65}
      />
      <MultiLineText
        x={cx}
        y={cy}
        text={label}
        maxChars={Math.max(16, Math.floor((w - 20) / 6.7))}
        fontSize={11.5}
        fontWeight={500}
        fill="var(--fc-ink)"
      />
    </g>
  );
}

function DecisionNode({
  cx,
  cy,
  rx = 88,
  ry = 34,
  label,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  label: string;
}) {
  const pts = [
    `${cx},${cy - ry}`,
    `${cx + rx},${cy}`,
    `${cx},${cy + ry}`,
    `${cx - rx},${cy}`,
  ].join(' ');
  return (
    <g>
      <polygon
        points={pts}
        fill="var(--fc-dec-bg)"
        stroke="var(--fc-dec-border)"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <MultiLineText
        x={cx}
        y={cy}
        text={label}
        maxChars={Math.max(12, Math.floor((rx * 1.15) / 6.2))}
        fontSize={11}
        fontWeight={600}
        fill="var(--fc-dec-ink)"
      />
    </g>
  );
}

function Arrow({ d, markerId }: { d: string; markerId: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="var(--fc-arrow)"
      strokeWidth={1.65}
      strokeLinejoin="round"
      markerEnd={`url(#${markerId})`}
    />
  );
}

function BranchTag({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={10.5}
      fontWeight={700}
      fill="var(--fc-branch-ink)"
      fontFamily="var(--font-mono)"
    >
      {label}
    </text>
  );
}

function FlowchartSvg({ spec }: { spec: FlowchartSpec }) {
  const uid = useId().replace(/:/g, '');
  const markerId = `fc-arrow-${uid}`;

  const defs = (
    <defs>
      <marker
        id={markerId}
        viewBox="0 0 10 10"
        refX="8.5"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="var(--fc-arrow)" />
      </marker>
    </defs>
  );

  if (spec.kind === 'sequence') {
    const cx = 210;
    let y = 32;
    const nodes: React.ReactNode[] = [];
    nodes.push(<OvalNode key="start" cx={cx} cy={y} label="START" />);
    let prevBottom = y + 18;

    y += 66;
    nodes.push(<Arrow key="a-in" d={`M ${cx} ${prevBottom} L ${cx} ${y - 23}`} markerId={markerId} />);
    nodes.push(<ParallelogramNode key="in" cx={cx} cy={y} w={230} label={spec.input} />);
    prevBottom = y + 21;

    spec.steps.forEach((step, idx) => {
      y += 68;
      nodes.push(<Arrow key={`a-s-${idx}`} d={`M ${cx} ${prevBottom} L ${cx} ${y - 24}`} markerId={markerId} />);
      nodes.push(<ProcessNode key={`s-${idx}`} cx={cx} cy={y} w={248} label={step} />);
      prevBottom = y + 22;
    });

    y += 68;
    nodes.push(<Arrow key="a-out" d={`M ${cx} ${prevBottom} L ${cx} ${y - 23}`} markerId={markerId} />);
    nodes.push(<ParallelogramNode key="out" cx={cx} cy={y} w={230} label={spec.output} />);
    prevBottom = y + 21;

    y += 62;
    nodes.push(<Arrow key="a-end" d={`M ${cx} ${prevBottom} L ${cx} ${y - 20}`} markerId={markerId} />);
    nodes.push(<OvalNode key="end" cx={cx} cy={y} label="END" />);

    return (
      <svg viewBox={`0 0 420 ${y + 34}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
        {defs}
        {nodes}
      </svg>
    );
  }

  if (spec.kind === 'if-else') {
    const cx = 220;
    let y = 32;
    const hasPrep = Boolean(spec.prep);
    const inY = y + 64;
    const prepY = hasPrep ? inY + 66 : inY;
    const decY = (hasPrep ? prepY : inY) + 76;
    const branchY = decY + 96;
    const endY = branchY + 78;
    const leftX = 110;
    const rightX = 330;

    return (
      <svg viewBox={`0 0 440 ${endY + 34}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
        {defs}
        <OvalNode cx={cx} cy={y} label="START" />
        <Arrow d={`M ${cx} ${y + 18} L ${cx} ${inY - 23}`} markerId={markerId} />
        <ParallelogramNode cx={cx} cy={inY} w={215} label={spec.input} />
        {hasPrep && spec.prep ? (
          <>
            <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${prepY - 24}`} markerId={markerId} />
            <ProcessNode cx={cx} cy={prepY} w={230} label={spec.prep} />
            <Arrow d={`M ${cx} ${prepY + 22} L ${cx} ${decY - 36}`} markerId={markerId} />
          </>
        ) : (
          <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${decY - 36}`} markerId={markerId} />
        )}
        <DecisionNode cx={cx} cy={decY} rx={92} ry={34} label={spec.condition} />
        {/* Yes branch left */}
        <Arrow d={`M ${cx - 92} ${decY} L ${leftX} ${decY} L ${leftX} ${branchY - 24}`} markerId={markerId} />
        <BranchTag x={leftX - 18} y={decY + 26} label={spec.yesLabel ?? 'YES'} />
        {/* No branch right */}
        <Arrow d={`M ${cx + 92} ${decY} L ${rightX} ${decY} L ${rightX} ${branchY - 24}`} markerId={markerId} />
        <BranchTag x={rightX + 18} y={decY + 26} label={spec.noLabel ?? 'NO'} />

        {spec.yesIsIO !== false ? (
          <ParallelogramNode cx={leftX} cy={branchY} w={174} h={44} label={spec.yesBox} />
        ) : (
          <ProcessNode cx={leftX} cy={branchY} w={174} h={44} label={spec.yesBox} />
        )}
        {spec.noIsIO !== false ? (
          <ParallelogramNode cx={rightX} cy={branchY} w={174} h={44} label={spec.noBox} />
        ) : (
          <ProcessNode cx={rightX} cy={branchY} w={174} h={44} label={spec.noBox} />
        )}

        <Arrow d={`M ${leftX} ${branchY + 22} L ${leftX} ${endY} L ${cx - 58} ${endY}`} markerId={markerId} />
        <Arrow d={`M ${rightX} ${branchY + 22} L ${rightX} ${endY} L ${cx + 58} ${endY}`} markerId={markerId} />
        <OvalNode cx={cx} cy={endY} label="END" />
      </svg>
    );
  }

  if (spec.kind === 'loop') {
    const cx = 215;
    const startY = 30;
    const inY = 92;
    const initY = 158;
    const joinY = 196;
    const decY = 244;
    const bodyY = 334;
    const hasUpdate = Boolean(spec.update);
    const updY = hasUpdate ? 402 : bodyY;
    const outY = hasUpdate ? 474 : 412;
    const endY = outY + 62;

    return (
      <svg viewBox={`0 0 440 ${endY + 32}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
        {defs}
        <OvalNode cx={cx} cy={startY} label="START" />
        <Arrow d={`M ${cx} ${startY + 18} L ${cx} ${inY - 23}`} markerId={markerId} />
        <ParallelogramNode cx={cx} cy={inY} w={230} label={spec.input} />
        <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${initY - 24}`} markerId={markerId} />
        <ProcessNode cx={cx} cy={initY} w={240} label={spec.init} />
        <Arrow d={`M ${cx} ${initY + 22} L ${cx} ${decY - 36}`} markerId={markerId} />
        <DecisionNode cx={cx} cy={decY} rx={94} ry={34} label={spec.condition} />
        {/* YES down into loop body */}
        <Arrow d={`M ${cx} ${decY + 34} L ${cx} ${bodyY - 24}`} markerId={markerId} />
        <BranchTag x={cx + 22} y={decY + 49} label="YES" />
        <ProcessNode cx={cx} cy={bodyY} w={248} h={46} label={spec.body} />
        {hasUpdate && spec.update ? (
          <>
            <Arrow d={`M ${cx} ${bodyY + 23} L ${cx} ${updY - 22}`} markerId={markerId} />
            <ProcessNode cx={cx} cy={updY} w={214} h={40} label={spec.update} />
            {/* Loop back left gutter */}
            <Arrow
              d={`M ${cx - 107} ${updY} L 42 ${updY} L 42 ${joinY} L ${cx - 4} ${joinY}`}
              markerId={markerId}
            />
          </>
        ) : (
          <Arrow
            d={`M ${cx - 124} ${bodyY} L 42 ${bodyY} L 42 ${joinY} L ${cx - 4} ${joinY}`}
            markerId={markerId}
          />
        )}
        {/* NO right gutter to output */}
        <BranchTag x={cx + 114} y={decY - 12} label="NO" />
        <Arrow
          d={`M ${cx + 94} ${decY} L 398 ${decY} L 398 ${outY} L ${cx + 118} ${outY}`}
          markerId={markerId}
        />
        <ParallelogramNode cx={cx} cy={outY} w={232} label={spec.output} />
        <Arrow d={`M ${cx} ${outY + 21} L ${cx} ${endY - 20}`} markerId={markerId} />
        <OvalNode cx={cx} cy={endY} label="END" />
      </svg>
    );
  }

  if (spec.kind === 'loop-then-branch') {
    const cx = 225;
    const startY = 30;
    const inY = 92;
    const initY = 158;
    const joinY = 194;
    const loopDecY = 240;
    const bodyY = 328;
    const checkY = 420;
    const outY = 508;
    const endY = 582;
    const leftX = 116;
    const rightX = 334;

    return (
      <svg viewBox={`0 0 450 ${endY + 32}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
        {defs}
        <OvalNode cx={cx} cy={startY} label="START" />
        <Arrow d={`M ${cx} ${startY + 18} L ${cx} ${inY - 23}`} markerId={markerId} />
        <ParallelogramNode cx={cx} cy={inY} w={232} label={spec.input} />
        <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${initY - 24}`} markerId={markerId} />
        <ProcessNode cx={cx} cy={initY} w={246} label={spec.init} />
        <Arrow d={`M ${cx} ${initY + 22} L ${cx} ${loopDecY - 36}`} markerId={markerId} />
        <DecisionNode cx={cx} cy={loopDecY} rx={94} ry={34} label={spec.loopCondition} />
        {/* YES down to loop body */}
        <Arrow d={`M ${cx} ${loopDecY + 34} L ${cx} ${bodyY - 24}`} markerId={markerId} />
        <BranchTag x={cx + 22} y={loopDecY + 49} label="YES" />
        <ProcessNode cx={cx} cy={bodyY} w={252} h={46} label={spec.loopBody} />
        {/* Loop back left gutter */}
        <Arrow
          d={`M ${cx - 126} ${bodyY} L 38 ${bodyY} L 38 ${joinY} L ${cx - 4} ${joinY}`}
          markerId={markerId}
        />
        {/* NO right gutter to final decision */}
        <BranchTag x={cx + 114} y={loopDecY - 12} label="NO" />
        <Arrow
          d={`M ${cx + 94} ${loopDecY} L 414 ${loopDecY} L 414 ${checkY - 52} L ${cx} ${checkY - 52} L ${cx} ${checkY - 36}`}
          markerId={markerId}
        />
        <DecisionNode cx={cx} cy={checkY} rx={92} ry={34} label={spec.checkCondition} />
        <Arrow d={`M ${cx - 92} ${checkY} L ${leftX} ${checkY} L ${leftX} ${outY - 23}`} markerId={markerId} />
        <BranchTag x={leftX - 18} y={checkY + 26} label="YES" />
        <Arrow d={`M ${cx + 92} ${checkY} L ${rightX} ${checkY} L ${rightX} ${outY - 23}`} markerId={markerId} />
        <BranchTag x={rightX + 18} y={checkY + 26} label="NO" />
        <ParallelogramNode cx={leftX} cy={outY} w={178} h={44} label={spec.yesOutput} />
        <ParallelogramNode cx={rightX} cy={outY} w={178} h={44} label={spec.noOutput} />
        <Arrow d={`M ${leftX} ${outY + 22} L ${leftX} ${endY} L ${cx - 58} ${endY}`} markerId={markerId} />
        <Arrow d={`M ${rightX} ${outY + 22} L ${rightX} ${endY} L ${cx + 58} ${endY}`} markerId={markerId} />
        <OvalNode cx={cx} cy={endY} label="END" />
      </svg>
    );
  }

  if (spec.kind === 'loop-with-if') {
    const cx = 215;
    const startY = 30;
    const inY = 90;
    const initY = 154;
    const joinY = 190;
    const loopDecY = 236;
    const innerDecY = 332;
    const yesBoxX = 342;
    const updY = 424;
    const outY = 496;
    const endY = 558;

    return (
      <svg viewBox={`0 0 460 ${endY + 32}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
        {defs}
        <OvalNode cx={cx} cy={startY} label="START" />
        <Arrow d={`M ${cx} ${startY + 18} L ${cx} ${inY - 23}`} markerId={markerId} />
        <ParallelogramNode cx={cx} cy={inY} w={230} label={spec.input} />
        <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${initY - 24}`} markerId={markerId} />
        <ProcessNode cx={cx} cy={initY} w={244} label={spec.init} />
        <Arrow d={`M ${cx} ${initY + 22} L ${cx} ${loopDecY - 36}`} markerId={markerId} />
        <DecisionNode cx={cx} cy={loopDecY} rx={92} ry={34} label={spec.loopCondition} />
        {/* Loop YES -> inner decision */}
        <Arrow d={`M ${cx} ${loopDecY + 34} L ${cx} ${innerDecY - 36}`} markerId={markerId} />
        <BranchTag x={cx + 22} y={loopDecY + 49} label="YES" />
        <DecisionNode cx={cx} cy={innerDecY} rx={88} ry={34} label={spec.innerCondition} />
        {/* Inner YES right */}
        <Arrow d={`M ${cx + 88} ${innerDecY} L ${yesBoxX - 70} ${innerDecY}`} markerId={markerId} />
        <BranchTag x={cx + 104} y={innerDecY - 12} label="YES" />
        <ProcessNode cx={yesBoxX} cy={innerDecY} w={136} h={46} label={spec.innerYes} />
        {/* Inner YES merges down to update */}
        <Arrow
          d={`M ${yesBoxX} ${innerDecY + 23} L ${yesBoxX} ${updY} L ${cx + 104} ${updY}`}
          markerId={markerId}
        />
        {/* Inner NO straight down to update */}
        <Arrow d={`M ${cx} ${innerDecY + 34} L ${cx} ${updY - 22}`} markerId={markerId} />
        <BranchTag x={cx - 18} y={innerDecY + 49} label="NO" />
        <ProcessNode cx={cx} cy={updY} w={204} h={40} label={spec.loopUpdate} />
        {/* Loop back left gutter */}
        <Arrow
          d={`M ${cx - 102} ${updY} L 36 ${updY} L 36 ${joinY} L ${cx - 4} ${joinY}`}
          markerId={markerId}
        />
        {/* Loop NO right far gutter -> output */}
        <BranchTag x={cx + 114} y={loopDecY - 12} label="NO" />
        <Arrow
          d={`M ${cx + 92} ${loopDecY} L 434 ${loopDecY} L 434 ${outY} L ${cx + 118} ${outY}`}
          markerId={markerId}
        />
        <ParallelogramNode cx={cx} cy={outY} w={232} label={spec.output} />
        <Arrow d={`M ${cx} ${outY + 21} L ${cx} ${endY - 20}`} markerId={markerId} />
        <OvalNode cx={cx} cy={endY} label="END" />
      </svg>
    );
  }

  // nested-loop
  const cx = 225;
  const startY = 30;
  const inY = 90;
  const outerJoinY = 132;
  const outerDecY = 178;
  const innerJoinY = 236;
  const innerDecY = 282;
  const bodyY = 374;
  const outY = 454;
  const endY = 516;

  return (
    <svg viewBox={`0 0 460 ${endY + 32}`} className="fc-svg" role="img" aria-label={`Flowchart: ${spec.title}`}>
      {defs}
      <OvalNode cx={cx} cy={startY} label="START" />
      <Arrow d={`M ${cx} ${startY + 18} L ${cx} ${inY - 23}`} markerId={markerId} />
      <ParallelogramNode cx={cx} cy={inY} w={248} label={spec.input} />
      <Arrow d={`M ${cx} ${inY + 21} L ${cx} ${outerDecY - 36}`} markerId={markerId} />
      <DecisionNode cx={cx} cy={outerDecY} rx={96} ry={34} label={spec.outerCondition} />
      {/* Outer YES -> Inner loop */}
      <Arrow d={`M ${cx} ${outerDecY + 34} L ${cx} ${innerDecY - 36}`} markerId={markerId} />
      <BranchTag x={cx + 22} y={outerDecY + 46} label="YES" />
      <DecisionNode cx={cx} cy={innerDecY} rx={96} ry={34} label={spec.innerCondition} />
      {/* Inner YES -> Body */}
      <Arrow d={`M ${cx} ${innerDecY + 34} L ${cx} ${bodyY - 25}`} markerId={markerId} />
      <BranchTag x={cx + 22} y={innerDecY + 48} label="YES" />
      <ProcessNode cx={cx} cy={bodyY} w={252} h={48} label={spec.innerBody} />
      {/* Inner loop back (near left gutter) */}
      <Arrow
        d={`M ${cx - 126} ${bodyY} L 68 ${bodyY} L 68 ${innerJoinY} L ${cx - 4} ${innerJoinY}`}
        markerId={markerId}
      />
      {/* Inner NO -> Outer loop back (far left gutter) */}
      <BranchTag x={cx - 114} y={innerDecY - 12} label="NO" />
      <Arrow
        d={`M ${cx - 96} ${innerDecY} L 26 ${innerDecY} L 26 ${outerJoinY} L ${cx - 4} ${outerJoinY}`}
        markerId={markerId}
      />
      {/* Outer NO -> right gutter -> Output */}
      <BranchTag x={cx + 114} y={outerDecY - 12} label="NO" />
      <Arrow
        d={`M ${cx + 96} ${outerDecY} L 428 ${outerDecY} L 428 ${outY} L ${cx + 122} ${outY}`}
        markerId={markerId}
      />
      <ParallelogramNode cx={cx} cy={outY} w={240} label={spec.output} />
      <Arrow d={`M ${cx} ${outY + 21} L ${cx} ${endY - 20}`} markerId={markerId} />
      <OvalNode cx={cx} cy={endY} label="END" />
    </svg>
  );
}

interface FlowchartDiagramProps {
  spec: FlowchartSpec;
  compact?: boolean;
}

export function FlowchartDiagram({ spec, compact = false }: FlowchartDiagramProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`fc-diagram-box ${compact ? 'compact' : ''}`}>
      <div className="fc-diagram-header">
        <div>
          <span className="fc-diagram-kicker">Standard Flowchart</span>
          <h5 className="fc-diagram-title">{spec.title}</h5>
        </div>
        <button
          type="button"
          className="icon-btn fc-zoom-btn"
          onClick={() => setExpanded(true)}
          aria-label={`Expand flowchart: ${spec.title}`}
          title="Open larger flowchart view"
        >
          <Maximize2 size={14} />
          <span>Zoom</span>
        </button>
      </div>

      <div className="fc-diagram-canvas">
        <FlowchartSvg spec={spec} />
      </div>

      <div className="fc-legend" aria-label="Flowchart symbol legend">
        <span><i className="fc-sym fc-sym-term" /> Start/End</span>
        <span><i className="fc-sym fc-sym-io" /> Input/Output</span>
        <span><i className="fc-sym fc-sym-proc" /> Process</span>
        <span><i className="fc-sym fc-sym-dec" /> Decision</span>
      </div>

      {expanded && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpanded(false);
          }}
        >
          <div
            className="modal-card fc-zoom-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Flowchart: ${spec.title}`}
          >
            <div className="modal-header">
              <div>
                <strong style={{ fontSize: '1rem' }}>{spec.title}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Oval = Start/End · Parallelogram = I/O · Rectangle = Process · Diamond = Decision
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setExpanded(false)}
                aria-label="Close flowchart zoom"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body fc-zoom-body">
              <FlowchartSvg spec={spec} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
