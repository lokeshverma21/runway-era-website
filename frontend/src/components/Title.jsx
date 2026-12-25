import SectionHeading from "./ui/SectionHeading";

function Title({ text1, text2, className }) {
  return (
    <SectionHeading
      as="p"
      text1={text1}
      text2={text2}
      className={className}
    />
  );
}

export default Title;
