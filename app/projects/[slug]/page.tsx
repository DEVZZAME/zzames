import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PortfolioPage } from "@/components/portfolio-page";

import { getProjectStories } from "@/lib/home-content";
import { buildMetadata } from "@/lib/seo";

type ProjectDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const projects = await getProjectStories();

  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getProjectStories();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return buildMetadata({
      title: "프로젝트를 찾을 수 없습니다",
      description: "요청한 프로젝트 정보를 찾지 못했습니다.",
      path: `/projects/${slug}`,
    });
  }

  return buildMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}`,
    type: "article",
    keywords: project.stack,
  });
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const projects = await getProjectStories();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    notFound();
  }

  return <PortfolioPage view="works" project={projects.findIndex(item=>item.slug===slug)} info/>;
}
