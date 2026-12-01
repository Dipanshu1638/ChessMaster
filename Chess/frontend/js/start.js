import { ChessGame } from './game.js';

const roomIdInput = document.getElementById('room_id');
const createButton = document.getElementById('create');
const joinButton = document.getElementById('join');
const playButton = document.getElementById('play');
const info = document.getElementById('info-container');

async function createRoom(event) {
  event.preventDefault();
  try {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Please log in first.');
    const game = new ChessGame();
    const response = await fetch(`${window.CHESS_CONFIG.API_URL}/games/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ game: JSON.stringify(game) }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not create game.');
    window.location.href = `./index.html?${encodeURIComponent(result.obj.gameId)}`;
  } catch (error) {
    if (info) info.textContent = error.message;
    else alert(error.message);
  }
}

function joinRoom(event) {
  event.preventDefault();
  const gameId = roomIdInput.value.trim();
  if (!gameId) return;
  window.location.href = `./index.html?${encodeURIComponent(gameId)}`;
}

function playWithComputer(event) {
  event.preventDefault();
  window.location.href = './computer.html';
}

createButton.addEventListener('click', createRoom);
joinButton.addEventListener('click', joinRoom);
playButton.addEventListener('click', playWithComputer);
