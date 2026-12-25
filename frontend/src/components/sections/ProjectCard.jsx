import { Link } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';

export default function ProjectCard({ project }) {
  const { slug, title, summary, category, image, featured, placeholder } = project;
  const body = (
    <>
      <div className="project__media">
        {image ? (
          <img src={(image.thumb || image).src} alt={image.alt} width={(image.thumb || image).w} height={(image.thumb || image).h} loading="lazy" decoding="async" />
        ) : (
          <div className="project__placeholder" role="img" aria-label={`${title} image coming soon`}><span>Image coming soon</span></div>
        )}
      </div>
      <div className="project__body">
        <span className="badge">{category}</span>
        <h3>{title}</h3>
        <p>{summary}</p>
        {placeholder
          ? <span className="project__more project__more--muted">Details coming soon</span>
          : <span className="project__more">View project <Icon name="arrow" size={18} /></span>}
      </div>
    </>
  );
  const cls = `project ${featured ? 'project--featured' : ''} ${placeholder ? 'project--placeholder' : ''}`;
  return placeholder
    ? <article className={cls}>{body}</article>
    : <Link to={`/portfolio/${slug}`} className={cls}>{body}</Link>;
}
