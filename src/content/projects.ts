export const projectCategories = {
  software: "Software",
  "ai-ml": "AI & ML",
  data: "Data Engineering",
  blockchain: "Blockchain",
  networking: "Networking",
} as const;

export type ProjectCategory = keyof typeof projectCategories;
export type CoverIllustration = "pulse" | "network" | "window" | "bars";
export type CatalogIllustration = CoverIllustration | "routing";

export type Project = {
  slug: string;
  title: string;
  categories: readonly ProjectCategory[];
  tags: readonly string[];
  tools?: readonly string[];
  illustration: CoverIllustration;
  cover?: { src: string; alt: string };
  catalog?: { title?: string; highlights?: readonly string[]; illustration?: CatalogIllustration };
  selectedWork?: {
    order: number;
    badge: string;
    title?: string;
    tools?: readonly string[];
  };
  screenshots?: readonly { src: string; alt: string }[];
  summary: string;
  dates?: string;
  details?: readonly { label: string; title: string; text: string }[];
  features?: readonly string[];
  links?: readonly { label: string; href: string }[];
};

export const spotlightTopics = ["Hyperledger Fabric", "Deep learning", "Healthcare"];

export const spotlight: Project = {
  slug: "blockchain-based-cardiac-monitoring",
  title: "Blockchain-based Cardiac Monitoring System",
  categories: ["blockchain"],
  tags: ["Blockchain", "Deep learning"],
  tools: ["Hyperledger Fabric", "CNN", "Autoencoder"],
  illustration: "pulse",
  catalog: { title: "Cardiac Monitoring", highlights: ["Hyperledger Fabric", "CNN"] },
  summary: "A patient-centric cardiac monitoring system combining blockchain and deep learning.",
  dates: "Jun 2025 – May 2026",
  details: [
    { label: "Overview", title: "Putting patients in control.", text: "The system was designed to let patients store data and control who can access it." },
    { label: "Implementation", title: "Blockchain meets deep learning.", text: "Hyperledger Fabric supports data access. A convolutional neural network detects abnormal heart rhythms, and an autoencoder preprocesses the signal to remove noise." },
    { label: "Interface", title: "Designed around user roles.", text: "Role-specific interfaces support the patient-centred workflow." },
  ],
  features: [
    "Patient-controlled access to records",
    "Abnormal heart rhythm detection",
    "ECG signal denoising",
    "Role-specific interfaces",
  ],
};

