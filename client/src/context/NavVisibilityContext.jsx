import { createContext, useContext } from 'react';
import { useMotionValue } from 'framer-motion';

// A single shared MotionValue (not React state) so a scroll-driven section
// like the full-screen video in WhyChooseUs can push its progress straight
// into the Navbar's animation without triggering re-renders on either side -
// the two stay perfectly in sync because they're reading the same value.
const NavVisibilityContext = createContext(null);

export function NavVisibilityProvider({ children }) {
  const videoProgress = useMotionValue(0);
  return (
    <NavVisibilityContext.Provider value={videoProgress}>
      {children}
    </NavVisibilityContext.Provider>
  );
}

export function useNavVisibilityProgress() {
  return useContext(NavVisibilityContext);
}
