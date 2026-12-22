/* eslint-disable @next/next/no-img-element */
// Plain <img> so any image host (Cloudinary, placeholders) works without config.
export default function Img(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img loading="lazy" decoding="async" {...props} alt={props.alt ?? ""} />;
}
