// React Three Fiber JSX intrinsic elements for TypeScript's react-jsx mode:
// fiber v8 augments the legacy global JSX namespace, which current TS ignores
// in favor of React.JSX — bridge ThreeElements into React's JSX namespace.
import type {ThreeElements} from '@react-three/fiber';
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
export {};
