export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/contact") {
      return env.ASSETS.fetch(request);
    }

    const json = (data, status = 200) =>
      Response.json(data, { status });

    if (request.method !== "POST") {
      return json({ success: false }, 405);
    }

    if (request.headers.get("Origin") !== url.origin) {
      return json({ success: false }, 403);
    }

    try {
      const data = await request.json();

      const name = String(data.name || "").trim();
      const email = String(data.email || "").trim();
      const message = String(data.message || "").trim();

      if (
        !name || name.length > 200 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254 ||
        !message || message.length > 10000
      ) {
        return json({ success: false }, 400);
      }

      const response = await fetch(
        "https://api.resend.com/emails",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: "Neterahouse <formularz@kontakt.neterahouse.com>",
            to: ["info@neterahouse.com"],
            reply_to: email,
            subject: "Neterahouse - Neue Kundenanfrage",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`
          })
        }
      );

      return json(
        { success: response.ok },
        response.ok ? 200 : 502
      );

    } catch {
      return json({ success: false }, 500);
    }
  }
};
