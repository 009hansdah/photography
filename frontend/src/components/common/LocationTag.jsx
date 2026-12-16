export default function LocationTag({ location }) {
  if (!location) return null;
  return (
    <span className="location-tag">
      {location.name}
    </span>
  );
}
