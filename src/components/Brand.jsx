// Header mark and wordmark. Colors come from the tokens.
export default function Brand({ href }) {
  const Tag = href ? 'a' : 'div';
  return (
    <Tag className="brand" href={href}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="9.5" style={{ stroke: 'var(--ice)' }} />
        <ellipse cx="11" cy="11" rx="9.5" ry="3.6" style={{ stroke: 'var(--ee)' }} />
        <circle cx="11" cy="11" r="2" style={{ fill: 'var(--bridge)' }} />
      </svg>
      Portfolio
    </Tag>
  );
}
