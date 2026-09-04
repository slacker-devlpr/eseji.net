export const LENGTH_OPTIONS = [100, 200, 300, 400];
export const TIMER_OPTIONS = [15, 30, 45, 60];

export const initialFlow = {
  step: 'verify',
  mode: null, // 'own' | 'generated'
  topic: '',
  instructions: '',
  instructionsIncluded: false,
  length: 200,
  timerEnabled: false,
  timerMinutes: 30,
  turnstileToken: null,
};

// Vrne delež napredka (0–1) za korake nastavitve; za pisanje/oddajo vrne null.
export function stepProgress(step) {
  switch (step) {
    case 'verify':
      return 0;
    case 'method':
      return 1 / 6;
    case 'own-topic':
    case 'generated-topic':
      return 2 / 6;
    case 'length':
      return 3 / 6;
    case 'timer':
      return 4 / 6;
    case 'preview':
      return 5 / 6;
    default:
      return null; // writing, submit
  }
}

export function getBackStep(state) {
  switch (state.step) {
    case 'own-topic':
    case 'generated-topic':
      return 'method';
    case 'length':
      return state.mode === 'own' ? 'own-topic' : 'generated-topic';
    case 'timer':
      return 'length';
    case 'preview':
      return 'timer';
    default:
      return null;
  }
}

export function flowReducer(state, action) {
  switch (action.type) {
    case 'VERIFIED':
      return { ...state, step: 'method', turnstileToken: action.token || null };
    case 'SELECT_MODE':
      if (action.mode === 'own') {
        return { ...state, mode: 'own', step: 'own-topic' };
      }
      return { ...state, mode: 'generated', step: 'generated-topic' };
    case 'SET_OWN_TOPIC':
      return { ...state, topic: action.topic };
    case 'TOPIC_READY':
      return {
        ...state,
        topic: action.topic,
        instructions: action.instructions || '',
        instructionsIncluded: false,
      };
    case 'TOGGLE_INSTRUCTIONS':
      return { ...state, instructionsIncluded: !state.instructionsIncluded };
    case 'GO_LENGTH':
      return { ...state, step: 'length' };
    case 'SET_LENGTH':
      return { ...state, length: action.length, step: 'timer' };
    case 'SET_TIMER':
      return { ...state, timerEnabled: action.enabled, timerMinutes: action.minutes, step: 'preview' };
    case 'START_WRITING':
      return { ...state, step: 'writing' };
    case 'GO_SUBMIT':
      return { ...state, step: 'submit' };
    case 'GO_BACK': {
      const prev = getBackStep(state);
      return prev ? { ...state, step: prev } : state;
    }
    case 'RESET':
      return initialFlow;
    default:
      return state;
  }
}
