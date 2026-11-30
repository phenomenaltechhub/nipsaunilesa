import {reviewed, reviewedSlug} from "../reviewed-records";
type Resource = {
  slug: string;
  seoTitle?: string;
  seoDescription?: string;
  title: string;
  description: string;
  category: string;
  type: "Download" | "Guide" | "Checklist" | "Collection";
  href: string;
  actionLabel: string;
  audience?: string;
  format?: string;
};

export const resources: Resource[] = [
  ...reviewed('Academic Resource','Opportunity').map(r=>({
    slug:reviewedSlug(r),seoTitle:r.content.seoTitle,seoDescription:r.content.seoDescription,
    title:r.content.title,description:[r.content.summary,r.content.body,r.content.eligibility,r.content.credit].filter(Boolean).join(' · '),
    category:r.content.category,type:'Guide' as const,href:r.content.resourceUrl||r.content.source,actionLabel:'Open official source'
  })),
  {
    slug: "study-skills-guide",
    title: "Study skills guide",
    description: "Practical study-planning and revision support for students looking to strengthen their academic routines and learning habits.",
    category: "Academic and study support",
    type: "Download",
    href: "/resources/nipsa-study-skills-guide.pdf",
    actionLabel: "Download study guide",
    audience: "Students",
    format: "PDF",
  },
  {
    slug: "orientation-checklist",
    title: "Orientation checklist",
    description: "An introductory checklist for new students covering key onboarding steps and department-facing guidance for early-year preparation.",
    category: "Departmental and onboarding materials",
    type: "Checklist",
    href: "/resources/department-orientation-checklist.txt",
    actionLabel: "Download orientation checklist",
    audience: "New students",
    format: "TXT",
  },
  {
    slug: "pharmacology-handbook",
    title: "Pharmacology handbook",
    description: "A student-facing academic guide covering department expectations, good practice, and relevant support information for Pharmacology students.",
    category: "Student-facing academic guides",
    type: "Guide",
    href: "/resources/Academic Resource Handbook.docx",
    actionLabel: "Download handbook",
    audience: "Students",
    format: "DOCX",
  },
  {
    slug: "resource-drive",
    title: "NIPSA UNILESA Resource Drive",
    description: "Access the central collection of NIPSA UNILESA academic and student-support materials, including study guidance, departmental resources, onboarding materials, and pharmacology-related student resources.",
    category: "Central collection",
    type: "Collection",
    href: "https://drive.google.com/drive/folders/1_ua5JRtKSouhX8b6ifkDlJx9D0Y_pwT9?usp=sharing",
    actionLabel: "Access Resource Drive",
    audience: "Students",
    format: "Collection",
  },
];
