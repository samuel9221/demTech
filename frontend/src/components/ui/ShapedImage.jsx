// An <img> that reports its shape once loaded, so layouts can treat small phone screenshots,
// wide screenshots and tall page captures differently without knowing their size in advance.
export default function ShapedImage({ onShape, ...props }) {
  const handle = (e) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    onShape(w < 600 ? 'narrow' : w / h > 1.3 ? 'wide' : 'tall');
  };
  // eslint-disable-next-line jsx-a11y/alt-text
  return <img onLoad={handle} {...props} />;
}