export const projects: readonly Project[] = [
  spotlight,
  {
    slug: "stellarscript",
    title: "StellarScript",
    categories: ["software"],
    tags: ["Full-stack", "Next.js", "MongoDB"],
    tools: ["Next.js", "MongoDB", "OAuth"],
    illustration: "window",
    selectedWork: { order: 1, badge: "Full-stack", tools: ["Next.js", "MongoDB"] },
    dates: "Jun 2023",
    summary: "A post dashboard built with Next.js and MongoDB. It supports OAuth and credential login and uses both server and client rendering.",
  },
  {
    slug: "visual-question-answering",
    title: "Visual Question Answering with LLaVA:7B",
    categories: ["ai-ml"],
    tags: ["Generative AI", "Browser extension"],
    tools: ["LLaVA:7B", "Python", "Flask", "Ollama", "Tailwind CSS"],
    illustration: "network",
    selectedWork: {
      order: 2,
      badge: "AI & ML",
      title: "Visual Question Answering",
      tools: ["LLaVA", "Flask", "Ollama"],
    },
    dates: "Apr 2025",
    summary: "A browser extension for asking questions about images with LLaVA:7B. It uses a Flask backend with Ollama and includes speech recognition and chat history.",
  },
  {
    slug: "retail-sales-etl",
    title: "Retail Sales ETL Pipeline",
    categories: ["data"],
    tags: ["Data engineering", "Python", "PostgreSQL"],
    tools: ["Python", "Pandas", "PostgreSQL"],
    illustration: "bars",
    catalog: { highlights: ["ETL", "Data processing"] },
    selectedWork: { order: 3, badge: "Data engineering", title: "Retail Sales ETL" },
    summary: "An ETL pipeline that cleans and validates retail CSV files, loads staging and analytics tables, generates SQL summaries, and logs each run.",
  },
  {
    slug: "rag-document-question-answering",
    title: "RAG-based Document Question Answering",
    categories: ["ai-ml"],
    tags: ["Generative AI", "FAISS", "Embeddings"],
    illustration: "network",
    catalog: { title: "Document Question Answering", highlights: ["RAG", "FAISS"] },
    dates: "Sep 2025 – Jan 2026",
    summary: "A document question-answering pipeline that splits documents into chunks, embeds them, and uses FAISS to retrieve relevant passages for an LLM response.",
  },
  {
    slug: "blood-vessel-image-segmentation",
    title: "Blood Vessel Image Segmentation",
    categories: ["ai-ml"],
    tags: ["Deep learning", "U-Net", "PyTorch"],
    illustration: "network",
    catalog: { title: "Blood Vessel Segmentation", highlights: ["U-Net", "Computer vision"] },
    dates: "Mar 2025",
    summary: "A U-Net implemented in PyTorch to segment blood vessels in retinal images. Evaluation uses Dice and intersection over union.",
  },
  {
    slug: "restaurant-booking",
    title: "Restaurant Booking",
    categories: ["software"],
    tags: ["Frontend", "React", "Figma"],
    illustration: "window",
    catalog: { highlights: ["React", "Figma"] },
    dates: "May 2023",
    summary: "A React table booking page for Little Lemon, with a Figma prototype of the booking flow.",
  },
  {
    slug: "ecommerce-batch-analytics",
    title: "E-commerce Batch Analytics",
    categories: ["data"],
    tags: ["Data engineering", "PySpark", "Parquet"],
    illustration: "bars",
    catalog: { highlights: ["Batch processing"] },
    summary: "A batch analytics project that uses PySpark and Spark SQL to join and validate e-commerce data, then writes date-partitioned Parquet files.",
  },
  {
    slug: "deepfake-detection",
    title: "Deepfake Detection",
    categories: ["ai-ml"],
    tags: ["Deep learning", "Classification"],
    illustration: "network",
    catalog: { highlights: ["Deep learning"] },
    dates: "Nov 2024",
    summary: "A facial image classification project for detecting deepfakes, evaluated using accuracy, precision, recall, and F1.",
  },
  {
    slug: "rest-api-data-ingestion",
    title: "REST API Data Ingestion Pipeline",
    categories: ["data"],
    tags: ["Data engineering", "REST APIs", "PostgreSQL"],
    illustration: "bars",
    catalog: { title: "REST API Data Ingestion", highlights: ["REST APIs", "ETL"] },
    summary: "A pipeline design for ingesting paginated JSON from REST APIs, normalizing it, and incrementally upserting it into PostgreSQL with retries and logging.",
  },
  {
    slug: "interior-external-routing",
    title: "Interior and External Routing Protocols",
    categories: ["networking"],
    tags: ["Networking", "GNS3", "BGP"],
    tools: ["GNS3", "EIGRP", "RIP", "OSPF", "BGP"],
    illustration: "window",
    catalog: { highlights: ["GNS3"], illustration: "routing" },
    dates: "Mar 2025",
    summary: "A GNS3 networking project exploring interoperability between EIGRP, RIP, OSPF, and BGP.",
  },
];

export const selectedProjects = projects
  .flatMap((project) => project.selectedWork ? [{ project, ...project.selectedWork }] : [])
  .sort((first, second) => first.order - second.order);

export function projectPath(project: Project) {
  return `/work/${project.slug}`;
}

export function getCatalogProjectTitle(project: Project) {
  return project.catalog?.title ?? project.selectedWork?.title ?? project.title;
}

export function getCatalogProjectHighlights(project: Project) {
  return project.catalog?.highlights ?? project.selectedWork?.tools ?? project.tools ?? project.tags;
}
