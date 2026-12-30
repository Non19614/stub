/** A choice between two numbers, with the number beside its name. */
export function Slider({
  name,
  value,
  range,
  show,
  set,
}: {
  name: string;
  value: number;
  range: { from: number; to: number; step: number };
  show: string;
  set: (n: number) => void;
}) {
  return (
    <label className="slide">
      <span>
        {name} <b className="num">{show}</b>
      </span>
      <input
        type="range"
        min={range.from}
        max={range.to}
        step={range.step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        aria-valuetext={show}
      />
    </label>
  );
}
