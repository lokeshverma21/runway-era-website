import Spinner from "./ui/Spinner";

function Loader({ size = "md", label = "Loading..." }) {
  return (
    <div className="inline-flex items-center justify-center">
      <Spinner size={size} label={label} />
    </div>
  );
}

export default Loader;
