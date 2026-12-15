import { useEffect, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
const fields = [
  ["name", "Full name", 80],
  ["email", "Email address", 254],
  ["subject", "Subject", 120],
  ["message", "Message", 3000],
] as const;
export function Contact() {
  const [state, set] = useState("");
  const [enabled, enable] = useState(false);
  useEffect(() => {
    fetch("/health")
      .then((r) => r.json())
      .then((data) => enable(data.contact === true))
      .catch(() => enable(false));
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (fields.some(([name]) => !String(body[name]).trim())) {
      set("Please fill in every field.");
      return;
    }
    set("Sending…");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      });
      if (res.status === 202 && (await res.json()).accepted === true) {
        form.reset();
        set("Your message was accepted for delivery.");
      } else if (res.status === 429) set("Too many attempts. Try again in 15 minutes.");
      else if (res.status === 400) set("Check your email and entries, then try again.");
      else set("Message not sent. Please reach out via LinkedIn instead.");
    } catch {
      set("Delivery unconfirmed. Please reach out via LinkedIn.");
    }
  }
  return (
    <form className="glass" onSubmit={submit}>
      {!enabled && <p>Direct messaging is offline. Please contact me on LinkedIn.</p>}
      <fieldset disabled={!enabled}>
        {fields.map(([name, label, maxLength]) => (
          <label key={name} htmlFor={name}>
            {label}
            {name === "message" ? (
              <textarea id={name} name={name} maxLength={maxLength} required rows={5} />
            ) : (
              <input
                id={name}
                name={name}
                type={name === "email" ? "email" : "text"}
                maxLength={maxLength}
                required
              />
            )}
          </label>
        ))}
        <input name="website" hidden autoComplete="off" tabIndex={-1} aria-label="Leave blank" />
        <button type="submit" className="primary" disabled={state === "Sending…"}>
          Send Message <Send />
        </button>
      </fieldset>
      <div role="status">{state}</div>
    </form>
  );
}
