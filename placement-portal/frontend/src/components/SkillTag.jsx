/**
 * SkillTag — pill with optional remove button.
 */
export default function SkillTag({ skill, onRemove, color }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 500,
      background: color || 'rgba(99,102,241,0.12)',
      color: 'var(--primary-light)',
      border: '1px solid rgba(99,102,241,0.2)',
    }}>
      {skill}
      {onRemove && (
        <button onClick={() => onRemove(skill)} style={{
          background: 'none', border: 'none', color: 'var(--text-secondary)',
          cursor: 'pointer', padding: 0, fontSize: 14, lineHeight: 1,
        }}>
          ×
        </button>
      )}
    </span>
  );
}
