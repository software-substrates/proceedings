"use strict";

/**
 * Copy text to the clipboard, showing transient feedback in the button's label.
 * @param {HTMLElement} button - The button which triggered the copy.
 * @param {String} text - The text to copy.
 * @param {String} label - The button's resting label, restored afterwards.
 * @return {undefined} - Nothing.
 */
function copyWithFeedback(button, text, label) {
    navigator.clipboard.writeText(text).then(function () {
        button.textContent = "Copied!";
    }, function () {
        button.textContent = "Copy failed";
    }).finally(function () {
        setTimeout(function () {
            button.textContent = label;
        }, 2000);
    });
}

/**
 * Parse the fields of a simple BibTeX entry into a key, a map of field values and their raw source text.
 * @param {String} text - The BibTeX source of a single entry.
 * @return {Object} - {key: String, fields: Object} where fields maps field name to {raw: String, value: String}.
 */
function parseBibtexEntry(text) {
    const keyMatch = /@\w+\{([^,]+),/.exec(text);
    const fields = {};
    const fieldRegex = /^\s*(\w+)\s*=\s*(.*?),?\s*$/gm;
    let match;
    while ((match = fieldRegex.exec(text)) !== null) {
        const raw = match[2];
        const braced = /^\{(.*)\}$/.exec(raw);
        fields[match[1]] = {raw: raw, value: braced ? braced[1] : raw};
    }
    return {key: keyMatch ? keyMatch[1].trim() : "Substrates", fields: fields};
}

/**
 * Build an @inproceedings entry for one paper, drawing venue details from the page's @proceedings entry.
 * @param {HTMLElement} paper - The paper's ".paper" element.
 * @param {Object} proceedings - The parsed @proceedings entry, as returned by parseBibtexEntry.
 * @return {String} - The BibTeX source for the paper.
 */
function buildPaperBibtex(paper, proceedings) {
    const titleLink = paper.querySelector(".paper-title a");
    const fullTitle = titleLink.textContent.trim();
    const numberMatch = /^Paper\s+(\d+)/.exec(fullTitle);
    const title = fullTitle.replace(/^Paper\s+\d+\s*[:\-–]\s*/, "");
    const authorsText = paper.querySelector(".paper-authors").textContent.replace(/^\s*Authors?:\s*/, "").trim();
    const authors = authorsText.split(/\s*,\s*|\s+and\s+/).filter(function (name) {
        return name.length > 0;
    }).join(" and ");
    const key = proceedings.key + (numberMatch ? "-P" + numberMatch[1] : "");
    const pf = proceedings.fields;
    const lines = [
        ["author", "{" + authors + "}"],
        ["title", "{" + title + "}"]
    ];
    if (pf.title) {
        lines.push(["booktitle", pf.title.raw]);
    }
    ["year", "month", "address"].forEach(function (name) {
        if (pf[name]) {
            lines.push([name, pf[name].raw]);
        }
    });
    lines.push(["url", "{" + new URL(titleLink.getAttribute("href"), document.baseURI).href.replace(/ /g, "%20") + "}"]);
    const body = lines.map(function (line) {
        return "  " + line[0].padEnd(13) + "= " + line[1];
    }).join(",\n");
    return "@inproceedings{" + key + ",\n" + body + "\n}";
}

/**
 * Attach a one-click "Copy" handler to every BibTeX block's button on the page, and add a "Copy BibTeX Ref" button
 * to the right of each paper's title.
 * @return {undefined} - Nothing.
 */
function bindBibtexCopyButtons() {
    const mainCode = document.querySelector(".bibtex code");
    document.querySelectorAll(".bibtex").forEach(function (block) {
        const button = block.querySelector(".bibtex-copy");
        const code = block.querySelector("code");
        button.addEventListener("click", function () {
            copyWithFeedback(button, code.textContent.trim(), "Copy");
        });
    });
    if (mainCode) {
        const proceedings = parseBibtexEntry(mainCode.textContent);
        document.querySelectorAll(".paper").forEach(function (paper) {
            const titleBlock = paper.querySelector(".paper-title");
            if (titleBlock && paper.querySelector(".paper-title a") && paper.querySelector(".paper-authors")) {
                const label = "Copy BibTeX Ref";
                const button = document.createElement("button");
                button.type = "button";
                button.className = "bibtex-copy bibtex-paper-copy";
                button.textContent = label;
                button.addEventListener("click", function () {
                    copyWithFeedback(button, buildPaperBibtex(paper, proceedings), label);
                });
                titleBlock.appendChild(button);
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", bindBibtexCopyButtons);
