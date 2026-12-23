import Button from '../Button.jsx';
import FormField from '../FormField.jsx';
import { LEVELS, TYPES } from './jobLabels.js';

function Options({ labels, all }) {
  return (
    <>
      <option value="">{all}</option>
      {Object.entries(labels).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}

// Text applies on submit, dropdowns apply at once.
export default function JobFilters({ params, resumes, canClear, onChange, onClear }) {
  const get = (name) => params.get(name) ?? '';

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onChange({ search: form.get('search').trim(), location: form.get('location').trim() });
  }

  const selectProps = (name) => ({
    as: 'select',
    name,
    value: get(name),
    onChange: (event) => onChange({ [name]: event.target.value }),
  });

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-lg bg-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {/* The key resets the box when the address changes, such as on Clear. */}
      <FormField
        key={`search-${get('search')}`}
        label="Title, company or place"
        name="search"
        type="search"
        maxLength={100}
        defaultValue={get('search')}
      />
      <FormField
        key={`location-${get('location')}`}
        label="Location"
        name="location"
        type="search"
        maxLength={100}
        defaultValue={get('location')}
      />
      <FormField label="Experience level" {...selectProps('level')}>
        <Options labels={LEVELS} all="Any level" />
      </FormField>
      <FormField label="Job type" {...selectProps('type')}>
        <Options labels={TYPES} all="Any type" />
      </FormField>
      <FormField label="Sort by" {...selectProps('sort')}>
        <option value="">Best match</option>
        <option value="newest">Newest</option>
      </FormField>
      {resumes.length > 1 && (
        <FormField label="Match against" {...selectProps('resumeId')}>
          <option value="">Latest resume</option>
          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.originalName}
            </option>
          ))}
        </FormField>
      )}
      <div className="flex items-center gap-5 sm:col-span-full">
        <Button type="submit">Search</Button>
        {canClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-medium text-teal-700 underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </form>
  );
}
