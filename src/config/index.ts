import { analytics } from './analytics';
import { app } from './app';
import { bigO } from './big-o';
import { code } from './code';
import { dynamicProgramming } from './dynamic-programming';
import { engine } from './engine';
import { features } from './features';
import { graph } from './graph';
import { home } from './home';
import { motion } from './motion';
import { patterns } from './patterns';
import { player } from './player';
import { practice } from './practice';
import { pwa } from './pwa';
import { recursion } from './recursion';
import { sandbox } from './sandbox';
import { settings } from './settings';
import { shortcuts } from './shortcuts';
import { site } from './site';
import { storage } from './storage';
import { structures } from './structures';

/**
 * Every tunable constant in the app. Change values in the files of this folder,
 * never inline in code (CLAUDE.md, rule 6).
 */
export const config = Object.freeze({
  analytics,
  app,
  bigO,
  code,
  dynamicProgramming,
  engine,
  features,
  graph,
  home,
  motion,
  patterns,
  player,
  practice,
  pwa,
  recursion,
  sandbox,
  settings,
  shortcuts,
  site,
  storage,
  structures,
});

export type Config = typeof config;
export type { CodeLanguage } from './app';
export type { AccentChoice, ReducedMotionChoice, ThemeChoice } from './settings';
