function injectButton() {
	if (document.getElementById("sudokuSolveBtn")) return;

	const button = document.createElement("button");
	button.id = "sudokuSolveBtn";
	button.innerText = "Solve Mini Sudoku";

	button.style.position = "fixed";
	button.style.top = "15px";
	button.style.right = "20px";
	button.style.zIndex = "9999";
	button.style.padding = "8px 14px";
	button.style.background = "#0a66c2";
	button.style.color = "white";
	button.style.border = "none";
	button.style.borderRadius = "6px";
	button.style.cursor = "pointer";

	button.onclick = solveSudoku;

	document.body.appendChild(button);
	main();
}

async function main() {
	await solveSudoku();

	setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/pinpoint/";
    }, 5000);
}

async function waitForGrid() {
	while (true) {
		const cells = [...document.querySelectorAll("[data-cell-idx]")];
		if (cells.length === 36) return cells;
		await new Promise(resolve => setTimeout(resolve, 300));
	}
}

async function waitForKeypad() {
	while (true) {
		const buttons = [...document.querySelectorAll("button")].filter(b => {
			const text = b.innerText.trim();
			return text.startsWith("1") ||
				   text.startsWith("2") ||
				   text.startsWith("3") ||
				   text.startsWith("4") ||
				   text.startsWith("5") ||
				   text.startsWith("6");
		});

		if (buttons.length >= 6) return buttons.slice(0, 6);

		await new Promise(resolve => setTimeout(resolve, 300));
	}
}

function isValid(grid, index, number) {
	const row = Math.floor(index / 6);
	const col = index % 6;

	for (let i = 0; i < 6; i++) {
		if (grid[row * 6 + i] === number) return false;
		if (grid[i * 6 + col] === number) return false;
	}

	const boxRow = Math.floor(row / 2) * 2;
	const boxCol = Math.floor(col / 3) * 3;

	for (let r = 0; r < 2; r++) {
		for (let c = 0; c < 3; c++) {
			if (grid[(boxRow + r) * 6 + boxCol + c] === number) return false;
		}
	}

	return true;
}

function solveGrid(grid, index = 0) {
	if (index === 36) return true;

	if (grid[index] !== 0) return solveGrid(grid, index + 1);

	for (let num = 1; num <= 6; num++) {
		if (isValid(grid, index, num)) {
			grid[index] = num;

			if (solveGrid(grid, index + 1)) return true;

			grid[index] = 0;
		}
	}

	return false;
}

function click(element) {
	if (!element) return;

	element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
	element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
	element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

async function solveSudoku() {
	const cells = await waitForGrid();
	const keypad = await waitForKeypad();

	const grid = new Array(36).fill(0);

	cells.forEach(cell => {
		const index = parseInt(cell.dataset.cellIdx);
		const value = cell.innerText.trim();

		if (value) grid[index] = parseInt(value);
	});

	solveGrid(grid);

	for (let i = 0; i < 36; i++) {
		if (!cells[i].innerText.trim()) {
			click(cells[i]);
			await new Promise(r => setTimeout(r, 40));

			click(keypad[grid[i] - 1]);
			await new Promise(r => setTimeout(r, 40));
		}
	}

	console.log("Sudoku solved");
}

setInterval(injectButton, 1000);
