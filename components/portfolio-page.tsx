import { Exhibition } from '@/components/exhibition';
import { getProjectStories, getAboutProfile, getCareerBlocks, getStackGroups, getEducationBlocks, getEtcCareerBlocks } from '@/lib/home-content';
import type { View } from '@/lib/exhibition/types';
export async function PortfolioPage({view='explore',project=0,info=false}:{view?:View;project?:number;info?:boolean}){
  const [projects,about,career,stack,education,extra]=await Promise.all([getProjectStories(),getAboutProfile(),getCareerBlocks(),getStackGroups(),getEducationBlocks(),getEtcCareerBlocks()]);
  return <Exhibition projects={projects} about={about} career={career} stack={stack} education={education} extra={extra} initialView={view} initialProject={Number.isFinite(project)?Math.max(0,Math.min(projects.length-1,Math.trunc(project))):0} initialInfo={info}/>;
}
