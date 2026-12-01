'use client';

import { useState } from 'react';
import type { ProjectHighlight } from '@/lib/home-content';

export function AxProjectList({ projects }: { projects: ProjectHighlight[] }) {
  const [selected, setSelected] = useState('전체');
  const categories = [...new Set(projects.map(project => project.category))];
  const shown = selected === '전체' ? projects : projects.filter(project => project.category === selected);

  return <div className="ax-projects">
    <div className="ax-toolbar">
      <nav aria-label="AX 프로젝트 분야">
        {['전체', ...categories].map(category => <button
          key={category}
          type="button"
          aria-pressed={selected === category}
          aria-controls="ax-project-results"
          onClick={event => {
            setSelected(category);
            event.currentTarget.closest('.info-body')?.scrollTo({ top: 0 });
          }}
        >{category}<span>{category === '전체' ? projects.length : projects.filter(project => project.category === category).length}</span></button>)}
      </nav>
      <p className="ax-result-count" role="status">{shown.length}개 프로젝트·운영 과제</p>
    </div>
    <div id="ax-project-results">
      {categories.filter(category => selected === '전체' || selected === category).map(category => <section className="ax-project-group" key={category} aria-label={category}>
        <h2>{category}</h2>
        <ol>
          {shown.filter(project => project.category === category).map(project => <li key={project.title} value={projects.indexOf(project) + 1}>
            <span className="ax-project-number" aria-hidden="true">{String(projects.indexOf(project) + 1).padStart(2, '0')}</span>
            <div className="ax-project-heading"><h3>{project.title}</h3><p className="ax-project-status">{project.status}</p></div>
            <div className="ax-project-copy"><p>{project.summary}</p><p className="ax-contribution"><span>참여 범위</span>{project.contribution}</p></div>
          </li>)}
        </ol>
      </section>)}
    </div>
  </div>;
}
