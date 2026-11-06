export default function Avatar({ gender = "m", color = "#d9a441", size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill={`${color}26`} />
      {gender === "f" ? (
        <>
          <path d="M24 8c-7 0-11 5-11 12v10h22V20c0-7-4-12-11-12z" fill={color} />
          <ellipse cx="24" cy="21" rx="6" ry="7" fill="#e8b48f" />
          <path d="M8 48c0-9 7-14 16-14s16 5 16 14z" fill={color} />
        </>
      ) : (
        <>
          <ellipse cx="24" cy="21" rx="6" ry="7" fill="#e8b48f" />
          <path d="M17 17c0-5 3-8 7-8s7 3 7 8c-2-2-4-3-7-3s-5 1-7 3z" fill="#fff" />
          <path d="M8 48c0-9 7-14 16-14s16 5 16 14z" fill={color} />
        </>
      )}
    </svg>
  );
}
