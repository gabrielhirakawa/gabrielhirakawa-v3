import React from 'react';

// AAAA-MM do primeiro trabalho, quando confirmado.
const careerStart = null;
// Limite mínimo de prática, baseado no primeiro commit de Gabriel neste portfólio.
const firstProject = '2020-11';

function yearsInDevelopment(start, today = new Date()) {
  if (!start) return 0;
  const [year, month] = start.split('-').map(Number);
  const anniversaryPending = today.getMonth() + 1 < month;
  return today.getFullYear() - year - Number(anniversaryPending);
}

export default function About({ text }) {
  const years = yearsInDevelopment(careerStart || firstProject);
  return (
    <div className="bio">
      <h1>{text.heading}<span>.</span></h1>
      <div className="experience">
        <strong>{years}+</strong>
        <p>{text.experience}</p>
      </div>
      <p>{text.bio}</p>
      <p>{text.work}</p>
    </div>
  );
}
