
const searchInput = document.querySelector("#toolSearch");
const toolCards = document.querySelectorAll(".tool-card");
const toolCount = document.querySelector(".tool-count");
const searchResult = document.querySelector("#searchResult");

function searchTools() {
    const keyword = searchInput.value.trim().toLowerCase();

    let visibleCount = 0;

    toolCards.forEach(card => {
        const text = (
            card.textContent + " " +
            (card.dataset.search || "")
        ).toLowerCase();

        const matched = text.includes(keyword);

        card.hidden = !matched;

        if (matched) {
            visibleCount++;
        }
    });

    toolCount.textContent = `${visibleCount} TOOLS`;

    if (visibleCount === 0) {
        searchResult.textContent = "該当するツールが見つかりませんでした。";
    } else if (keyword) {
        searchResult.textContent = `${visibleCount}件のツールが見つかりました。`;
    } else {
        searchResult.textContent = "";
    }
}

searchInput.addEventListener("input", searchTools);
