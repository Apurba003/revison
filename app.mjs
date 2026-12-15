const SUBJECTS = {
  "Banking & Finance": {
    lens: "Think of the topic as a set of choices about money, risk, and trust.",
    concepts: ["Start with the customer and the financial need.", "Compare the product's benefits, costs, and risks.", "Check the rules, eligibility, and documents before deciding."],
    flow: ["Need", "Product", "Eligibility", "Decision"],
    mnemonic: "Need → Compare → Check → Choose. Meet the need before choosing the product.",
    questions: ["What need does this product or concept address?", "Which cost, risk, or eligibility rule matters most?", "How would you explain the choice to a customer?"]
  },
  English: {
    lens: "Read for meaning first, then notice how the writer creates it.",
    concepts: ["Name the central idea in one sentence.", "Notice the evidence, word choice, and tone.", "Connect each detail back to the reader's interpretation."],
    flow: ["Main idea", "Evidence", "Writer's choices", "Meaning"],
    mnemonic: "I-E-C: Idea, Evidence, Connection. Make every point prove something.",
    questions: ["What is the central idea?", "Which detail best supports your interpretation?", "How does the writer's language shape the tone?"]
  },
  Mathematics: {
    lens: "Make the rule visible: identify what you know, choose a method, then check the result.",
    concepts: ["List the known values and what the question asks for.", "Choose the rule or formula that links them.", "Substitute carefully and check units and reasonableness."],
    flow: ["Known values", "Choose rule", "Work it out", "Check"],
    mnemonic: "K-M-S-C: Know, Method, Solve, Check. A quick check catches a rushed slip.",
    questions: ["What information is given, and what is unknown?", "Which rule links the knowns to the unknown?", "How can you check that your answer is reasonable?"]
  },
  Science: {
    lens: "Follow the evidence from a question to a testable explanation.",
    concepts: ["Define the question and the variables involved.", "Use observations or evidence to explain what happened.", "Connect the evidence to a scientific principle."],
    flow: ["Question", "Test", "Evidence", "Explanation"],
    mnemonic: "Q-T-E: Question, Test, Evidence. An explanation should point back to evidence.",
    questions: ["What is being investigated?", "Which observation supports the explanation?", "What would you change to test the idea again?"]
  },
  "History & Civics": {
    lens: "Place events in context: who acted, why, and what changed afterward.",
    concepts: ["Set the scene with the people, place, and period.", "Identify causes and the choices people made.", "Trace effects and compare different viewpoints."],
    flow: ["Context", "Causes", "Event", "Consequences"],
    mnemonic: "C-E-C: Context, Event, Consequences. Ask what changed and for whom.",
    questions: ["What was happening in the wider context?", "Which causes or viewpoints shaped the event?", "What changed as a result, and for whom?"]
  },
  "Computer Science": {
    lens: "Break the problem into inputs, steps, and a result you can verify.",
    concepts: ["Define the input and the expected output.", "Trace the logic one step at a time.", "Test an ordinary case and an edge case."],
    flow: ["Input", "Process", "Output", "Test"],
    mnemonic: "I-P-O-T: Input, Process, Output, Test. Trace one example by hand.",
    questions: ["What are the inputs and expected outputs?", "What does each step change?", "Which edge case could reveal a bug?"]
  },
  "General Studies": {
    lens: "Turn a broad topic into a simple chain of connected ideas.",
    concepts: ["State the main idea in plain language.", "Group supporting facts by how they relate.", "Explain one example that shows the idea in action."],
    flow: ["Main idea", "Key parts", "Example", "Takeaway"],
    mnemonic: "M-P-E-T: Main idea, Parts, Example, Takeaway. Use one clear example to make it stick.",
    questions: ["What is the main idea in one sentence?", "Which facts belong together?", "What example makes this idea easiest to see?"]
  }
};

const NOTES_LIMIT = 2400;

export function getYouTubeVideoId(input) {
  let url;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0]?.match(/^[\w-]{11}$/)?.[0] ?? null;
  if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) return null;
  const segments = url.pathname.split("/").filter(Boolean);
  const id = url.pathname === "/watch" ? url.searchParams.get("v") : ["embed", "shorts", "live"].includes(segments[0]) ? segments[1] : null;
  return id?.match(/^[\w-]{11}$/)?.[0] ?? null;
}

