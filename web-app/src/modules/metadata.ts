import type { BoardControlState } from '../types/lab';
import { AE101_EXPERIMENTS, AE101_INITIAL_STATE } from './ae101/ae101.data';
import { AE102_EXPERIMENTS, AE102_INITIAL_STATE } from './ae102/ae102.data';
import { AE104_EXPERIMENTS, AE104_INITIAL_STATE } from './ae104/ae104.data';
import { AE105_EXPERIMENTS, AE105_INITIAL_STATE } from './ae105/ae105.data';
import { AE106_EXPERIMENTS, AE106_INITIAL_STATE } from './ae106/ae106.data';
import { DM201_EXPERIMENTS, DM201_INITIAL_STATE } from './dm201/dm201.data';
import { DM203_EXPERIMENTS, DM203_INITIAL_STATE } from './dm203/dm203.data';
import { DM204_EXPERIMENTS, DM204_INITIAL_STATE } from './dm204/dm204.data';
import { DM205_EXPERIMENTS, DM205_INITIAL_STATE } from './dm205/dm205.data';
import { DM206_EXPERIMENTS, DM206_INITIAL_STATE } from './dm206/dm206.data';

export const DEFAULT_MODULE_ID = 'ae-101';

const MODULE_META: Record<
  string,
  { initialExperimentId: string; initialBoardState: BoardControlState }
> = {
  'ae-101': {
    initialExperimentId: AE101_EXPERIMENTS[0].id,
    initialBoardState: AE101_INITIAL_STATE,
  },
  'ae-102': {
    initialExperimentId: AE102_EXPERIMENTS[0].id,
    initialBoardState: AE102_INITIAL_STATE,
  },
  'ae-104': {
    initialExperimentId: AE104_EXPERIMENTS[0].id,
    initialBoardState: AE104_INITIAL_STATE,
  },
  'ae-105': {
    initialExperimentId: AE105_EXPERIMENTS[0].id,
    initialBoardState: AE105_INITIAL_STATE,
  },
  'ae-106': {
    initialExperimentId: AE106_EXPERIMENTS[0].id,
    initialBoardState: AE106_INITIAL_STATE,
  },
  'dm-201': {
    initialExperimentId: DM201_EXPERIMENTS[0].id,
    initialBoardState: DM201_INITIAL_STATE,
  },
  'dm-203': {
    initialExperimentId: DM203_EXPERIMENTS[0].id,
    initialBoardState: DM203_INITIAL_STATE,
  },
  'dm-204': {
    initialExperimentId: DM204_EXPERIMENTS[0].id,
    initialBoardState: DM204_INITIAL_STATE,
  },
  'dm-205': {
    initialExperimentId: DM205_EXPERIMENTS[0].id,
    initialBoardState: DM205_INITIAL_STATE,
  },
  'dm-206': {
    initialExperimentId: DM206_EXPERIMENTS[0].id,
    initialBoardState: DM206_INITIAL_STATE,
  },
};

export function getInitialExperimentId(moduleId: string): string {
  return (MODULE_META[moduleId] ?? MODULE_META[DEFAULT_MODULE_ID]).initialExperimentId;
}

export function getInitialBoardState(moduleId: string): BoardControlState {
  return (MODULE_META[moduleId] ?? MODULE_META[DEFAULT_MODULE_ID]).initialBoardState;
}
