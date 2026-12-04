const { describe, it } = require("node:test")
const assert = require("node:assert/strict")
const { validateNote, sortByPriority, MAX_TITLE_LENGTH } = require("../src/notes")

describe("validateNote", () => {
  it("accepte une note complète", () => {
    assert.deepEqual(validateNote({ title: "Four 3 en maintenance", priority: "alerte" }), [])
  })

  it("refuse une note sans titre", () => {
    assert.deepEqual(validateNote({ title: "   " }), ["titre obligatoire"])
  })

  it("refuse un titre trop long", () => {
    const errors = validateNote({ title: "x".repeat(MAX_TITLE_LENGTH + 1) })
    assert.equal(errors.length, 1)
  })

  it("refuse une priorité inconnue", () => {
    assert.deepEqual(validateNote({ title: "Test", priority: "critique" }), [
      "priorité inconnue : critique",
    ])
  })
})

describe("sortByPriority", () => {
  it("met les notes urgentes en premier", () => {
    const sorted = sortByPriority([
      { title: "a", priority: "info" },
      { title: "b", priority: "urgent" },
      { title: "c" },
      { title: "d", priority: "alerte" },
    ])
    assert.deepEqual(
      sorted.map((n) => n.title),
      ["b", "d", "a", "c"]
    )
  })
})
