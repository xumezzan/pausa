import { Route, Routes, useLocation } from "react-router-dom";
import { useAppStore } from "./store/store";
import { BottomNavigation } from "./components/BottomNavigation";
import { SoftNotification } from "./components/SoftNotification";
import { CheckInModal } from "./components/CheckInModal";
import { Onboarding } from "./screens/Onboarding";
import { Today } from "./screens/Today";
import { PausaHub } from "./screens/PausaHub";
import { CoupleScreen } from "./screens/CoupleScreen";
import { ProgressScreen } from "./screens/ProgressScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { StatusPicker } from "./screens/StatusPicker";
import { BothDrawn } from "./screens/BothDrawn";
import { SOSFlow } from "./screens/SOSFlow";
import { NeedPause } from "./screens/NeedPause";
import { SupportScreen } from "./screens/SupportScreen";
import { CalmIntimacy } from "./screens/CalmIntimacy";
import { BoundariesScreen } from "./screens/BoundariesScreen";
import { DistractScreen } from "./screens/DistractScreen";
import { InviteScreen } from "./screens/InviteScreen";

/** Нижняя навигация видна только на 5 основных вкладках. */
const TAB_PATHS = ["/", "/pausa", "/couple", "/progress", "/settings"];

export default function App() {
  const onboarded = useAppStore((s) => s.onboarded);
  const location = useLocation();

  if (!onboarded) {
    return (
      <>
        <Onboarding />
        <SoftNotification />
      </>
    );
  }

  const showNav = TAB_PATHS.includes(location.pathname);

  return (
    <>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/pausa" element={<PausaHub />} />
        <Route path="/couple" element={<CoupleScreen />} />
        <Route path="/progress" element={<ProgressScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="/status" element={<StatusPicker />} />
        <Route path="/both" element={<BothDrawn />} />
        <Route path="/sos" element={<SOSFlow />} />
        <Route path="/pause" element={<NeedPause />} />
        <Route path="/support" element={<SupportScreen />} />
        <Route path="/calm" element={<CalmIntimacy />} />
        <Route path="/boundaries" element={<BoundariesScreen />} />
        <Route path="/distract" element={<DistractScreen />} />
        <Route path="/invite" element={<InviteScreen />} />
        <Route path="*" element={<Today />} />
      </Routes>
      {showNav && <BottomNavigation />}
      <SoftNotification />
      <CheckInModal />
    </>
  );
}
