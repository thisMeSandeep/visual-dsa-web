/**
 * Zod schemas for all topic content (ARCHITECTURE §4.3). Every content file is checked against
 * these by `bun run validate:content` and by the content tests, so broken content fails before
 * it reaches a learner.
 */
import { z } from 'zod';

import { RENDERER_IDS } from '@/engine/core/renderer';

/* ------------------------------------------------------------------------------------------------
 * Shared pieces
 * ---------------------------------------------------------------------------------------------- */

/** kebab-case ids: topics, chapters, questions, tabs. */
export const IdSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use a kebab-case id, e.g. "hash-function"');

const TextSchema = z.string().trim().min(1, 'Must not be empty');

/** Topic categories (ALGORITHM-CATALOG §1). Each has its own glyph colour in the UI. */
export const TOPIC_CATEGORIES = [
  'foundations',
  'linear',
  'hashing',
  'trees',
  'graphs',
  'algorithms',
  'patterns',
] as const;
export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];

/** The categories on Home's learning path. Interview patterns has a page of its own (/patterns). */
export const PATH_CATEGORIES: readonly TopicCategory[] = TOPIC_CATEGORIES.filter(
  (category) => category !== 'patterns',
);

/** Where each category's topics are listed: its part of Home's path, or its own page. */
export const CATEGORY_HREFS: Record<TopicCategory, string> = {
  foundations: '/#category-foundations',
  linear: '/#category-linear',
  hashing: '/#category-hashing',
  trees: '/#category-trees',
  graphs: '/#category-graphs',
  algorithms: '/#category-algorithms',
  patterns: '/patterns',
};

/** The patterns cheat sheet's page, under the patterns' own. */
export const CHEAT_SHEET_HREF = '/patterns/cheat-sheet';

/** How each category is named on screen (Home section headers, Topic overline). */
export const CATEGORY_LABELS: Record<TopicCategory, string> = {
  foundations: 'Foundations',
  linear: 'Linear structures',
  hashing: 'Hashing',
  trees: 'Trees',
  graphs: 'Graphs',
  algorithms: 'Algorithms',
  patterns: 'Interview patterns',
};

/** One line under each category on Home's learning path: what the step covers. */
export const CATEGORY_BLURBS: Record<TopicCategory, string> = {
  foundations:
    'Start here: how to measure what an algorithm costs, and how a function can call itself.',
  linear: 'Data in a row: arrays, linked lists, stacks and queues.',
  hashing: 'Find anything in about one step, by turning each key into a position.',
  trees: 'Data that branches: traversals, search trees, heaps and staying balanced.',
  graphs: 'Points and links: walk them, put them in order, find the shortest route.',
  algorithms: 'Searching and sorting, and building big answers from smaller ones.',
  patterns:
    'The shapes most interview problems take, and the clues in a problem that point to each.',
};

export const PRIORITIES = ['P0', 'P1', 'P2'] as const;

