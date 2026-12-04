const PRIORITIES = ["info", "alerte", "urgent"]
const MAX_TITLE_LENGTH = 80

function validateNote(note) {
  const errors = []
  if (!note || typeof note !== "object") return ["note manquante"]

  const title = typeof note.title === "string" ? note.title.trim() : ""
  if (!title) errors.push("titre obligatoire")
  if (title.length > MAX_TITLE_LENGTH) errors.push(`titre trop long (max ${MAX_TITLE_LENGTH})`)

  if (note.priority !== undefined && !PRIORITIES.includes(note.priority)) {
    errors.push(`priorité inconnue : ${note.priority}`)
  }

  return errors
}

function sortByPriority(notes) {
  return [...notes].sort(
    (a, b) => PRIORITIES.indexOf(b.priority ?? "info") - PRIORITIES.indexOf(a.priority ?? "info")
  )
}

module.exports = { PRIORITIES, MAX_TITLE_LENGTH, validateNote, sortByPriority }
