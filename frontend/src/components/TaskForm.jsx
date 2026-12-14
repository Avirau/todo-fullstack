// Accessible form used both to create a task and to edit one.
import { useId, useState } from 'react';
import { TITLE_MAX, toDateInput, validateTask } from '../utils/tasks.js';

const EMPTY = { title: '', description: '', dueDate: '' };

export default function TaskForm({ initialTask, submitLabel = 'Add task', onSubmit, onCancel }) {
  const id = useId();
  const [values, setValues] = useState(() =>
    initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description || '',
          dueDate: toDateInput(initialTask.dueDate),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    const ok = await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate || null,
    });
    setSaving(false);
    if (ok && !initialTask) setValues(EMPTY); // clear the create form after success
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate aria-label={initialTask ? 'Edit task' : 'Add a new task'}>
      {/* Fields are locked while saving so nothing typed meanwhile is lost when the form resets. */}
      <fieldset className="form-fieldset" disabled={saving}>
      <div className="field">
        <label htmlFor={`${id}-title`}>
          Title <span className="required" aria-hidden="true">*</span>
        </label>
        <input
          id={`${id}-title`}
          type="text"
          value={values.title}
          onChange={update('title')}
          maxLength={TITLE_MAX + 20}
          placeholder="What needs to be done?"
          aria-required="true"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={`${id}-title-hint`}
          autoFocus={Boolean(initialTask)}
        />
        <div className="field-hint" id={`${id}-title-hint`}>
          {errors.title ? (
            <span className="field-error">{errors.title}</span>
          ) : (
            <span />
          )}
          <span className={values.title.trim().length > TITLE_MAX ? 'counter over' : 'counter'}>
            {values.title.trim().length}/{TITLE_MAX}
          </span>
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${id}-description`}>Description</label>
        <textarea
          id={`${id}-description`}
          rows={initialTask ? 3 : 2}
          value={values.description}
          onChange={update('description')}
          placeholder="Optional details"
        />
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${id}-due`}>Due date</label>
          <input id={`${id}-due`} type="date" value={values.dueDate} onChange={update('dueDate')} />
        </div>
        <div className="form-actions">
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : submitLabel}
          </button>
        </div>
      </div>
      </fieldset>
    </form>
  );
}
