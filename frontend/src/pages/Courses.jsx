import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { useLoad, errorText, Status } from "../api";

export function CourseList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, ...s } = useLoad(`/courses/?page=${page}&search=${encodeURIComponent(search)}`);
  return (
    <>
      <h1>Courses</h1>
      <input placeholder="Search by title" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <Status {...s} />
      {data?.count === 0 && <p>No courses found.</p>}
      <div className="grid">
        {data?.results.map((c) => (
          <Link key={c.id} to={`/courses/${c.id}`} className="card">
            {c.thumbnail && <img src={c.thumbnail} alt="" />}
            <h3>{c.title}</h3>
            <small>{c.instructor_name}, {c.lesson_count} lessons</small>
          </Link>
        ))}
      </div>
      {data && <p>
        <button disabled={!data.previous} onClick={() => setPage(page - 1)}>Previous</button> Page {page}{" "}
        <button disabled={!data.next} onClick={() => setPage(page + 1)}>Next</button>
      </p>}
    </>
  );
}

export function CourseDetail({ user }) {
  const { id } = useParams();
  const go = useNavigate();
  const [error, setError] = useState("");
  const { data: c, ...s } = useLoad(`/courses/${id}/`);
  if (!c) return <Status {...s} />;
  const enroll = () => !user ? go("/login") : api.post(`/courses/${id}/enroll/`).then(() => go(`/learn/${id}`)).catch((e) => setError(errorText(e)));
  return (
    <article>
      {c.thumbnail && <img className="hero" src={c.thumbnail} alt="" />}
      <h1>{c.title}</h1>
      <p>{c.description}</p>
      <p><small>By {c.instructor_name}, {c.lesson_count} lessons, added {new Date(c.created_at).toLocaleDateString()}</small></p>
      {error && <p className="error">{error}</p>}
      {c.is_enrolled || user?.id === c.instructor
        ? <button onClick={() => go(`/learn/${id}`)}>View lessons</button>
        : user?.role !== "instructor" && <button onClick={enroll}>Enroll</button>}
    </article>
  );
}
