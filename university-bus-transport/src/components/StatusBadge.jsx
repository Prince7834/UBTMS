import { STATUS_TONE } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_TONE[status] || 'gray'}`}>
      <i className="dot" />
      {status}
    </span>
  );
}
