// ===== Mock Dataset (Documents) =====
const documents = [
  {
    id: 1,
    text: "Information retrieval is the process of obtaining resources relevant to an information need."
  },
  {
    id: 2,
    text: "The Boolean model is a classic retrieval model in information retrieval."
  },
  {
    id: 3,
    text: "Vector Space Model represents documents as vectors for ranking."
  },
  {
    id: 4,
    text: "Precision and Recall are common evaluation metrics in information retrieval systems."
  },
  {
    id: 5,
    text: "Tokenization and indexing are important steps in the IR pipeline."
  }
];

// ===== Utility Functions =====
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(word => word.length > 1);
}

function termFrequency(tokens) {
  const tf = {};
  tokens.forEach(token => {
    tf[token] = (tf[token] || 0) + 1;
  });
  return tf;
}

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let key in vecA) {
    if (vecB[key]) {
      dotProduct += vecA[key] * vecB[key];
    }
    normA += vecA[key] ** 2;
  }

  for (let key in vecB) {
    normB += vecB[key] ** 2;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ===== Search Function =====
function search() {
  const queryInput = document.getElementById("query");
  const resultsDiv = document.getElementById("results");
  const infoDiv = document.getElementById("info");

  const query = queryInput.value.trim();
  if (!query) {
    resultsDiv.innerHTML = "<p>Please enter a search query.</p>";
    infoDiv.innerHTML = "";
    return;
  }

  const startTime = performance.now();

  const queryTokens = tokenize(query);
  const queryTF = termFrequency(queryTokens);

  const results = [];

  documents.forEach(doc => {
    const docTokens = tokenize(doc.text);
    const docTF = termFrequency(docTokens);

    const score = cosineSimilarity(queryTF, docTF);

    if (score > 0) {
      results.push({
        text: highlightTerms(doc.text, queryTokens),
        score: score.toFixed(4)
      });
    }
  });

  results.sort((a, b) => b.score - a.score);

  const endTime = performance.now();

  // ===== Output =====
  infoDiv.innerHTML = `
    ⏱ Time: ${(endTime - startTime).toFixed(2)} ms |
    📄 Results: ${results.length}
  `;

  if (results.length === 0) {
    resultsDiv.innerHTML = "<p>No relevant documents found.</p>";
    return;
  }

  resultsDiv.innerHTML = results
    .map(
      r => `
      <div class="result">
        <p>${r.text}</p>
        <p class="score">Score: ${r.score}</p>
      </div>
    `
    )
    .join("");
}

// ===== Highlight Search Terms =====
function highlightTerms(text, terms) {
  let highlighted = text;
  terms.forEach(term => {
    const regex = new RegExp(`(${term})`, "gi");
    highlighted = highlighted.replace(regex, "<mark>$1</mark>");
  });
  return highlighted;
}

// ===== Enter Key Support =====
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("query");
  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      search();
    }
  });
});
