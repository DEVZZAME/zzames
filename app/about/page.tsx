import { PortfolioPage } from '@/components/portfolio-page';
import { buildMetadata } from '@/lib/seo';
export const metadata=buildMetadata({title:'About — ZZAME',description:'풀스택 개발자 강한솔의 경력과 기술.',path:'/about'});
export default function About(){return <PortfolioPage view="about"/>;}
