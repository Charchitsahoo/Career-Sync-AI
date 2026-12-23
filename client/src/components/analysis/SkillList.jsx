import { EmptyText } from './Card.jsx';

export default function SkillList({ title, skills }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-slate-700">{title}</h3>
      {skills.length === 0 ? (
        <EmptyText>None found in the resume.</EmptyText>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <li
              key={index}
              className="max-w-full rounded-md bg-slate-100 px-2.5 py-1 text-sm break-words text-slate-800"
            >
              {skill}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
