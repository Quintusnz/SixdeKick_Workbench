import { EventEmitter } from 'events';
import { ActivityEvent } from '@/models/activity';

const emitter = new EventEmitter();
emitter.setMaxListeners(100);

const EVENT_NAME = 'activity';

export type ActivityListener = (event: ActivityEvent) => void;

export function emitActivity(event: ActivityEvent): void {
  emitter.emit(EVENT_NAME, event);
}

export function subscribeToActivities(listener: ActivityListener): () => void {
  emitter.on(EVENT_NAME, listener);
  return () => emitter.off(EVENT_NAME, listener);
}
