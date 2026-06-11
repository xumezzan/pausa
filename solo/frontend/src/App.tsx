import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { BottomNavigation } from "./components/BottomNavigation";
import { SoftNotification } from "./components/SoftNotification";
import { SplashScreen } from "./components/SplashScreen";
import { useAppStore } from "./store/store";
import { Onboarding } from "./screens/Onboarding";
import { Home } from "./screens/Home";
import { SOSIntro } from "./screens/SOSIntro";
import { SOSRun } from "./screens/SOSRun";
import { DistractMe } from "./screens/DistractMe";
import { GamesHub } from "./screens/GamesHub";
import { GameScreen } from "./screens/GameScreen";
import { BreathingScreen } from "./screens/BreathingScreen";
import { TimerScreen } from "./screens/TimerScreen";
import { TasksScreen } from "./screens/TasksScreen";
import { MotivationScreen } from "./screens/MotivationScreen";
import { ProgressScreen } from "./screens/ProgressScreen";
import { SettingsScreen } from "./screens/SettingsScreen";

const TAB_PATHS = ["/", "/sos", "/games", "/progress", "/settings"];

export default function App() {
  const location = useLocation();
  const onboarded = useAppStore((s) => s.profile.onboarded);
  const showNav = TAB_PATHS.includes(location.pathname);
  const [splash, setSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <AnimatePresence>{splash && <SplashScreen key="splash" />}</AnimatePresence>

      {!splash && !onboarded && (
        <>
          <Onboarding />
          <SoftNotification />
        </>
      )}

      {!splash && onboarded && (
        <>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sos" element={<SOSIntro />} />
            <Route path="/sos/run" element={<SOSRun />} />
            <Route path="/games" element={<GamesHub />} />
            <Route path="/games/:id" element={<GameScreen />} />
            <Route path="/distract" element={<DistractMe />} />
            <Route path="/breathing" element={<BreathingScreen />} />
            <Route path="/timer" element={<TimerScreen />} />
            <Route path="/tasks" element={<TasksScreen />} />
            <Route path="/motivation" element={<MotivationScreen />} />
            <Route path="/progress" element={<ProgressScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="*" element={<Home />} />
          </Routes>
          {showNav && <BottomNavigation />}
          <SoftNotification />
        </>
      )}
    </>
  );
}
