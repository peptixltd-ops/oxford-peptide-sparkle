"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function ResetForm() {
  const params = useSearchParams();
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (String(form.get("password")).length < 8) { setMessage("Use at least 8 characters."); return; }
    const response = await fetch("/api/account", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "set-password", token: params.get("token"), email: params.get("email"), password: form.get("password") }),
    });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || "Request failed"); return; }
    setDone(true);
    setMessage("Password saved. You can now sign in.");
  }
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-serif text-3xl">Choose a new password</h1>
      {!done && (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p className="text-sm text-muted-foreground">{params.get("email")}</p>
          <input name="password" type="password" required minLength={8} placeholder="New password" className="w-full rounded border px-3 py-2" />
          <button className="w-full rounded bg-[#13214c] px-4 py-2 text-white">Save password</button>
        </form>
      )}
      {message && <p className="mt-4 text-sm">{message}</p>}
      {done && <a href="/account" className="mt-4 inline-block underline">Sign in</a>}
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={null}><ResetForm /></Suspense>;
}
