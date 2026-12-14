
document.addEventListener("DOMContentLoaded", () => {
    const coffeeGrid = document.getElementById("coffeeGrid");
    const totalCoffees = document.getElementById("totalCoffees");
    const totalVotes = document.getElementById("totalVotes");
    const leadingCoffee = document.getElementById("leadingCoffee");
    const leaderBanner = document.getElementById("leaderBanner");
    const leaderMessage = document.getElementById("leaderMessage");
    const statusMessage = document.getElementById("statusMessage");

    const coffeeLiquid = document.getElementById("coffeeLiquid");
    const brewProgress = document.getElementById("brewProgress");
    const brewPercent = document.getElementById("brewPercent");
    const brewMessage = document.getElementById("brewMessage");

    let coffees = [];
    const votingItems = new Set();

    const coffeeDetails = {
        Espresso: {
            emoji: "☕",
            description: "Bold, rich and wonderfully intense."
        },
        Cappuccino: {
            emoji: "☕",
            description: "Creamy milk foam with a strong coffee heart."
        },
        Latte: {
            emoji: "🥛",
            description: "Smooth espresso blended with silky milk."
        },
        Mocha: {
            emoji: "🍫",
            description: "A delicious combination of coffee and chocolate."
        },
        Americano: {
            emoji: "🖤",
            description: "A simple, smooth and classic coffee."
        },
        Macchiato: {
            emoji: "✨",
            description: "Espresso with a delicate touch of milk."
        }
    };

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function getDetails(name) {
        return coffeeDetails[name] || {
            emoji: "☕",
            description: "Discover your next favourite coffee."
        };
    }

    async function loadCoffees() {
        try {
            const response = await fetch("/items");

            if (!response.ok) {
                throw new Error("Unable to load coffees.");
            }

            coffees = await response.json();
            renderCoffees();
        } catch (error) {
            console.error(error);
            if (statusMessage) {
                statusMessage.textContent =
                    "Unable to load coffees. Please refresh the page.";
            }
        }
    }

    function renderCoffees() {
        const sortedCoffees = [...coffees].sort(
            (a, b) => b.votes - a.votes || a.id - b.id
        );

        const total = coffees.reduce(
            (sum, coffee) => sum + Number(coffee.votes),
            0
        );

        const leader = sortedCoffees[0];

        if (totalCoffees) {
            totalCoffees.textContent = coffees.length;
        }

        if (totalVotes) {
            totalVotes.textContent = total;
        }

        if (leadingCoffee) {
            leadingCoffee.textContent = leader ? leader.name : "—";
        }

        if (leaderBanner && leaderMessage) {
            if (leader) {
                leaderBanner.hidden = false;
                leaderMessage.textContent =
                    `${leader.name} is currently leading with ${leader.votes} votes!`;
            } else {
                leaderBanner.hidden = true;
            }
        }

        if (!coffeeGrid) return;

        coffeeGrid.innerHTML = sortedCoffees.map((coffee, index) => {
            const details = getDetails(coffee.name);
            const isLeader = index === 0 && coffee.votes > 0;
            const isVoting = votingItems.has(coffee.id);

            return `
                <article class="coffee-card ${isLeader ? "leader-card" : ""}">
                    ${isLeader
                        ? '<div class="leader-tag">👑 COMMUNITY FAVOURITE</div>'
                        : ""
                    }

                    <div class="coffee-emoji">${details.emoji}</div>

                    <h3>${escapeHTML(coffee.name)}</h3>

                    <p class="coffee-description">
                        ${escapeHTML(details.description)}
                    </p>

                    <div class="vote-count">
                        <span class="vote-number">${coffee.votes}</span>
                        <span class="vote-label">
                            ${coffee.votes === 1 ? "vote" : "votes"}
                        </span>
                    </div>

                    <button
                        class="vote-button"
                        data-id="${coffee.id}"
                        ${isVoting ? "disabled" : ""}
                    >
                        ${isVoting ? "Voting..." : "Vote for this ☕"}
                    </button>
                </article>
            `;
        }).join("");
    }

    async function voteForCoffee(id) {
        if (votingItems.has(id)) return;

        votingItems.add(id);
        renderCoffees();

        try {
            const response = await fetch(`/items/${id}/vote`, {
                method: "POST"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Vote failed.");
            }

            const updatedCoffee = result.item || result;

            coffees = coffees.map(coffee =>
                coffee.id === updatedCoffee.id
                    ? updatedCoffee
                    : coffee
            );

            if (statusMessage) {
                statusMessage.textContent =
                    `Your vote for ${updatedCoffee.name} has been counted! ❤️`;
            }

            renderCoffees();

        } catch (error) {
            console.error(error);

            if (statusMessage) {
                statusMessage.textContent =
                    "Something went wrong. Please try again.";
            }
        } finally {
            votingItems.delete(id);
            renderCoffees();
        }
    }

    if (coffeeGrid) {
        coffeeGrid.addEventListener("click", event => {
            const button = event.target.closest(".vote-button");

            if (!button) return;

            const id = Number(button.dataset.id);

            if (Number.isInteger(id)) {
                voteForCoffee(id);
            }
        });
    }

    // SCROLL-TO-BREW COFFEE ANIMATION
    function updateBrewAnimation() {
        const voteSection = document.getElementById("vote-section");

        if (!voteSection || !coffeeLiquid) return;

        const sectionTop = voteSection.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        const startPoint = windowHeight * 0.9;
        const endPoint = windowHeight * 0.1;

        let progress =
            (startPoint - sectionTop) / (startPoint - endPoint);

        progress = Math.max(0, Math.min(1, progress));

        const percentage = Math.round(progress * 100);

        // Fill the coffee cup
        coffeeLiquid.style.height = `${percentage}%`;

        if (brewProgress) {
            brewProgress.style.width = `${percentage}%`;
        }

        if (brewPercent) {
            brewPercent.textContent = `${percentage}%`;
        }

        if (brewMessage) {
            if (percentage === 100) {
                brewMessage.textContent =
                    "☕ PERFECT! YOUR COFFEE IS FULLY BREWED!";
            } else if (percentage >= 70) {
                brewMessage.textContent =
                    "Almost ready! Just a little more... ☕";
            } else if (percentage >= 35) {
                brewMessage.textContent =
                    "Your coffee is brewing beautifully...";
            } else if (percentage > 0) {
                brewMessage.textContent =
                    "The first drops are pouring in! ☕";
            } else {
                brewMessage.textContent =
                    "Scroll down and watch your coffee fill!";
            }
        }
    }

    window.addEventListener("scroll", updateBrewAnimation);
    window.addEventListener("resize", updateBrewAnimation);

    loadCoffees().then(updateBrewAnimation);
});
