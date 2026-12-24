import { useState } from "react";
import api, { useLoad, errorText, Status } from "../api";

// one form for both create and edit
function Editor({ fields, initial, url, onDone, onCancel }) {
  const [f, setF] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    fields.forEach(([k]) => {
      if (k === "thumbnail" ? f[k] instanceof File : f[k] !== undefined) body.append(k, f[k]);
    });
    setBusy(true);
    try {
      await (initial.id ? api.patch(url, body) : api.post(url, body));
      onDone();
    } catch (err) { setError(errorText(err)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card">
      {fields.map(([k, label, type]) => (
        <label key={k}>{label}
          {type === "file"
            ? <input type="file" accept="image/*" onChange={(e) => setF({ ...f, [k]: e.target.files[0] })} />
            : <input type={type} required min={type === "number" ? 1 : undefined} value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
        </label>
      ))}
      {error && <p className="error">{error}</p>}
      <div><button disabled={busy}>{busy ? "Saving…" : "Save"}</button> <button type="button" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

const courseFields = [["title", "Title", "text"], ["description", "Description", "text"], ["thumbnail", "Thumbnail", "file"]];
const lessonFields = [["title", "Title", "text"], ["video_url", "YouTube or Vimeo URL", "url"], ["duration", "Minutes", "number"], ["order", "Position", "number"]];
const remove = (url, then) => window.confirm("Delete this permanently?") && api.delete(url).then(then).catch((e) => alert(errorText(e)));

function LessonManager({ course }) {
  const { data, reload, ...s } = useLoad(`/courses/${course}/lessons/`);
  const [edit, setEdit] = useState(null);
  const done = () => { setEdit(null); reload(); };
  return (
    <div>
      <Status {...s} />
      {data?.map((l) => (
        <p key={l.id}>{l.order}. {l.title} <button onClick={() => setEdit(l)}>Edit</button> <button onClick={() => remove(`/lessons/${l.id}/`, reload)}>Delete</button></p>
      ))}
      {edit
        ? <Editor key={edit.id || "new"} fields={lessonFields} initial={edit} url={edit.id ? `/lessons/${edit.id}/` : `/courses/${course}/lessons/`} onDone={done} onCancel={() => setEdit(null)} />
        : <button onClick={() => setEdit({ order: (data?.length || 0) + 1 })}>Add lesson</button>}
    </div>
  );
}

export default function Manage() {
  const [page, setPage] = useState(1);
  const { data, reload, ...s } = useLoad(`/courses/?mine=1&page=${page}`);
  const [edit, setEdit] = useState(null);
  const [open, setOpen] = useState(null);
  return (
    <>
      <h1>My teaching</h1>
      {edit
        ? <Editor key={edit.id || "new"} fields={courseFields} initial={edit} url={edit.id ? `/courses/${edit.id}/` : "/courses/"} onDone={() => { setEdit(null); reload(); }} onCancel={() => setEdit(null)} />
        : <button onClick={() => setEdit({})}>New course</button>}
      <Status {...s} />
      {data?.results.map((c) => (
        <div key={c.id} className="card">
          <h3>{c.title}</h3>
          <div>
            <button onClick={() => setOpen(open === c.id ? null : c.id)}>Lessons</button>{" "}
            <button onClick={() => setEdit(c)}>Edit</button>{" "}
            <button onClick={() => remove(`/courses/${c.id}/`, reload)}>Delete</button>
          </div>
          {open === c.id && <LessonManager course={c.id} />}
        </div>
      ))}
      {data && <p><button disabled={!data.previous} onClick={() => setPage(page - 1)}>Previous</button> <button disabled={!data.next} onClick={() => setPage(page + 1)}>Next</button></p>}
    </>
  );
}
