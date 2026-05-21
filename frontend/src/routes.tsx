import { Route, Routes } from "react-router-dom";

import { AllPolls } from "./pages/AllPolls";
import { EditResponse } from "./pages/EditResponse";
import { Home } from "./pages/Home";
import { NewPoll } from "./pages/NewPoll";
import { Poll } from "./pages/Poll";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/all" element={<AllPolls />} />
      <Route path="/new" element={<NewPoll />} />
      <Route path="/p/:slug" element={<Poll view="entry" />} />
      <Route path="/p/:slug/respond" element={<Poll view="respond" />} />
      <Route path="/p/:slug/results" element={<Poll view="results" />} />
      <Route path="/p/:slug/edit/:responseId" element={<EditResponse />} />
    </Routes>
  );
}