/** True when every item's `id` is different. */
const hasUniqueIds = (items: readonly { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

/* ------------------------------------------------------------------------------------------------
 * Topic meta: everything the Home and Topic screens need, without loading the lesson.
 * ---------------------------------------------------------------------------------------------- */

export const ChapterSchema = z.strictObject({
  id: IdSchema,
  title: TextSchema,
});

export const ComplexityStatSchema = z.strictObject({
  /** e.g. "Search" */
  label: TextSchema,
  /** e.g. "O(1)" */
  value: TextSchema,
});

export const TopicMetaSchema = z.strictObject({
  id: IdSchema,
  title: TextSchema,
  /** One sentence for the Topic screen. */
  summary: TextSchema,
  category: z.enum(TOPIC_CATEGORIES),
  priority: z.enum(PRIORITIES),
  /** The topic's main visualisation renderer. */
  renderer: z.enum(RENDERER_IDS),
  /** Name of the topic glyph drawn on Home (src/components/topic-glyph/glyphs.ts). */
  glyph: IdSchema,
  chapters: z
    .array(ChapterSchema)
    .min(1)
    .refine(hasUniqueIds, 'Chapter ids must be unique within a topic'),
  /** The stat strip on the Topic screen. */
  complexity: z.array(ComplexityStatSchema).min(1),
});

export type TopicMeta = z.infer<typeof TopicMetaSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;

/* ------------------------------------------------------------------------------------------------
 * Lesson recipe: the steps a lesson is compiled from (engine/lesson/compile.ts). The engine
 * declares the same shape as RecipeSegment; content/registry.ts checks the two still match.
 * ---------------------------------------------------------------------------------------------- */

const StepIndexSchema = z.string().regex(/^\d+$/, 'Caption keys are step numbers');

export const LessonSegmentSchema = z.discriminatedUnion('kind', [
  /** Starts a chapter; every following step belongs to it. */
  z.strictObject({ kind: z.literal('chapter'), chapterId: IdSchema }),
  /** Creates (or resets) a structure, e.g. an empty stack of capacity 4. Adds no steps. */
  z.strictObject({
    kind: z.literal('setup'),
    /** e.g. "stack". The compiler checks the structure exists and the input fits it. */
    structure: IdSchema,
    input: z.unknown().optional(),
  }),
  /** Runs a real engine operation on the structure set up earlier and adds its steps. */
  z.strictObject({
    kind: z.literal('trace'),
    /** e.g. "hash-table.put" */
    operation: z.string().regex(/^[a-z0-9-]+\.[a-zA-Z]+$/, 'Use "<structure>.<operation>"'),
    input: z.unknown().optional(),
    /** Authored captions that replace the engine's, keyed by step number within the trace. */
    captions: z.record(StepIndexSchema, TextSchema).optional(),
  }),
  /** A hand-built analogy scene (browser back button, phone book). */
  z.strictObject({
    kind: z.literal('scene'),
    sceneId: IdSchema,
    steps: z.array(z.strictObject({ caption: TextSchema })).min(1),
  }),
  /** A caption over the current scene. */
  z.strictObject({ kind: z.literal('say'), caption: TextSchema }),
  /** The learner has to act before the lesson continues (F-208). */
  z.strictObject({
    kind: z.literal('interactive'),
    prompt: TextSchema,
    expect: z.unknown().optional(),
  }),
  /** An inline predict-the-next-step question (F-702). */
  z.strictObject({ kind: z.literal('predict'), questionId: IdSchema }),
]);

export const LessonRecipeSchema = z
  .strictObject({
    topicId: IdSchema,
    segments: z.array(LessonSegmentSchema).min(1),
  })
  .refine(
    (recipe) => recipe.segments[0]?.kind === 'chapter',
    'A lesson must start with a chapter segment',
  );

export type LessonSegment = z.infer<typeof LessonSegmentSchema>;
export type LessonRecipe = z.infer<typeof LessonRecipeSchema>;

/* ------------------------------------------------------------------------------------------------
 * Sandbox (F-601–F-606): which structure Play mode drives, its operations, presets and stats.
 * ---------------------------------------------------------------------------------------------- */

/**
 * What an operation asks for. 'value' is a number typed in or picked at random; 'index' is a
 * position such as 2 (array get and removeAt); 'index-value' is both (array set and insert);
 * 'target-value' is the node to insert next to and a value (list insertAfter and insertBefore);
 * 'key' is a hash-table key such as Sid (get, remove) and 'key-value' a key and a value (put);
 * 'expression' is a short line of text such as `((5+3)+1)` (the bracket checker), which presets
 * can fill in; 'values' is a list of numbers such as `5 3 8 1` (a sort's array), also filled in by
 * presets; 'slider' is one number set with a slider (Big O's n), described by `range`.
 * 'node' is a graph node to start from, such as A (BFS, DFS, neighbours), and 'node-node' a node
 * to start from and one to reach (a shortest path). 'words' is two words such as `STONE LONGEST`
 * (the longest common subsequence), filled in by presets. A tool's operations use one kind of key:
 * index, target, key or node.
 */
export const SANDBOX_INPUTS = [
  'value',
  'index',
  'index-value',
  'target-value',
  'key',
  'key-value',
  'expression',
  'values',
  'slider',
  'node',
  'node-node',
  'words',
  /** Numbers and a value, e.g. hash map pair sum's numbers and target. */
  'values-value',
  /** One word, e.g. first unique character. */
  'word',
  /** Numbers that may be negative, e.g. prefix sums. */
  'signed-values',
  /** Signed numbers and a range of indices, e.g. prefix sums' range sum. */
  'signed-values-range',
  /** Signed numbers and a value, e.g. counting subarrays that sum to k. */
  'signed-values-value',
  /** Numbers for a list, and an optional index its last node loops back to. */
  'values-loop',
  /** Numbers and a range of indices, e.g. the part of a list to reverse. */
  'values-range',
  /** Numbers to sort and rotate, and a value to search for (a rotated sorted array). */
  'values-rotation-value',
  /** Weights to ship and the days allowed (binary search on the answer). */
  'weights-days',
  /** Numbers whose Random button makes repeats, e.g. the k most frequent. */
  'repeated-values',
  /** A sum to look for, which may be bigger than any one value (path sum's target). */
  'target-sum',
  /** The values of two nodes in a tree (lowest common ancestor's p and q). */
  'two-values',
  /** Intervals such as `3-5, 1-4, 8-10` (merge intervals). */
  'intervals',
  /** Intervals, and one more to insert. */
  'intervals-interval',
  /** A few different letters, or none, e.g. the ones to make subsets of. */
  'letters',
  /** A few different numbers and a sum to make from them (combinations that sum to a target). */
  'numbers-target',
  /** One item by its letter, or two, in a union-find. */
  'item',
  'item-item',
] as const;

/** One sandbox tool: a structure to play with, e.g. the stack, or the bracket checker. */
export const SandboxSchema = z.strictObject({
  topicId: IdSchema,
  /** Tool id and name, shown as a switch when a topic has more than one tool. */
  id: IdSchema,
  label: TextSchema,
  /** A structure from engine/lesson/structures.ts (STRUCTURES), e.g. "stack". */
  structure: IdSchema,
  /** In button order; the first is the primary action. */
  operations: z
    .array(
      z
        .strictObject({
          /** The structure's operation, e.g. "push". */
          id: z.string().regex(/^[a-zA-Z]+$/, 'Use the operation name, e.g. "push"'),
          label: TextSchema,
          input: z.enum(SANDBOX_INPUTS).optional(),
          /** Fields a slider also reads when it moves, e.g. the numbers to reverse in groups of k. */
          fields: z.enum(SANDBOX_INPUTS).optional(),
          /** A slider's input field, its ends, and whether it moves linearly or on a log scale. */
          range: z
            .strictObject({
              param: IdSchema,
              min: z.number().int(),
              max: z.number().int(),
              scale: z.enum(['linear', 'log']),
            })
            .refine((range) => range.min < range.max, 'min must be below max')
            .refine(
              (range) => range.scale === 'linear' || range.min > 0,
              'A log scale must start above 0',
            )
            .optional(),
        })
        .refine(
          (operation) => (operation.input === 'slider') === (operation.range !== undefined),
          'A slider needs a range, and only a slider has one',
        )
        .refine(
          (operation) => operation.fields === undefined || operation.input === 'slider',
          'Only a slider reads fields this way; give other operations an input',
        ),
    )
    .min(1)
    .refine(hasUniqueIds, 'Operation ids must be unique'),
  /** Starting states. The first is where the sandbox opens. */
  presets: z
    .array(
      z.strictObject({
        id: IdSchema,
        label: TextSchema,
        /** Setup input for the structure, as in a lesson's setup segment. */
        input: z.unknown().optional(),
        /** Shown as the caption when the preset loads: what to try. */
        hint: TextSchema,
      }),
    )
    .min(1)
    .refine(hasUniqueIds, 'Preset ids must be unique'),
  /** The stat strip: values read from the scene's meta, e.g. size and capacity. */
  stats: z.array(z.strictObject({ label: TextSchema, key: z.string() })).min(1),
  /**
   * The canvas is an editor (F-604). With `settings`, a graph's: tap to add nodes, tap two to join
   * them, and `true` adds switches for one-way edges and weights. Only for the `graph` structure.
   * With `brushes`, a grid's: tap a cell to make it a wall, the start or the goal, whichever is
   * picked (the first to begin with). Only for a structure with a `paint` operation.
   */
  editor: z
    .union([
      z.strictObject({ settings: z.boolean() }),
      z.strictObject({ brushes: z.array(z.enum(['wall', 'start', 'goal'])).min(1) }),
    ])
    .optional(),
});

export type SandboxConfig = z.infer<typeof SandboxSchema>;

/** A topic's Play mode: one or more tools, the first opening by default. */
export const SandboxToolsSchema = z
  .array(SandboxSchema)
  .min(1)
  .refine(hasUniqueIds, 'Tool ids must be unique within a topic');

/* ------------------------------------------------------------------------------------------------
 * Quiz (F-701, F-702, F-704)
 * ---------------------------------------------------------------------------------------------- */

const OptionSchema = z.strictObject({ id: IdSchema, text: TextSchema });

const questionBase = {
  id: IdSchema,
  prompt: TextSchema,
  /** Shown after answering: why the answer is right (F-705). */
  explanation: TextSchema,
  /**
   * The topic whose lesson "See in lesson" opens, when it isn't the quiz's own: every question in
   * a practice set (Spot the pattern) names one. Validation checks the topic exists.
   */
  topicId: IdSchema.optional(),
  /** Chapter to revisit, linked from the feedback panel ("See in lesson"). */
  chapterId: IdSchema.optional(),
  /** A short mono block shown under the question, e.g. "bottom → top: 7 4 2". */
  context: TextSchema.optional(),
};

const withOptions = {
  options: z.array(OptionSchema).min(2).refine(hasUniqueIds, 'Option ids must be unique'),
  /** The id of the correct option. */
  answer: IdSchema,
};

const answerIsAnOption = (question: { options: { id: string }[]; answer: string }) =>
  question.options.some((option) => option.id === question.answer);

export const QuestionSchema = z
  .discriminatedUnion('kind', [
    z.strictObject({ ...questionBase, kind: z.literal('multiple-choice'), ...withOptions }),
    z.strictObject({ ...questionBase, kind: z.literal('complexity'), ...withOptions }),
    z.strictObject({ ...questionBase, kind: z.literal('true-false'), answer: z.boolean() }),
    z.strictObject({
      ...questionBase,
      kind: z.literal('predict'),
      operation: z.string(),
      input: z.unknown(),
      /** The step the player pauses on before asking. */
      step: z.number().int().nonnegative(),
      ...withOptions,
    }),
  ])
  .refine(
    (question) => question.kind === 'true-false' || answerIsAnOption(question),
    'The answer must be one of the option ids',
  );

export const QuizSchema = z.strictObject({
  topicId: IdSchema,
  questions: z.array(QuestionSchema).min(1).refine(hasUniqueIds, 'Question ids must be unique'),
});

export type Question = z.infer<typeof QuestionSchema>;
export type Quiz = z.infer<typeof QuizSchema>;

/**
 * A practice set (PT-10): a quiz that isn't one topic's, such as Spot the pattern, which mixes
 * problems from every pattern. It has a route and a Practice card of its own. Each question names
 * the topic and chapter "See in lesson" opens (checked by validatePracticeSets).
 */
export const PracticeSetSchema = z.strictObject({
  /** Its URL (/practice/<id>), share image and saved score. Never a topic's id. */
  id: IdSchema,
  title: TextSchema,
  /** One line on its card and in its metadata: what the set asks. */
  summary: TextSchema,
  questions: z.array(QuestionSchema).min(1).refine(hasUniqueIds, 'Question ids must be unique'),
});

export type PracticeSet = z.infer<typeof PracticeSetSchema>;

/* ------------------------------------------------------------------------------------------------
 * Patterns cheat sheet (PT-11)
 * ---------------------------------------------------------------------------------------------- */

/**
 * The cheat sheet (/patterns/cheat-sheet): clue → pattern → typical cost, grouped by what the problem hands
 * you. The pattern's name and link come from its topic, so a row can't name a topic that
 * doesn't exist (validateCheatSheet).
 */
export const CheatSheetSchema = z
  .array(
    z.strictObject({
      id: IdSchema,
      /** What the input is, e.g. "Arrays and numbers". */
      title: TextSchema,
      rows: z
        .array(
          z.strictObject({
            /** The words in a problem that point to the pattern. May mark terms in **bold**. */
            clue: TextSchema,
            topicId: IdSchema,
            /** The usual time cost, e.g. "O(n)". */
            cost: TextSchema,
          }),
        )
        .min(1),
    }),
  )
  .min(1)
  .refine(hasUniqueIds, 'Group ids must be unique');

export type CheatSheet = z.infer<typeof CheatSheetSchema>;

/* ------------------------------------------------------------------------------------------------
 * Reference sheet (F-801 – F-803)
 * ---------------------------------------------------------------------------------------------- */

/**
 * What a reference tab is made of. Text and bullets may mark key terms in **bold**; table cells
 * that are complexities (O(n)) or numbers are set in mono.
 */
export const ReferenceBlockSchema = z.discriminatedUnion('kind', [
  /** A small heading inside a tab, e.g. "Use it for". */
  z.strictObject({ kind: z.literal('heading'), text: TextSchema }),
  z.strictObject({ kind: z.literal('text'), text: TextSchema }),
  z.strictObject({ kind: z.literal('bullets'), items: z.array(TextSchema).min(1) }),
  z
    .strictObject({
      kind: z.literal('table'),
      columns: z.array(TextSchema).min(1),
      rows: z.array(z.array(TextSchema)).min(1),
    })
    .refine(
      (table) => table.rows.every((row) => row.length === table.columns.length),
      'Every table row needs one cell per column',
    ),
]);

export const ReferenceSchema = z.strictObject({
  topicId: IdSchema,
  tabs: z
    .array(
      z.strictObject({
        id: IdSchema,
        title: TextSchema,
        blocks: z.array(ReferenceBlockSchema).min(1),
      }),
    )
    .min(1)
    .refine(hasUniqueIds, 'Tab ids must be unique'),
});

export type Reference = z.infer<typeof ReferenceSchema>;
