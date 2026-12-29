// Static homepage copy. Voice rules: design/design-system/README.md ("Voice and copy").
import type { IconName } from '~/utils/icons'

export interface Feature {
  icon: IconName
  title: string
  body: string
}

export const FEATURES: Feature[] = [
  {
    icon: 'chart',
    title: '14 analyzers',
    body: 'AFR drift, Butterworth filters, VE and correlation. Run one, chart it in a click.',
  },
  {
    icon: 'grid',
    title: 'Tables for your tune',
    body: 'Fuel correction, lambda delay and accel enrichment tables to paste into your tune, and knock maps. All mined from your logs.',
  },
  {
    icon: 'timer',
    title: 'Virtual dyno',
    body: 'Finds every full-throttle pull and estimates wheel power and torque over RPM. Compare runs on one chart.',
  },
]

export interface Mode {
  id: string
  name: string
  body: string
  /** `name` is the file stem in public/screenshots (scripts/screenshots.ts writes -760 and -1520). */
  image?: { name: string; alt: string; width: number; height: number }
}

// The nine tools in the app's ActiveTool::ALL order (UltraLog src/state.rs).
export const MODES: Mode[] = [
  {
    id: 'log-viewer',
    name: 'Log Viewer',
    body: 'Stacked plots on one synchronized timeline, built for you from the channels your log has. Compare up to three logs, Shift+drag for range statistics, find every place a formula is true, and mark it with a note.',
    image: {
      name: 'chart-night',
      alt: 'UltraLog Log Viewer with the Overview starter view of a Haltech log: Engine, Throttle, Load and Lambda plots stacked on one timeline, with min/max channel cards and the playback bar.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'scatter',
    name: 'Scatter Plot',
    body: 'Plot any two channels against each other to see how they move together, colored by a third.',
    image: {
      name: 'scatter',
      alt: 'Two UltraLog scatter plots in Night Drive from a Haltech log: MAP against RPM, and ignition timing against MAP, colored by hit count.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'histogram',
    name: 'Histogram',
    body: 'Average any channel over RPM × MAP, or count hits per cell. Copy the grid straight into your tune.',
    image: {
      name: 'histogram',
      alt: 'UltraLog Histogram in Night Drive: ignition timing averaged over a 32 by 32 grid of RPM and MAP cells from a Haltech log.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'lambda-delay',
    name: 'Lambda Delay',
    body: 'Finds injector pulse-width steps and measures how long the wideband takes to answer. Every cell shows its sample count and confidence.',
    image: {
      name: 'lambda-delay',
      alt: 'UltraLog Lambda Delay table from a Haltech log: dead time in milliseconds per RPM and MAP cell, with a confidence badge on each cell and the event rejection summary.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'accel-enrich',
    name: 'Accel Enrichment',
    body: 'Detects tip-ins, shifts the lambda window by the measured delay, and suggests a starting correction per RPM and throttle-rate cell.',
    image: {
      name: 'accel-enrich',
      alt: 'UltraLog Accel Enrichment table from a Haltech log: suggested correction in percent per RPM and throttle-rate cell, with confidence badges, the rejection summary and the event list for one selected cell.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'fuel-correction',
    name: 'Fuel Correction',
    body: 'Suggests the fuel change per cell that would have put measured lambda on target, from steady-state samples only. Takes its axes from a pasted fuel table or the tune in the log, flags lean-out risks, and copies a corrected table ready to paste.',
    image: {
      name: 'fuel-correction',
      alt: 'UltraLog Fuel Correction from a Speeduino MLG log with its own tune: channel roles on the left, suggested correction in percent per RPM and MAP cell on the right, rich cells in blue and lean cells in orange, with a confidence badge on each cell.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'pulls',
    name: 'Pulls',
    body: 'A virtual dyno. Finds the full-throttle pulls in every open log, draws them over RPM, and estimates wheel power and torque from your car\'s weight. Overlay boost, AFR or timing below the curve.',
    image: {
      name: 'pulls',
      alt: 'UltraLog Pulls tool: three open logs, two with a pull, and the estimated wheel power and torque of one pull over RPM, with the car settings on the left.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'health',
    name: 'Health',
    body: 'Checks every log when it opens: lean under load, injector duty, fuel pressure, knock, coolant, battery voltage, sync errors and warning lamps. Each finding shows its worst value and steps you through its places.',
    image: {
      name: 'health',
      alt: 'UltraLog Health report for a Haltech log: three things to check (lean under load, low fuel pressure, the warning lamp), each with its worst value, places and a Show in the Log Viewer button, three notes, and the list of checks that found nothing.',
      width: 760,
      height: 448,
    },
  },
  {
    id: 'knock-map',
    name: 'Knock Map',
    body: 'Knock events over RPM × load: the knocks counted and the worst timing taken out per cell, across several logs. Per-cylinder channels read as one. Click a cell to step through its events on the chart.',
  },
]

export interface NewsItem {
  title: string
  body: string
}

// "What's New" in 4.2.0, from the release notes (UltraLog repo .github/release-notes/v4.2.0.md).
export const WHATS_NEW: NewsItem[] = [
  {
    title: 'A log opens ready to read',
    body: 'A log you open starts on the Overview view: engine speed, throttle, load and lambda, when the log has them. The start screen lists your recent files.',
  },
  {
    title: 'Tools in three groups',
    body: 'View, Check and Tune. The same nine tools on the same keys, and the ? key lists every shortcut for your platform.',
  },
  {
    title: 'One channel list',
    body: 'Search, favourites and computed channels in one list at the top of the Channels panel. Enter adds the first match.',
  },
  {
    title: 'Follow',
    body: 'The view goes with the cursor in playback, scrubbing and jumps. Pan away and it pauses. One button brings it back.',
  },
  {
    title: 'Chart toolbar and plot menu',
    body: 'Select a range without Shift, zoom, fit. Right-click a plot to add a marker, set a range or open the Frequency view.',
  },
  {
    title: 'Undo',
    body: 'Cmd/Ctrl+Z brings back a deleted plot, the view before a layout or starter view, a deleted formula template and more.',
  },
  {
    title: 'Messages that stay',
    body: 'Messages queue. An error stays until you close it or newer messages replace it. A disabled button says why, and a failed load keeps a card with the reason and Retry.',
  },
  {
    title: 'Show in log',
    body: 'Select a Histogram or Scatter Plot cell and step through the places where the log was in that cell.',
  },
  {
    title: 'Table tools in three steps',
    body: 'Channels, table and axes, run. A table keeps its axes when you add a log, and the Run button says what it will do.',
  },
  {
    title: 'Review bar',
    body: 'After Show in the Log Viewer from Health or Pulls, a bar names the finding, counts "3 of 31" and steps to the next place.',
  },
  {
    title: 'One picker, one Copy',
    body: 'One searchable channel picker in every tool, with suggested channels first. One Copy button per table that says where each copy goes.',
  },
  {
    title: 'Nothing removed',
    body: 'Every function is still there. If you used an older version, a What moved window opens once and shows where the controls went.',
  },
]

export const LINKS = {
  repo: 'https://github.com/ClassicMiniDIY/UltraLog',
  releases: 'https://github.com/ClassicMiniDIY/UltraLog/releases',
  wiki: 'https://github.com/ClassicMiniDIY/UltraLog/wiki',
  issues: 'https://github.com/ClassicMiniDIY/UltraLog/issues',
  newIssue: 'https://github.com/ClassicMiniDIY/UltraLog/issues/new/choose',
  discussions: 'https://github.com/ClassicMiniDIY/UltraLog/discussions',
  license: 'https://github.com/ClassicMiniDIY/UltraLog/blob/main/LICENSE.md',
  exampleLogs: 'https://github.com/ClassicMiniDIY/UltraLog/tree/main/exampleLogs',
} as const
