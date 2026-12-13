export type VisualizerType =
  | 'ownership'
  | 'borrowing'
  | 'stack-heap'
  | 'lifetime'
  | 'concurrency';

export interface VisualizationStep {
  id: string;
  lineNumber: number;
  description: string;
  code: string;
  state: VisualizationState;
}

export interface VisualizationState {
  stack: StackFrame[];
  heap: HeapAllocation[];
  ownership: OwnershipRelation[];
  borrows: BorrowRelation[];
  lifetimes: LifetimeRelation[];
  threads?: ThreadState[];
}

export interface StackFrame {
  id: string;
  name: string;
  variables: StackVariable[];
  address: string;
}

export interface StackVariable {
  name: string;
  type: string;
  value: string;
  address: string;
  isReference?: boolean;
  pointsTo?: string;
  isValid: boolean;
  isOwner?: boolean;
}

export interface HeapAllocation {
  id: string;
  type: string;
  value: string;
  address: string;
  owner: string;
  capacity?: number;
  length?: number;
  isDropped: boolean;
}

export interface OwnershipRelation {
  from: string;
  to: string;
  type: 'move' | 'copy' | 'clone';
  step: number;
}

export interface BorrowRelation {
  id: string;
  variable: string;
  reference: string;
  type: 'mutable' | 'immutable';
  startStep: number;
  endStep: number;
  isActive: boolean;
}

export interface LifetimeRelation {
  id: string;
  name: string;
  startStep: number;
  endStep: number;
  variables: string[];
}

export interface ThreadState {
  id: string;
  name: string;
  status: 'running' | 'waiting' | 'blocked' | 'finished';
  currentLine?: number;
  stack: StackFrame[];
  locks: LockState[];
  channels: ChannelState[];
}

export interface LockState {
  mutexId: string;
  heldBy: string;
  waitingThreads: string[];
}

export interface ChannelState {
  id: string;
  sender: string;
  receiver: string;
  messages: ChannelMessage[];
}

export interface ChannelMessage {
  id: string;
  value: string;
  sentAt: number;
  receivedAt?: number;
}

export interface VisualizerConfig {
  type: VisualizerType;
  code: string;
  steps: VisualizationStep[];
  initialState: VisualizationState;
  playbackSpeed: number;
  autoPlay: boolean;
  showCode: boolean;
  showMemory: boolean;
  showTimeline: boolean;
}

export interface VisualizerProps {
  config: VisualizerConfig;
  onStepChange?: (step: number) => void;
  onPlaybackComplete?: () => void;
}