"use client";

import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { skillGroups } from "@/content/toolkit";

export function SkillTabs() {
  const [selected, setSelected] = useState(0);

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = skillGroups.length - 1;
    let nextIndex: number;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelected(nextIndex);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  return (
    <>
      <div className="skill-tabs" role="tablist" aria-label="Skill categories">
        {skillGroups.map(({ id, label }, index) => (
          <button
            key={id}
            className="badge skill-tab"
            type="button"
            role="tab"
            id={`skill-tab-${id}`}
            aria-controls={`skill-panel-${id}`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            {label}
          </button>
        ))}
      </div>

      {skillGroups.map(({ id, skills }, index) => (
        <div
          className="skill-panel"
          key={id}
          id={`skill-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`skill-tab-${id}`}
          hidden={selected !== index}
          tabIndex={0}
        >
          <ul className="skills-grid">
            {skills.map(({ name, logo, icon: Icon }) => (
              <li className="skill-card" key={name}>
                <span className="skill-mark" aria-hidden="true">
                  {logo ? <Image src={logo} alt="" width={40} height={40} /> : <Icon size={32} strokeWidth={1.65} />}
                </span>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
