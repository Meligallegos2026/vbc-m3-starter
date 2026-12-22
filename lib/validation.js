const LOCATIONS = ["Minneapolis", "Chicago", "Denver", "Austin"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const STATUSES = ["New", "In Progress", "Complete"];
const MAX_DESCRIPTION = 500;

// Checks a new request against the rules in the README. Returns the trimmed
// values, plus a message for each field that needs fixing (empty if none do).
export function validateNewRequest(body) {
  // Anything that isn't text (missing, a number, a list) counts as blank.
  const clean = (value) => (typeof value === "string" ? value.trim() : "");
  const fields = {
    requester_name: clean(body?.requester_name),
    location: clean(body?.location),
    description: clean(body?.description),
    priority: clean(body?.priority),
  };
  const errors = [];

  if (!fields.requester_name) errors.push("Requester name is required.");

  if (!fields.location) {
    errors.push("Location is required.");
  } else if (!LOCATIONS.includes(fields.location)) {
    errors.push("Location must be Minneapolis, Chicago, Denver, or Austin.");
  }

  if (!fields.description) {
    errors.push("Description is required.");
  } else if (fields.description.length > MAX_DESCRIPTION) {
    errors.push(`Description must be ${MAX_DESCRIPTION} characters or fewer.`);
  }

  if (!fields.priority) {
    errors.push("Priority is required.");
  } else if (!PRIORITIES.includes(fields.priority)) {
    errors.push("Priority must be Low, Medium, High, or Urgent.");
  }

  return { fields, errors };
}

// Returns a message if the status isn't allowed, or null if it's fine.
export function validateStatus(status) {
  return STATUSES.includes(status)
    ? null
    : "Status must be New, In Progress, or Complete.";
}