export function createStudyGuide({ videoUrl, subject, topic, notes = "" }) {
  const videoId = getYouTubeVideoId(videoUrl);
  if (!videoId) throw new Error("Enter a valid YouTube video link to continue.");
  if (!topic?.trim()) throw new Error("Add a topic or chapter name for your study guide.");
  const selectedSubject = SUBJECTS[subject] ? subject : "General Studies";
  const template = SUBJECTS[selectedSubject];
  const cleanNotes = notes.trim().slice(0, NOTES_LIMIT);
  return {
    videoUrl,
    videoId,
    subject: selectedSubject,
    topic: topic.trim(),
    lens: template.lens,
    concepts: template.concepts,
    flow: template.flow,
    mnemonic: template.mnemonic,
    questions: template.questions,
    notes: cleanNotes
  };
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderGuide(guide) {
  const noteText = guide.notes
    ? `<p>${escapeHtml(guide.notes)}</p>`
    : `<p>No lesson notes were added. Use the questions below to review ${escapeHtml(guide.topic)} and add your own examples.</p>`;
  const concepts = guide.concepts.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const nodes = guide.flow.map((item) => `<div class="flow-node">${escapeHtml(item)}</div>`).join("");
  const questions = guide.questions.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<div class="guide-card"><h3>${escapeHtml(guide.topic)}</h3><p><strong>${escapeHtml(guide.subject)}</strong> · ${escapeHtml(guide.lens)}</p>${noteText}</div>
    <div class="guide-card"><h3>The ideas to keep</h3><ul>${concepts}</ul></div>
    <div class="guide-card diagram-card"><h3>See how it fits together</h3><div class="flow-map" role="img" aria-label="${escapeHtml(guide.flow.join(" then "))}">${nodes}</div></div>
    <div class="guide-card memory-card"><h3>Your memory hook</h3><p>${escapeHtml(guide.mnemonic)}</p></div>
    <div class="guide-card quiz-card"><h3>Quick recall · try from memory</h3><ol>${questions}</ol></div>
    <div class="guide-card source-card"><h3>Come back to the lesson</h3><p><a href="${escapeHtml(guide.videoUrl)}" target="_blank" rel="noopener noreferrer">Open the YouTube reference ↗</a></p></div>`;
}

function ascii(text) {
  return String(text).normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrap(text, maxLength) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    if (!word) continue;
    if (line && `${line} ${word}`.length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createPdfBytes(guide) {
  const pages = [];
  const addPage = () => {
    const page = [];
    pages.push(page);
    return page;
  };
  let page = addPage();
  page.push({ type: "heading", text: "Start with the big picture" });
  for (const line of wrap(guide.lens, 86)) page.push({ type: "body", text: line });
  page.push({ type: "heading", text: "The ideas to keep" });
  for (const concept of guide.concepts) {
    for (const line of wrap(`- ${concept}`, 86)) page.push({ type: "body", text: line });
  }
  if (guide.notes) {
    page.push({ type: "heading", text: "Your lesson notes" });
    for (const line of wrap(guide.notes, 86)) page.push({ type: "body", text: line });
  }
  page.push({ type: "heading", text: "See how it fits together" });
  page.push({ type: "diagram", nodes: guide.flow });
  page.push({ type: "heading", text: "Your memory hook" });
  for (const line of wrap(guide.mnemonic, 86)) page.push({ type: "body", text: line });
  page.push({ type: "heading", text: "Quick recall" });
  for (const question of guide.questions) {
    for (const line of wrap(`- ${question}`, 86)) page.push({ type: "body", text: line });
  }
  page.push({ type: "body", text: "YouTube link included as a reference only; no transcript was fetched." });

  const pageStreams = [];
  let content = "";
  let y = 665;
  const finishPage = () => pageStreams.push(content);
  const startPage = () => {
    content = "0.96 0.96 0.92 rg 42 710 528 38 re f\n0.16 0.29 0.22 rg\n";
    content += `BT /F1 17 Tf 54 724 Td (${ascii(guide.topic).slice(0, 60)}) Tj ET\n`;
    content += `BT /F1 8 Tf 54 699 Td (${ascii(guide.subject)}  |  RECALL STUDY GUIDE) Tj ET\n`;
    y = 670;
  };
  startPage();
  for (const item of page) {
    const needed = item.type === "heading" ? 32 : item.type === "diagram" ? 70 : 17;
    if (y - needed < 55) {
      finishPage();
      startPage();
    }
    if (item.type === "heading") {
      y -= 13;
      content += "0.21 0.36 0.28 rg\n";
      content += `BT /F1 11 Tf 52 ${y} Td (${ascii(item.text)}) Tj ET\n`;
      y -= 17;
    } else if (item.type === "body") {
      content += "0.24 0.27 0.24 rg\n";
      content += `BT /F1 9 Tf 56 ${y} Td (${ascii(item.text)}) Tj ET\n`;
      y -= 14;
    } else {
      const nodes = item.nodes.slice(0, 4);
      const width = 500 / nodes.length;
      nodes.forEach((node, index) => {
        const x = 52 + index * width;
        content += "0.92 0.95 0.90 rg\n";
        content += `${x} ${y - 31} ${width - 9} 27 re f\n`;
        content += "0.28 0.40 0.30 rg\n";
        content += `BT /F1 8 Tf ${x + 5} ${y - 20} Td (${ascii(node).slice(0, 22)}) Tj ET\n`;
        if (index < nodes.length - 1) {
          content += "0.47 0.57 0.46 RG 1 w\n";
          content += `${x + width - 7} ${y - 18} m ${x + width - 1} ${y - 18} l S\n`;
        }
      });
      y -= 45;
    }
  }
  finishPage();

  const objects = [];
  const pageRefs = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  for (let index = 0; index < pageStreams.length; index += 1) {
    const pageId = 4 + index * 2;
    const streamId = pageId + 1;
    pageRefs.push(`${pageId} 0 R`);
    const stream = pageStreams[index];
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`;
    objects[streamId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
  }
  objects[2] = `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pageStreams.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

if (typeof document !== "undefined") {
  const form = document.querySelector("#guide-form");
  const notes = document.querySelector("#notes");
  const notesCount = document.querySelector("#notes-count");
  const error = document.querySelector("#form-error");
  const result = document.querySelector("#result-section");
  let latestGuide = null;

  notes.addEventListener("input", () => {
    notesCount.textContent = `${notes.value.length} / ${NOTES_LIMIT}`;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.hidden = true;
    try {
      const values = new FormData(form);
      latestGuide = createStudyGuide({
        videoUrl: values.get("videoUrl"),
        subject: values.get("subject"),
        topic: values.get("topic"),
        notes: values.get("notes")
      });
      document.querySelector("#guide-content").innerHTML = renderGuide(latestGuide);
      result.hidden = false;
      document.querySelector("#result-title").textContent = `Your ${latestGuide.subject.toLowerCase()} guide is ready.`;
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (problem) {
      error.textContent = problem.message;
      error.hidden = false;
    }
  });

  document.querySelector("#download-pdf").addEventListener("click", () => {
    if (!latestGuide) return;
    const bytes = createPdfBytes(latestGuide);
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${latestGuide.topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "study-guide"}.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
