'use client';
import { useState } from 'react';
import type { GalleryData, Section } from '@/lib/exhibition/types';
import { AxProjectList } from './ax-project-list';

export function GalleryContent({section,data,projectIndex=0}:{section:Section;data:GalleryData;projectIndex?:number}){
  const [expanded,setExpanded]=useState<number|null>(null);
  if(section==='projects'){
    const project=data.projects[projectIndex];if(!project)return null;
    return <article className="project-text"><div className="content-index">{project.highlights?'BCAVE / AX & ENGINEERING':`PROJECT ${String(projectIndex+1).padStart(2,'0')}`}</div><h1>{project.title}</h1><p className="project-stack">{project.stack.join(' / ')}</p><p className="project-summary">{project.summary}</p>{project.highlights?<AxProjectList projects={project.highlights}/>: [{title:'배경',lines:project.why},{title:'문제',lines:project.challenge},{title:'구현',lines:project.toBe}].filter(group=>group.lines.length).map(group=><section className="project-chapter" key={group.title}><h2>{group.title}</h2><div>{group.lines.map((line,i)=><p key={i}>{line}</p>)}</div></section>)}</article>;
  }
  if(section==='about')return <article className="profile-text"><div className="content-index">ABOUT</div><h1>{data.about.name}</h1><p className="profile-role">{data.about.role}</p><dl className="profile-facts">{data.about.items.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.label.includes('깃허브')||item.label.includes('블로그')?<a href={`https://${item.value.replace(/^https?:\/\//,'')}`} target="_blank" rel="noreferrer">{item.value} ↗</a>:item.label.includes('이메일')?<a href={`mailto:${item.value}`}>{item.value}</a>:item.value}</dd></div>)}</dl><div className="profile-links"><a href="/api/resume" download>이력서 다운로드 ↗</a><a href="/archive">전체 이력 ↗</a></div></article>;
  if(section==='career')return <article className="experience-text"><div className="content-index">EXPERIENCE</div><h1>경력</h1>{[...data.career,...data.extra].map((item,i)=><section className="career-entry" key={i}><button onClick={()=>setExpanded(expanded===i?null:i)} aria-expanded={expanded===i}><span>{item.period}</span><h2>{item.title}</h2><b>{expanded===i?'−':'+'}</b></button>{expanded===i&&<div className="career-description">{item.items.map((line,n)=><p key={n}>{line}</p>)}</div>}</section>)}<h2 className="education-heading">교육</h2>{data.education.map((item,i)=><div key={i} className="education-row"><span>{item.period}</span><p>{item.title}</p></div>)}</article>;
  return <article className="stack-text"><div className="content-index">TECH STACK</div><h1>기술</h1>{data.stack.map(group=><section className="stack-row" key={group.order}><h2>{group.category}</h2><p>{group.items.join(' / ')}</p></section>)}</article>;
}
