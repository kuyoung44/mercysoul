export function buildProjectRequest(input = {}) {
  const fields = ["name", "contact", "service", "details"];
  for (const field of fields) {
    if (!String(input[field] || "").trim()) return { ok: false, error: "Please complete all required fields." };
  }
  const clean = (value, max) => String(value || "").trim().slice(0, max);
  return { ok: true, value: {
    name: clean(input.name, 90),
    contact: clean(input.contact, 120),
    service: clean(input.service, 100),
    budget: clean(input.budget, 80) || "Not specified",
    details: clean(input.details, 1800),
    deadline: clean(input.deadline, 100) || "Flexible / to be discussed",
    createdAt: new Date().toISOString(),
    status: "Prepared locally — not submitted"
  }};
}
export function formatProjectRequest(request) {
  return [
    "MERCYSOUL DOMINION — PROJECT REQUEST",
    "Status: " + request.status,
    "Prepared: " + request.createdAt,
    "",
    "Name: " + request.name,
    "Contact: " + request.contact,
    "Service: " + request.service,
    "Budget: " + request.budget,
    "Preferred timeline: " + request.deadline,
    "",
    "Desired outcome:",
    request.details,
    "",
    "This is an enquiry brief, not a contract, accepted order, invoice or payment confirmation."
  ].join("\n");
}