import Icon from '../ui/Icon.jsx';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export default function TeamCard({ member }) {
  const { name, role, bio, photo, links = {}, placeholder } = member;
  return (
    <article className="person">
      <div className="person__avatar">
        {photo
          ? <img src={photo} alt={`${name}`} width="160" height="160" loading="lazy" decoding="async" />
          : placeholder
            ? <Icon name="user" size={56} />
            : <span aria-hidden="true">{initials(name)}</span>}
      </div>
      <h3>{name}</h3>
      <p className="person__role">{role}</p>
      <p className="person__bio">{bio}</p>
      {Object.keys(links).length > 0 && (
        <ul className="person__links">
          {Object.entries(links).map(([label, href]) => (
            <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on ${label}`}>{label}</a></li>
          ))}
        </ul>
      )}
    </article>
  );
}
