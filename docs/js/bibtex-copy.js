"use strict";

/**
 * Attach a one-click "Copy" handler to every BibTeX block's button on the page.
 * @return {undefined} - Nothing.
 */
function bindBibtexCopyButtons() {
    document.querySelectorAll(".bibtex").forEach(function (block) {
        const button = block.querySelector(".bibtex-copy");
        const code = block.querySelector("code");
        button.addEventListener("click", function () {
            navigator.clipboard.writeText(code.textContent.trim()).then(function () {
                button.textContent = "Copied!";
            }, function () {
                button.textContent = "Copy failed";
            }).finally(function () {
                setTimeout(function () {
                    button.textContent = "Copy";
                }, 2000);
            });
        });
    });
}

document.addEventListener("DOMContentLoaded", bindBibtexCopyButtons);
