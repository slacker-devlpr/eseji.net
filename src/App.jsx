import { useReducer } from 'react';
import { flowReducer, initialFlow } from './flow/flowReducer';
import HumanVerification from './components/HumanVerification';
import MethodSelection from './components/MethodSelection';
import OwnTopic from './components/OwnTopic';
import GeneratedTopic from './components/GeneratedTopic';
import LengthSelector from './components/LengthSelector';
import TimerSelector from './components/TimerSelector';
import TaskPreview from './components/TaskPreview';
import WritingScreen from './components/WritingScreen';
import EssaySubmission from './components/EssaySubmission';

export default function App() {
  const [flow, dispatch] = useReducer(flowReducer, initialFlow);

  const goBack = () => dispatch({ type: 'GO_BACK' });

  switch (flow.step) {
    case 'verify':
      return (
        <HumanVerification
          onVerified={(token) => dispatch({ type: 'VERIFIED', token })}
        />
      );

    case 'method':
      return (
        <MethodSelection
          onSelect={(mode) => dispatch({ type: 'SELECT_MODE', mode })}
        />
      );

    case 'own-topic':
      return (
        <OwnTopic
          value={flow.topic}
          onChange={(topic) => dispatch({ type: 'SET_OWN_TOPIC', topic })}
          onBack={goBack}
          onNext={() => dispatch({ type: 'GO_LENGTH' })}
        />
      );

    case 'generated-topic':
      return (
        <GeneratedTopic
          topic={flow.topic}
          instructions={flow.instructions}
          instructionsIncluded={flow.instructionsIncluded}
          token={flow.turnstileToken}
          dispatch={dispatch}
          onBack={goBack}
          onNext={() => dispatch({ type: 'GO_LENGTH' })}
        />
      );

    case 'length':
      return (
        <LengthSelector
          initialLength={flow.length}
          onBack={goBack}
          onNext={(length) => dispatch({ type: 'SET_LENGTH', length })}
        />
      );

    case 'timer':
      return (
        <TimerSelector
          initialEnabled={flow.timerEnabled}
          initialMinutes={flow.timerMinutes}
          onBack={goBack}
          onNext={(enabled, minutes) =>
            dispatch({ type: 'SET_TIMER', enabled, minutes })
          }
        />
      );

    case 'preview':
      return (
        <TaskPreview
          flow={flow}
          onBack={goBack}
          onStart={() => dispatch({ type: 'START_WRITING' })}
        />
      );

    case 'writing':
      return (
        <WritingScreen
          flow={flow}
          onEndEarly={() => dispatch({ type: 'GO_SUBMIT' })}
        />
      );

    case 'submit':
      return (
        <EssaySubmission
          topic={flow.topic}
          length={flow.length}
          onReset={() => dispatch({ type: 'RESET' })}
        />
      );

    default:
      return null;
  }
}
