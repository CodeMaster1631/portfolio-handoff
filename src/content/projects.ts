export const projectCategories = {
  software: "Software development",
  "ai-ml": "AI / ML",
  data: "Data engineering",
  others: "Others",
} as const;

export type ProjectCategory = keyof typeof projectCategories;
export type CoverIllustration = "pulse" | "network" | "window" | "bars";

export type Project = {
  slug: string;
  title: string;
  categories: readonly ProjectCategory[];
  tags: readonly string[];
  tools?: readonly string[];
  illustration: CoverIllustration;
  cover?: { src: string; alt: string };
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
  links?: readonly { label: string; href: string }[];
};

export const spotlightTopics = ["Hyperledger Fabric", "Deep learning", "Healthcare"];

export const spotlight: Project = {
  slug: "blockchain-based-cardiac-monitoring",
  title: "Blockchain-based Cardiac Monitoring System",
  categories: ["software", "ai-ml"],
  tags: ["Blockchain", "Deep learning"],
  tools: ["Hyperledger Fabric", "CNN", "Autoencoder"],
  illustration: "pulse",
  summary: "A patient-centric cardiac monitoring system combining blockchain and deep learning.",
  dates: "Jun 2025 – May 2026",
  details: [
    { label: "Overview", title: "Putting patients in control.", text: "The system was designed to let patients store data and control who can access it." },
    { label: "Implementation", title: "Blockchain meets deep learning.", text: "Hyperledger Fabric supports data access. A convolutional neural network detects abnormal heart rhythms, and an autoencoder preprocesses the signal to remove noise." },
    { label: "Interface", title: "Designed around user roles.", text: "Role-specific interfaces support the patient-centred workflow." },
  ],
};

export const projects: readonly Project[] = [
  spotlight,
  {
    slug: "visual-question-answering",
    title: "Visual Question Answering with LLaVA:7B",
    categories: ["software", "ai-ml"],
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
    slug: "retail-sales-etl",
    title: "Retail Sales ETL Pipeline",
    categories: ["data"],
    tags: ["Data engineering", "Python", "PostgreSQL"],
    tools: ["Python", "Pandas", "PostgreSQL"],
    illustration: "bars",
    selectedWork: { order: 3, badge: "Data engineering", title: "Retail Sales ETL" },
    summary: "An ETL pipeline that cleans and validates retail CSV files, loads staging and analytics tables, generates SQL summaries, and logs each run.",
  },
  {
    slug: "rag-document-question-answering",
    title: "RAG-based Document Question Answering",
    categories: ["ai-ml"],
    tags: ["Generative AI", "FAISS", "Embeddings"],
    illustration: "network",
    dates: "Sep 2025 – Jan 2026",
    summary: "A document question-answering pipeline that splits documents into chunks, embeds them, and uses FAISS to retrieve relevant passages for an LLM response.",
  },
  {
    slug: "ecommerce-batch-analytics",
    title: "E-commerce Batch Analytics",
    categories: ["data"],
    tags: ["Data engineering", "PySpark", "Parquet"],
    illustration: "bars",
    summary: "A batch analytics project that uses PySpark and Spark SQL to join and validate e-commerce data, then writes date-partitioned Parquet files.",
  },
  {
    slug: "blood-vessel-image-segmentation",
    title: "Blood Vessel Image Segmentation",
    categories: ["ai-ml"],
    tags: ["Deep learning", "U-Net", "PyTorch"],
    illustration: "network",
    dates: "Mar 2025",
    summary: "A U-Net implemented in PyTorch to segment blood vessels in retinal images. Evaluation uses Dice and intersection over union.",
  },
  {
    slug: "deepfake-detection",
    title: "Deepfake Detection",
    categories: ["ai-ml"],
    tags: ["Deep learning", "Classification"],
    illustration: "network",
    dates: "Nov 2024",
    summary: "A facial image classification project for detecting deepfakes, evaluated using accuracy, precision, recall, and F1.",
  },
  {
    slug: "rest-api-data-ingestion",
    title: "REST API Data Ingestion Pipeline",
    categories: ["data"],
    tags: ["Data engineering", "REST APIs", "PostgreSQL"],
    illustration: "bars",
    summary: "A pipeline design for ingesting paginated JSON from REST APIs, normalizing it, and incrementally upserting it into PostgreSQL with retries and logging.",
  },
  {
    slug: "restaurant-booking",
    title: "Restaurant Booking",
    categories: ["software"],
    tags: ["Frontend", "React", "Figma"],
    illustration: "window",
    dates: "May 2023",
    summary: "A React table booking page for Little Lemon, with a Figma prototype of the booking flow.",
  },
  {
    slug: "interior-external-routing",
    title: "Interior and External Routing Protocols",
    categories: ["others"],
    tags: ["Networking", "GNS3", "BGP"],
    tools: ["GNS3", "EIGRP", "RIP", "OSPF", "BGP"],
    illustration: "window",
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
