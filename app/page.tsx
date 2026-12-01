import { PortfolioPage } from '@/components/portfolio-page';
import { buildMetadata } from '@/lib/seo';
export const metadata=buildMetadata({title:'ZZAME — Fullstack Developer',description:'풀스택 개발자 강한솔의 프로젝트와 경력.',path:'/'});
export default function Home(){return <PortfolioPage/>;}
