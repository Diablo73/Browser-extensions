function injectButton() {
    if (document.getElementById("zipSolverBtn")) return;

    const button = document.createElement("button");
    button.id = "zipSolverBtn";
    button.innerText = "Solve Zip";

    button.style.position = "fixed";
    button.style.top = "60px";
    button.style.right = "20px";
    button.style.zIndex = "9999";
    button.style.padding = "8px 14px";
    button.style.background = "#2ecc71";
    button.style.color = "white";
    button.style.border = "none";
    button.style.borderRadius = "6px";
    button.style.cursor = "pointer";

    button.onclick = solveZip;
    document.body.appendChild(button);
	main();
}

async function main() {
	await solveZip();

	// setTimeout(() => {
    //     window.location.href = "https://www.linkedin.com/games/mini-sudoku/";
    // }, 5000);
}

async function solveZip() {
    console.clear();

    const cells = [...document.querySelectorAll("[data-cell-idx]")];
    const n = Math.sqrt(cells.length);

    const grid = Array.from({ length: n }, () => Array(n).fill(null));
    const numbers = {};

    cells.forEach(cell => {
        const idx = +cell.dataset.cellIdx;
        const r = Math.floor(idx / n);
        const c = idx % n;

        const val = cell.innerText.trim();
        grid[r][c] = val && !isNaN(val) ? +val : 0;

        if (grid[r][c] > 0) {
            numbers[grid[r][c]] = { r, c };
        }
    });

    const maxNum = Math.max(...Object.keys(numbers).map(Number));

    const visited = Array.from({ length: n }, () => Array(n).fill(false));

    const start = numbers[1];

    const path = [];

    const success = dfs(start.r, start.c, 1, 1);

    if (!success) {
        console.log("❌ No solution");
        return;
    }

    console.log("✅ Path:", path);

    const moves = pathToMoves(path);
    console.log("➡️ Moves:", moves);

    await playMoves(moves);

    function dfs(r, c, currentNum, steps) {
        visited[r][c] = true;
        path.push({ r, c });

        // if cell has number, must match order
        if (grid[r][c] > 0 && grid[r][c] !== currentNum) {
            visited[r][c] = false;
            path.pop();
            return false;
        }

        // if this cell is correct next number
        if (grid[r][c] === currentNum && currentNum < maxNum) {
            currentNum++;
        }

        // finish condition: all cells visited + reached last number
        if (steps === n * n && currentNum === maxNum) {
            return true;
        }

        const dirs = [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0]
        ];

        for (let [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;

            if (
                nr >= 0 && nc >= 0 &&
                nr < n && nc < n &&
                !visited[nr][nc]
            ) {
                if (dfs(nr, nc, currentNum, steps + 1)) {
                    return true;
                }
            }
        }

        visited[r][c] = false;
        path.pop();
        return false;
    }
}

function pathToMoves(path) {
    const moves = [];

    for (let i = 1; i < path.length; i++) {
        const dr = path[i].r - path[i - 1].r;
        const dc = path[i].c - path[i - 1].c;

        if (dr === 1) moves.push("ArrowDown");
        if (dr === -1) moves.push("ArrowUp");
        if (dc === 1) moves.push("ArrowRight");
        if (dc === -1) moves.push("ArrowLeft");
    }

    return moves;
}

async function playMoves(moves) {
    document.body.focus();

    for (let key of moves) {
        console.log("➡️", key);

        document.dispatchEvent(new KeyboardEvent("keydown", {
            key,
            code: key,
            bubbles: true
        }));

        await sleep(50);
    }
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

setInterval(injectButton, 2000);