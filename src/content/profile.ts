import { BookOpen, Music, PenLine, Plane } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiLeetcode, SiCodechef } from "react-icons/si";
import type { IconType } from "react-icons";

export const profile = {
  name: "Apurva Bhavsar",
  hero: {
    tagline: "Always curious. Always building.",
    description: "Turning curiosity into code and ideas into solutions.",
  },
  introduction: "Exploring the intersection of software, artificial intelligence and data.",
  bio: "I enjoy applying technology to real-world problems, creating new solutions and improving existing ones. I'm always learning.",
  contact: {
    email: "apurvabhavsar31@outlook.com",
    location: "Ahmedabad, India",
  },
  portrait: {
    src: "/me.jpeg",
    alt: "Portrait of Apurva Bhavsar",
  },
  resume: "/Apurva_Bhavsar_Resume_2026.pdf",
  hobbies: [
    { label: "Music", icon: Music },
    { label: "Reading", icon: BookOpen },
    { label: "Writing", icon: PenLine },
    { label: "Travelling", icon: Plane },
  ],
  links: [
    { label: "GitHub", href: "https://github.com/CodeMaster1631", icon: FaGithub},
    { label: "LinkedIn", href: "https://www.linkedin.com/in/apurvabhavsar31" , icon: FaLinkedin },
    { label: "LeetCode", href: "https://leetcode.com/u/Polymer1015/", icon: SiLeetcode },
    { label: "CodeChef", href: "https://www.codechef.com/users/apurva_b_31", icon: SiCodechef },
  ] as readonly { label: string; href: string | null; icon: IconType }[],
};

export type EducationEntry = {
  years: string;
  school: string;
  stage: string;
  description: string;
  results: readonly string[];
  image: { src: string; alt: string };
};

export const education: readonly EducationEntry[] = [
  {
    years: "2008 - 2018",
    school: "Adani Vidya Mandir",
    stage: "School",
    description: "My first steps into the world of learning.",
    results: ["Class X · 9.8 CGPA", "Class XII · 77.8%"],
    image: {
      src: "/school.jpeg",
      alt: "Adani Vidya Mandir's brick school building with colorful panels behind a lawn",
    },
  },
  {
    years: "2018 - 2022",
    school: "Vishwakarma Government Engineering College",
    stage: "Undergraduate",
    description: "BE in Power Electronics.",
    results: ["7.77 / 10 CGPA"],
    image: {
      src: "/vgec.webp",
      alt: "Vishwakarma Government Engineering College's concrete entrance and landscaped courtyard",
    },
  },
  {
    years: "2024 - 2026",
    school: "Nirma University",
    stage: "Postgraduate",
    description: "ME in Computer Science Engineering.",
    results: ["8.46 / 10 CGPA"],
    image: {
      src: "/nirma.jpg",
      alt: "Nirma University's main gate and tree-lined approach",
    },
  },
];
