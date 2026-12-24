import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { useLoad, errorText, Status, Bar } from "../api";

export function MyCourses() {
  const { data, ...s } = useLoad("/enrollments/");
  return (
    <>
      <h1>My courses</h1>
      <Status {...s} />
      {data?.length === 0 && <p>No enrollments yet. <Link to="/">Find a course</Link></p>}
      {data?.map(({ course, progress, enrolled_at }) => (
        <div key={course.id} className="card">
          <h3><Link to={`/learn/${course.id}`}>{course.title}</Link></h3>
          <Bar {...progress} />
          <small>Enrolled {new Date(enrolled_at).toLocaleDateString()}</small>
        </div>
      ))}
    </>
  );
}

const embed = (url) => {
  const yt = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  return vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
};

export function Viewer({ user }) {
  const { id } = useParams();
  const lessons = useLoad(`/courses/${id}/lessons/`);
  const progress = useLoad(`/courses/${id}/progress/`);
  const [pick, setPick] = useState(null);
  const [error, setError] = useState("");
  if (!lessons.data) return <Status {...lessons} />;
  const current = lessons.data.find((l) => l.id === pick) || lessons.data[0];
  if (!current) return <p>No lessons yet. Check back later.</p>;
  const complete = () => api.post(`/lessons/${current.id}/complete/`)
    .then(() => { lessons.reload(); progress.reload(); }).catch((e) => setError(errorText(e)));
  const src = embed(current.video_url);
  return (
    <>
      {user.role === "student" && progress.data && <Bar {...progress.data} />}
      <div className="viewer">
        <section>
          {src ? <iframe src={src} title={current.title} allowFullScreen /> : <a href={current.video_url} target="_blank" rel="noreferrer">Open video</a>}
          <h2>{current.title}</h2>
          {error && <p className="error">{error}</p>}
          {user.role === "student" && <button disabled={current.completed} onClick={complete}>{current.completed ? "Completed" : "Mark complete"}</button>}
        </section>
        <ol>
          {lessons.data.map((l) => (
            <li key={l.id}><button className={l.id === current.id ? "active" : "plain"} onClick={() => setPick(l.id)}>
              {l.completed && "✓ "}{l.title} ({l.duration} min)
            </button></li>
          ))}
        </ol>
      </div>
    </>
  );
}
