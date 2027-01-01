// Frontend-only, like the hero. Text in [brackets] is placeholder: replace it with client-approved copy.
const bio = [
  "[Placeholder biography: two or three sentences introducing Ashif Jahan's background, current role at SkylineDB3 and areas of focus.]",
  "[Placeholder: a second paragraph on leadership approach, industries served, or board and advisory roles.]",
];

const highlights = [
  { value: "MBA", label: "Master of Business Administration" },
  { value: "Owner & CEO", label: "SkylineDB3" },
  { value: "[Years]", label: "[Placeholder] Years of leadership experience" },
  { value: "[Sector]", label: "[Placeholder] Industry focus" },
];

export const About = () => {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="about-grid">
        <div>
          <p className="eyebrow">
            <span /> Profile
          </p>
          <h2 id="about-title">About Ashif Jahan</h2>
        </div>
        <div className="about-bio">
          {bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <dl className="highlights">
        {highlights.map((item) => (
          <div key={item.label}>
            <dt>{item.value}</dt>
            <dd>{item.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
