export const profile = {
  name: "Apurva Bhavsar",
  hero: {
    tagline: "Always curious. Always building.",
    description: "Turning curiosity into code and ideas into solutions.",
  },
  introduction: "Exploring the intersection of software, artificial intelligence and data.",
  bio: "I enjoy applying technology to real-world problems, creating new solutions and improving existing ones. I’m always learning.",
  portrait: null as { src: string; alt: string } | null,
  resume: null as string | null,
  hobbies: [] as readonly string[],
  links: [
    { label: "GitHub", href: null },
    { label: "LinkedIn", href: null },
    { label: "LeetCode", href: null },
  ] as readonly { label: string; href: string | null }[],
};

export const education = [
  {
    years: "2008 – 2018",
    school: "Adani Vidya Mandir",
    program: "Schooling",
    result: "Class X 9.8 CGPA · Class XII 77.8%",
  },
  {
    years: "2018 – 2022",
    school: "Vishwakarma Government Engineering College",
    program: "BE Power Electronics",
    result: "CGPA 7.77 / 10",
  },
  {
    years: "2024 – 2026",
    school: "Nirma University",
    program: "ME Computer Science Engineering",
    result: "CGPA 8.46 / 10",
  },
];

export const skillGroups = [
  { title: "Programming", tools: ["Python", "Java", "JavaScript", "SQL", "C/C++"] },
  { title: "Full-stack development", tools: ["React", "Next.js", "Spring Boot", "Node.js", "REST APIs"] },
  { title: "AI & machine learning", tools: ["PyTorch", "Scikit-learn", "Deep learning", "NLP"] },
  { title: "Data engineering", tools: ["Spark", "Hadoop", "ETL", "Pandas", "PostgreSQL"] },
  { title: "Generative AI", tools: ["LLMs", "RAG", "Embeddings", "FAISS"] },
  { title: "Tools & infrastructure", tools: ["Git", "Docker", "Linux", "Jenkins", "Terraform"] },
];

export const certifications = [
  "Oracle Cloud AI Foundations",
  "Meta Front-End Developer",
  "Cisco Python Essentials",
  "AWS Cloud Practitioner Essentials",
];
