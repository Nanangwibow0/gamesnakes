let provider;
let signer;
let userAddress;
let score = 0;

const contractAddress = "0xdCeBdb365A1E67587E86fe1B9485Ac2266f4160b"; // Ganti sesuai kontrakmu
const abi = [
  {
    inputs: [{ internalType: "uint256", name: "_score", type: "uint256" }],
    name: "mint",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  }
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const mintBtn = document.getElementById("mint");
const bgMusic = document.getElementById("bgMusic");
const eatSound = document.getElementById("eatSound");

const grid = 20;
let count = 0;
let snake = { x: 160, y: 160, dx: grid, dy: 0, cells: [], maxCells: 4 };
let frog = { x: 320, y: 320 };

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function resetGame() {
  snake = { x: 160, y: 160, dx: grid, dy: 0, cells: [], maxCells: 4 };
  frog = { x: getRandomInt(0, 20) * grid, y: getRandomInt(0, 20) * grid };
  score = 0;
  scoreDisplay.textContent = "Score: 0";
}

function gameLoop() {
  requestAnimationFrame(gameLoop);

  if (++count < 4) return;
  count = 0;

  snake.x += snake.dx;
  snake.y += snake.dy;

  if (snake.x < 0 || snake.x >= canvas.width || snake.y < 0 || snake.y >= canvas.height) {
    resetGame();
    return;
  }

  snake.cells.unshift({ x: snake.x, y: snake.y });

  if (snake.cells.length > snake.maxCells) {
    snake.cells.pop();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "green";
  ctx.fillRect(frog.x, frog.y, grid - 1, grid - 1);

  ctx.fillStyle = "lime";
  snake.cells.forEach((cell, index) => {
    ctx.fillRect(cell.x, cell.y, grid - 1, grid - 1);

    if (cell.x === frog.x && cell.y === frog.y) {
      snake.maxCells++;
      score++;
      eatSound.play();
      scoreDisplay.textContent = "Score: " + score;
      frog.x = getRandomInt(0, 20) * grid;
      frog.y = getRandomInt(0, 20) * grid;
    }

    for (let i = index + 1; i < snake.cells.length; i++) {
      if (cell.x === snake.cells[i].x && cell.y === snake.cells[i].y) {
        resetGame();
      }
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && snake.dx === 0) {
    snake.dx = -grid;
    snake.dy = 0;
  } else if (e.key === "ArrowUp" && snake.dy === 0) {
    snake.dy = -grid;
    snake.dx = 0;
  } else if (e.key === "ArrowRight" && snake.dx === 0) {
    snake.dx = grid;
    snake.dy = 0;
  } else if (e.key === "ArrowDown" && snake.dy === 0) {
    snake.dy = grid;
    snake.dx = 0;
  }
});

document.getElementById("connect").addEventListener("click", async () => {
  if (window.ethereum) {
    provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    userAddress = await signer.getAddress();
    mintBtn.disabled = false;
    alert("Wallet connected: " + userAddress);
  } else {
    alert("Install MetaMask!");
  }
});

mintBtn.addEventListener("click", async () => {
  if (!signer || score === 0) return alert("No score or wallet not connected.");

  const contract = new ethers.Contract(contractAddress, abi, signer);
  try {
    const tx = await contract.mint(score);
    await tx.wait();
    alert(`Minted score: ${score}`);
  } catch (err) {
    alert("Mint failed: " + err.message);
  }
});

gameLoop();
