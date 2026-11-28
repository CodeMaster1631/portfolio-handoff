import type { StaticImageData } from "next/image";
import {
  BrainCircuit, Cable, Database, GitMerge, Languages, Network, Search, Waypoints,
  type LucideIcon,
} from "lucide-react";
import java from "devicon/icons/java/java-original.svg";
import python from "devicon/icons/python/python-original.svg";
import javascript from "devicon/icons/javascript/javascript-original.svg";
import react from "devicon/icons/react/react-original.svg";
import nextjs from "devicon/icons/nextjs/nextjs-original.svg";
import spring from "devicon/icons/spring/spring-original.svg";
import nodejs from "devicon/icons/nodejs/nodejs-original.svg";
import postgresqlLogo from "devicon/icons/postgresql/postgresql-original.svg";
import cplusplus from "devicon/icons/cplusplus/cplusplus-original.svg";
import pytorch from "devicon/icons/pytorch/pytorch-original.svg";
import scikitlearn from "devicon/icons/scikitlearn/scikitlearn-original.svg";
import spark from "devicon/icons/apachespark/apachespark-original.svg";
import hadoop from "devicon/icons/hadoop/hadoop-original.svg";
import pandas from "devicon/icons/pandas/pandas-original.svg";
import git from "devicon/icons/git/git-original.svg";
import docker from "devicon/icons/docker/docker-original.svg";
import linux from "devicon/icons/linux/linux-original.svg";
import jenkins from "devicon/icons/jenkins/jenkins-original.svg";
import terraform from "devicon/icons/terraform/terraform-original.svg";

type Skill = { name: string } & (
  | { logo: StaticImageData; icon?: never }
  | { icon: LucideIcon; logo?: never }
);

type SkillGroup = {
  id: string;
  label: string;
  skills: readonly Skill[];
};

const postgresql: Skill = { name: "PostgreSQL", logo: postgresqlLogo };

export const skillGroups: readonly [SkillGroup, ...SkillGroup[]] = [
  {
    id: "software",
    label: "Software",
    skills: [
      { name: "Java", logo: java },
      { name: "Python", logo: python },
      { name: "JavaScript", logo: javascript },
      { name: "React", logo: react },
      { name: "Next.js", logo: nextjs },
      { name: "Spring Boot", logo: spring },
      { name: "Node.js", logo: nodejs },
      postgresql,
      { name: "C/C++", logo: cplusplus },
      { name: "REST APIs", icon: Cable },
    ],
  },
  {
    id: "ai-ml",
    label: "AI & ML",
    skills: [
      { name: "PyTorch", logo: pytorch },
      { name: "Scikit-learn", logo: scikitlearn },
      { name: "Deep learning", icon: Network },
      { name: "NLP", icon: Languages },
      { name: "LLMs", icon: BrainCircuit },
      { name: "RAG", icon: GitMerge },
      { name: "Embeddings", icon: Waypoints },
      { name: "FAISS", icon: Search },
    ],
  },
  {
    id: "data",
    label: "Data",
    skills: [
      { name: "SQL", icon: Database },
      postgresql,
      { name: "Spark", logo: spark },
      { name: "Hadoop", logo: hadoop },
      { name: "ETL", icon: GitMerge },
      { name: "Pandas", logo: pandas },
    ],
  },
  {
    id: "devops",
    label: "DevOps",
    skills: [
      { name: "Git", logo: git },
      { name: "Docker", logo: docker },
      { name: "Linux", logo: linux },
      { name: "Jenkins", logo: jenkins },
      { name: "Terraform", logo: terraform },
    ],
  },
];

type Certification = {
  title: string;
  issuer: string;
  image?: { src: string; alt: string };
  credentialUrl?: string;
};

export const certifications: readonly Certification[] = [
  { title: "Oracle Cloud AI Foundations", issuer: "Oracle" },
  { title: "Meta Front-End Developer", issuer: "Meta" },
  { title: "Cisco Python Essentials", issuer: "Cisco" },
  { title: "AWS Cloud Practitioner Essentials", issuer: "Amazon Web Services" },
];
