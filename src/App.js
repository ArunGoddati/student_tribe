import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist/webpack";
import "./App.css";

function App() {
  const [name, setName] = useState("");
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [heighlights, setHighlights] = useState([]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join("\n");
      fullText += pageText + "\n";
    }

    parseResume(fullText);
  };

  const extractSection = (lines, sectionName) => {
    const sectionIndex = lines.findIndex((line) =>
      line.toLowerCase().includes(sectionName)
    );
    if (sectionIndex === -1) return [];

    
    setHighlights((prev) => [...prev, lines[sectionIndex]]);

    let sectionLines = [];
    for (let i = sectionIndex + 1; i < lines.length; i++) {
      if (/^[A-Z ]+$/.test(lines[i]) && lines[i].length < 30) break;
      sectionLines.push(lines[i]);
    }
    return sectionLines;
  };

  const parseResume = (text) => {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

    setHighlights([]); 

    setName(lines[0] || "");

    const skillsRaw = extractSection(lines, "skills").join(" ");
    const skillList = skillsRaw
      .split(/,|•|-/)
      .map((s) => s.trim())
      .filter(Boolean);
    setSkills(skillList);

    setExperience(extractSection(lines, "experience"));
    setEducation(extractSection(lines, "education"));
  };

  return (
    <div className="container">
      <h1>Resume Parser</h1>
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileUpload}
      />

      {name && (
        <div className="card">
          <h2>{name}</h2>

          {skills.length > 0 && (
            <>
              <h3>
                <span className="highlight">Skills</span>
              </h3>
              <ul>
                {skills.map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </>
          )}

          {experience.length > 0 && (
            <>
              <h3>
                <span className="highlight">Experience</span>
              </h3>
              <div className="experience">
                {experience.map((exp, index) => (
                  <p key={index}>{exp}</p>
                ))}
              </div>
            </>
          )}

          {education.length > 0 && (
            <>
              <h3>
                <span className="highlight">Education</span>
              </h3>
              <div className="education">
                {education.map((edu, index) => (
                  <p key={index}>{edu}</p>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
