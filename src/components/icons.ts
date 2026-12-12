/**
 * Every icon the site uses, by meaning: the only file that imports Phosphor. Code asks for
 * `<Icon name="chapters" />`, never for a Phosphor component, so swapping an icon (or the whole
 * library) happens here.
 *
 * Each icon is imported from its own file in Phosphor's SSR build, which needs no React context
 * and so works in Server and Client Components alike. Only these icons reach the bundle.
 */
import { ArrowDownIcon } from '@phosphor-icons/react/dist/ssr/ArrowDown';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr/ArrowLeft';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowsDownUpIcon } from '@phosphor-icons/react/dist/ssr/ArrowsDownUp';
import { GraphIcon } from '@phosphor-icons/react/dist/ssr/Graph';
import { HashIcon } from '@phosphor-icons/react/dist/ssr/Hash';
import { CubeIcon } from '@phosphor-icons/react/dist/ssr/Cube';
import { PaletteIcon } from '@phosphor-icons/react/dist/ssr/Palette';
import { PlantIcon } from '@phosphor-icons/react/dist/ssr/Plant';
import { PuzzlePieceIcon } from '@phosphor-icons/react/dist/ssr/PuzzlePiece';
import { WaveSineIcon } from '@phosphor-icons/react/dist/ssr/WaveSine';
import { StackIcon } from '@phosphor-icons/react/dist/ssr/Stack';
import { TreeStructureIcon } from '@phosphor-icons/react/dist/ssr/TreeStructure';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/ssr/ArrowCounterClockwise';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/ssr/ArrowUUpLeft';
import { BookOpenIcon } from '@phosphor-icons/react/dist/ssr/BookOpen';
import { BookmarkSimpleIcon } from '@phosphor-icons/react/dist/ssr/BookmarkSimple';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { ChartLineUpIcon } from '@phosphor-icons/react/dist/ssr/ChartLineUp';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/ssr/CheckCircle';
import { CodeIcon } from '@phosphor-icons/react/dist/ssr/Code';
import { CopyIcon } from '@phosphor-icons/react/dist/ssr/Copy';
import { KeyboardIcon } from '@phosphor-icons/react/dist/ssr/Keyboard';
import { LinkIcon } from '@phosphor-icons/react/dist/ssr/Link';
import { CornersInIcon } from '@phosphor-icons/react/dist/ssr/CornersIn';
import { CornersOutIcon } from '@phosphor-icons/react/dist/ssr/CornersOut';
import { DotsThreeIcon } from '@phosphor-icons/react/dist/ssr/DotsThree';
import { FlameIcon } from '@phosphor-icons/react/dist/ssr/Flame';
import { GearIcon } from '@phosphor-icons/react/dist/ssr/Gear';
import { GraduationCapIcon } from '@phosphor-icons/react/dist/ssr/GraduationCap';
import { LightbulbIcon } from '@phosphor-icons/react/dist/ssr/Lightbulb';
import { ListIcon } from '@phosphor-icons/react/dist/ssr/List';
import { ListNumbersIcon } from '@phosphor-icons/react/dist/ssr/ListNumbers';
import { MonitorIcon } from '@phosphor-icons/react/dist/ssr/Monitor';
import { MoonIcon } from '@phosphor-icons/react/dist/ssr/Moon';
import { PauseIcon } from '@phosphor-icons/react/dist/ssr/Pause';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr/Play';
import { ShuffleIcon } from '@phosphor-icons/react/dist/ssr/Shuffle';
import { SlidersHorizontalIcon } from '@phosphor-icons/react/dist/ssr/SlidersHorizontal';
import { SunIcon } from '@phosphor-icons/react/dist/ssr/Sun';
import { SwatchesIcon } from '@phosphor-icons/react/dist/ssr/Swatches';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';

export const ICONS = {
  // Navigation
  close: XIcon,
  /** The site's sections on a phone, where the top bar has no room for them. */
  menu: ListIcon,
  back: CaretLeftIcon,
  /** The players' Back link: to the page the learner came from. */
  'go-back': ArrowLeftIcon,
  /** Home's hint that the topics are further down. */
  down: ArrowDownIcon,
  /** A link that goes on to somewhere (Open this lesson). */
  go: ArrowRightIcon,
  // Topic categories, beside their headings on Home
  'cat-foundations': PlantIcon,
  'cat-linear': StackIcon,
  'cat-hashing': HashIcon,
  'cat-trees': TreeStructureIcon,
  'cat-graphs': GraphIcon,
  'cat-algorithms': ArrowsDownUpIcon,
  'cat-patterns': PuzzlePieceIcon,
  // Settings groups
  appearance: PaletteIcon,
  motion: WaveSineIcon,
  /** The narrow top bar's menu for everything that doesn't fit. */
  more: DotsThreeIcon,
  // Lesson player
  'step-back': CaretLeftIcon,
  'step-forward': CaretRightIcon,
  play: PlayIcon,
  pause: PauseIcon,
  chapters: ListNumbersIcon,
  code: CodeIcon,
  /** Show or hide the lesson's scrubber (progress bar). */
  timeline: SlidersHorizontalIcon,
  copy: CopyIcon,
  /** Copy a link to the step on screen. */
  link: LinkIcon,
  /** The keyboard shortcuts dialog. */
  shortcuts: KeyboardIcon,
  reference: BookOpenIcon,
  legend: SwatchesIcon,
  /** Zoom the canvas back out so the whole drawing fits (F-303). */
  fit: CornersInIcon,
  /** Full screen for the lesson (the browser's Fullscreen API). */
  fullscreen: CornersOutIcon,
  // Sandbox
  reset: ArrowCounterClockwiseIcon,
  undo: ArrowUUpLeftIcon,
  random: ShuffleIcon,
  // Tabs
  learn: BookOpenIcon,
  practice: GraduationCapIcon,
  sandbox: CubeIcon,
  progress: ChartLineUpIcon,
  settings: GearIcon,
  // Settings: theme
  'theme-system': MonitorIcon,
  'theme-light': SunIcon,
  'theme-dark': MoonIcon,
  // Status
  bookmark: BookmarkSimpleIcon,
  streak: FlameIcon,
  done: CheckIcon,
  /** A promise kept, in a round seal (Home's "Free forever"). */
  included: CheckCircleIcon,
  incorrect: XIcon,
  predict: LightbulbIcon,
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];
