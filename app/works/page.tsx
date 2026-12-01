import { PortfolioPage } from '@/components/portfolio-page';
import { buildMetadata } from '@/lib/seo';
export const metadata=buildMetadata({title:'Works — ZZAME',description:'강한솔의 개발 프로젝트.',path:'/works'});
export default async function Works({searchParams}:{searchParams:Promise<{project?:string;info?:string}>}){
  const params=await searchParams;return <PortfolioPage view="works" project={Number(params.project||1)-1} info={params.info==='1'}/>;
}
