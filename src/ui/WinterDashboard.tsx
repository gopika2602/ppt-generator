import { ArrowRight, Music2, Sparkles } from 'lucide-react';
import type { Project } from '../types';

type WinterDashboardProps = {
  name?: string;
  projects: Project[];
  onCreate: () => void;
  onSongs: () => void;
  onOpenSong: (project: Project) => void;
};

export default function WinterDashboard({ name, projects, onCreate, onSongs, onOpenSong }: WinterDashboardProps) {
  return <div className="winter-dashboard">
    <section className="winter-welcome">
      <div className="winter-edition"><span>❄</span> Winter Edition <span>❄</span></div>
      <div className="winter-copy">
        <div className="winter-cross" aria-hidden="true">✝</div>
        <div className="winter-kicker"><Sparkles size={14}/> A PEACEFUL PLACE TO PREPARE</div>
        <h1>Let every song<br/>become a moment of <em>worship.</em></h1>
        <div className="winter-divider"><i/><span>✦</span><i/></div>
        <p>Beautiful worship presentations, created with care.</p>
        <button className="winter-create" onClick={onCreate}><Sparkles size={18}/> Create a presentation <ArrowRight size={19}/></button>
        <div className="winter-mantra">♡ &nbsp; Made for worship. Made with peace.</div>
      </div>
    </section>
    <section className="winter-workspace" aria-label="Worship workspace shortcuts">
      <div className="winter-workspace-head"><h2><Sparkles size={20}/> Your worship workspace{name ? `, ${name.split(' ')[0]}` : ''}</h2><button onClick={onCreate}>Start creating beautiful slides <ArrowRight size={17}/></button></div>
      <div className="winter-cards">
        <button className="winter-card winter-create-card" onClick={onCreate}>
          <span className="winter-card-art"><Music2 size={70}/><i>♫</i></span>
          <span className="winter-card-copy"><b>Create Presentation</b><small>Turn lyrics into slides.</small></span><span className="winter-card-arrow"><ArrowRight size={22}/></span>
        </button>
        <button className="winter-card winter-songs-card" onClick={onSongs}>
          <span className="winter-card-art"><span className="winter-bible">✧</span></span>
          <span className="winter-card-copy"><b>My Songs</b><small>{projects.length ? `${projects.length} saved worship ${projects.length === 1 ? 'song' : 'songs'}.` : 'Your saved worship songs.'}</small></span><span className="winter-card-arrow"><ArrowRight size={22}/></span>
        </button>
      </div>
      {projects.length > 0 && <div className="winter-recent"><span>RECENTLY OPENED</span>{projects.slice(0, 2).map(project => <button key={project.id} onClick={() => onOpenSong(project)}>{project.title} <ArrowRight size={13}/></button>)}</div>}
    </section>
    <div className="winter-signoff">Worship with Peace <span>♥</span></div>
  </div>;
}
