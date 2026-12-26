import { ImageZoom } from "fumadocs-ui/components/image-zoom";

const Diagram = ({ source, title }: { source: string; title: string }) => (
  <>
    <br />
    <figure className="flex flex-col items-center">
      <ImageZoom
        src={source}
        alt={title}
        width={300}
        height={300}
        className="svgThemed"
        // The class again, for the copy shown in the viewer.
        zoomInProps={{ className: "svgThemed" }}
      />
      <figcaption>{title}</figcaption>
    </figure>
  </>
);

export default Diagram;
