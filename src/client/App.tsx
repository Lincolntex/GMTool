import { Link, Route, Routes } from 'react-router-dom';
import { SrdAttribution } from './components/SrdAttribution';
import { CampaignBuilderPage } from './pages/CampaignBuilderPage';
import { CharacterCreatorPage } from './pages/CharacterCreatorPage';
import { CharacterSelectorPage } from './pages/CharacterSelectorPage';
import { GmPage } from './pages/GmPage';
import { GmSessionPage } from './pages/GmSessionPage';
import { JoinPage } from './pages/JoinPage';
import { PopoutDrawerPage } from './pages/PopoutDrawerPage';
import { SessionPage } from './pages/SessionPage';

function LandingPage() {
  return (
    <main className="landing landing-home">
      <div className="landing-card landing-card-centered">
        <h1 className="landing-title">
          WAYSTONE <span>VTT</span>
        </h1>
        <p className="landing-subtitle">Your next adventure begins here</p>
        <Link className="button primary landing-button" to="/gm">
          Set a Scene
        </Link>
      </div>
      <SrdAttribution className="srd-attribution-landing" />
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="landing">
      <div className="landing-card">
        <span className="eyebrow">Not found</span>
        <h1>That page does not exist.</h1>
        <Link className="button primary" to="/">
          Return home
        </Link>
      </div>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/gm" element={<GmPage />} />
      <Route path="/gm/campaigns/new" element={<CampaignBuilderPage />} />
      <Route path="/gm/campaigns/:campaignId/edit" element={<CampaignBuilderPage />} />
      <Route path="/gm/session" element={<GmSessionPage />} />
      <Route path="/join/:roomId" element={<JoinPage />} />
      <Route
        path="/session/:roomId/characters/new"
        element={<CharacterCreatorPage />}
      />
      <Route
        path="/session/:roomId/characters"
        element={<CharacterSelectorPage />}
      />
      <Route
        path="/session/:roomId/popout/:drawer"
        element={<PopoutDrawerPage />}
      />
      <Route path="/session/:roomId" element={<SessionPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
