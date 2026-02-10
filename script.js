"use strict";

/*
  REST API assignment
  Merriam-Webster Collegiate Dictionary
*/

const apiKey = "522a650c-a570-4062-a588-804cb2167c45";
const baseUrl = "https://dictionaryapi.com/api/v3/references/collegiate/json/";

// DOM
const input = document.getElementById("termInput");
const button = document.getElementById("searchBtn");
const result = document.getElementById("result");

// initial message
result.innerHTML = "<p>type a word above to start.</p>";

// events
button.addEventListener("click", searchWord);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchWord();
});

function setLoading(isLoading) {
  button.disabled = isLoading;
  input.disabled = isLoading;
  if (isLoading) result.innerHTML = "<p>loading...</p>";
}

function searchWord() {
  const word = input.value.trim();

  if (!word) {
    result.innerHTML = "<p>please enter a word.</p>";
    return;
  }

  setLoading(true);

  const url = `${baseUrl}${encodeURIComponent(word)}?key=${apiKey}`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => renderResult(word, data))
    .catch(() => {
      result.innerHTML = "<p>error fetching data.</p>";
    })
    .finally(() => setLoading(false));
}

function renderResult(word, data) {
  // suggestions
  if (Array.isArray(data) && typeof data[0] === "string") {
    const top = data.slice(0, 8);

    result.innerHTML = `
      <p>no exact match for <strong>${escapeHtml(word)}</strong>.</p>
      <div class="suggestions">
        ${top
          .map(
            (s) =>
              `<button class="suggestion-btn" type="button" data-term="${escapeHtml(
                s
              )}">${escapeHtml(s)}</button>`
          )
          .join("")}
      </div>
    `;

    document.querySelectorAll(".suggestion-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.getAttribute("data-term");
        searchWord();
      });
    });

    return;
  }

  // no results
  if (!Array.isArray(data) || data.length === 0) {
    result.innerHTML = "<p>no results found.</p>";
    return;
  }

  // first entry + first definition
  const entry = data[0];
  const displayWord = entry?.hwi?.hw
    ? String(entry.hwi.hw).replace(/\*/g, "")
    : word;

  const definition =
    Array.isArray(entry?.shortdef) && entry.shortdef.length > 0
      ? entry.shortdef[0]
      : "no definition found.";

  result.innerHTML = `
    <h2>${escapeHtml(displayWord)}</h2>
    <p>${escapeHtml(definition)}</p>
  `;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[ch];
  });
}
