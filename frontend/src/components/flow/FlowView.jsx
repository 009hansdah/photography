import FlowTrackEmbla from "./FlowTrackEmbla";

export default function FlowView({ photos, onPhotoClick }) {
  return (
    <FlowTrackEmbla photos={photos} onPhotoClick={onPhotoClick} />
  );
}
