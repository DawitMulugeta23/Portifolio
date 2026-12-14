export default function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  action,
}) {
  return (
    <div className="section-header-block">
      <div className="section-header-top">
        {index && <span className="section-index">{index}</span>}
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      </div>
      <div className="section-header-main">
        <div className="section-header-copy">
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {action && <div className="section-header-action">{action}</div>}
      </div>
    </div>
  );
}
