import { useState, useRef, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { nextGeneration } from './simulation.js';
import './App.css';

// Tunable knobs. Day 1 keeps them as constants; tomorrow we can lift
// them into UI sliders.
const N = 100;             // number of gene copies in the population
const STARTING_FREQ = 0.5; // initial frequency of allele A
const TICK_MS = 50;        // ms between generations when "Run" is on

export default function App() {
  // The trajectory is an array of {gen, freq} points -- one entry per
  // generation that's been simulated. Recharts reads this directly.
  const [trajectory, setTrajectory] = useState([
    { gen: 0, freq: STARTING_FREQ },
  ]);
  const [running, setRunning] = useState(false);

  // We stash the interval ID in a ref so the cleanup function can
  // clear it on unmount or whenever "running" flips off.
  const timerRef = useRef(null);

  // Advance one generation. We use the updater form of setState so
  // we always read the freshest trajectory, even if multiple ticks
  // are queued back-to-back.
  function step() {
    setTrajectory((traj) => {
      const last = traj[traj.length - 1];
      const newFreq = nextGeneration(last.freq, N);
      return [...traj, { gen: last.gen + 1, freq: newFreq }];
    });
  }

  function reset() {
    setRunning(false);
    setTrajectory([{ gen: 0, freq: STARTING_FREQ }]);
  }

  // When "running" turns on, start a timer that ticks one generation
  // every TICK_MS. When it turns off (or the component unmounts), the
  // cleanup function clears the timer. This is the standard React
  // pattern for "side effect tied to a piece of state."
  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setTrajectory((traj) => {
        const last = traj[traj.length - 1];
        // Once the allele is fixed (freq 1) or lost (freq 0), no further
        // drift is possible -- nothing can resurrect it. Stop the loop.
        if (last.freq === 0 || last.freq === 1) {
          setRunning(false);
          return traj;
        }
        const newFreq = nextGeneration(last.freq, N);
        return [...traj, { gen: last.gen + 1, freq: newFreq }];
      });
    }, TICK_MS);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const last = trajectory[trajectory.length - 1];
  const fixed = last.freq === 1;
  const lost = last.freq === 0;

  return (
    <div className="app">
      <header>
        <h1>Genetic Drift</h1>
        <p className="subtitle">
          A population of <strong>{N}</strong> gene copies. One allele
          starts at frequency <strong>0.5</strong>. Each new generation
          is built by sampling at random from the previous one &mdash;
          that&apos;s all genetic drift is.
        </p>
      </header>

      <div className="controls">
        <button onClick={step} disabled={running || fixed || lost}>
          Step
        </button>
        <button
          onClick={() => setRunning((r) => !r)}
          disabled={fixed || lost}
        >
          {running ? 'Pause' : 'Run'}
        </button>
        <button onClick={reset}>Reset</button>
      </div>

      <div className="stats">
        <span>
          Generation: <strong>{last.gen}</strong>
        </span>
        <span>
          Frequency: <strong>{last.freq.toFixed(3)}</strong>
        </span>
        {fixed && <span className="badge fixed">Fixed</span>}
        {lost && <span className="badge lost">Lost</span>}
      </div>

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={trajectory}
            margin={{ top: 10, right: 24, bottom: 32, left: 8 }}
          >
            <CartesianGrid stroke="#eee" />
            <XAxis
              dataKey="gen"
              label={{
                value: 'Generation',
                position: 'insideBottom',
                offset: -12,
              }}
            />
            <YAxis
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              label={{
                value: 'Allele frequency',
                angle: -90,
                position: 'insideLeft',
                style: { textAnchor: 'middle' },
              }}
            />
            <ReferenceLine y={0.5} stroke="#bbb" strokeDasharray="3 3" />
            <Line
              type="monotone"
              dataKey="freq"
              stroke="#2b8cbe"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <footer>
        <p>
          With no selection at all, pure randomness eventually pushes
          one allele to 100% (fixation) or 0% (loss). Small populations
          drift faster; large populations drift slower. Hit Reset and
          run it again &mdash; you&apos;ll get a different trajectory
          every time.
        </p>
      </footer>
    </div>
  );
}
