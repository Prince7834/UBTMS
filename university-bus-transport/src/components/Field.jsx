import { Children, cloneElement, isValidElement, useId } from 'react';

export function Field({ label, error, required, hint, full, children }) {
  const id = useId();
  const child = isValidElement(children) ? cloneElement(Children.only(children), { id }) : children;
  return (
    <div className={`field${error ? ' has-error' : ''}${full ? ' full' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req">*</span>}
      </label>
      {child}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small className="field-error" role="alert">{error}</small>}
    </div>
  );
}
