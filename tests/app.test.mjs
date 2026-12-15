import test from "node:test";
import assert from "node:assert/strict";
import { createPdfBytes, createStudyGuide, getYouTubeVideoId } from "../app.mjs";

const validUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

test("accepts supported YouTube URL formats and rejects other hosts", () => {
  assert.equal(getYouTubeVideoId(validUrl), "dQw4w9WgXcQ");
  assert.equal(getYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=15"), "dQw4w9WgXcQ");
  assert.equal(getYouTubeVideoId("https://youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(getYouTubeVideoId("https://example.com/watch?v=dQw4w9WgXcQ"), null);
});

test("builds a subject-specific guide and keeps notes within the input limit", () => {
  const guide = createStudyGuide({
    videoUrl: validUrl,
    subject: "Banking & Finance",
    topic: "  Compound interest  ",
    notes: ` ${"a".repeat(2401)} `
  });
  assert.equal(guide.topic, "Compound interest");
  assert.equal(guide.subject, "Banking & Finance");
  assert.equal(guide.notes.length, 2400);
  assert.match(guide.mnemonic, /Need/);
  assert.deepEqual(guide.flow, ["Need", "Product", "Eligibility", "Decision"]);
});

test("rejects invalid video links and missing topics", () => {
  assert.throws(() => createStudyGuide({ videoUrl: "https://example.com", subject: "English", topic: "Poetry" }), /valid YouTube/);
  assert.throws(() => createStudyGuide({ videoUrl: validUrl, subject: "English", topic: " " }), /topic or chapter/);
});

test("creates a downloadable PDF with a diagram and honest source note", () => {
  const guide = createStudyGuide({
    videoUrl: validUrl,
    subject: "English",
    topic: "Poetry",
    notes: "Images and rhythm shape a poem's tone."
  });
  const pdf = new TextDecoder().decode(createPdfBytes(guide));
  assert.match(pdf, /^%PDF-1\.4/);
  assert.match(pdf, /\/Type \/Pages/);
  assert.match(pdf, /See how it fits together/);
  assert.match(pdf, /YouTube link included as a reference only/);
  assert.match(pdf, /%%EOF/);
});
