import { makeMove } from "./game.js";
import { printBoard } from "./engine.js";


const COLORS = {
    W: 'white',
    B: 'black'
}

const ICONS = {
    black:
    {
        pawn: '♟',
        knight: '♞',
        bishop: '♝',
        rook: '♜',
        queen: '♛',
        king: '♚',
    },
    white: {
        pawn: '♙',
        knight: '♘',
        bishop: '♗',
        rook: '♖',
        queen: '♕',
        king: '♔'
    }
}



const validityFunctions = {
    "♖": isValidRookMove,
    "♜": isValidRookMove,
    "♘": isValidKnightMove,
    "♞": isValidKnightMove,
    "♗": isValidBishopMove,
    "♝": isValidBishopMove,
    "♕": isValidQueenMove,
    "♛": isValidQueenMove,
    "♔": isValidKingMove,
    "♚": isValidKingMove,
    "♙": isValidPawnMove,
    "♟": isValidPawnMove,
};

// Function to check if a move is valid
export function isValidMove(game, move) {

    // Reject out-of-board coordinates, empty origins and no-op moves.
    const inBounds = (row, col) => Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row < 8 && col >= 0 && col < 8;
    if (!inBounds(move.fromRow, move.fromCol) || !inBounds(move.toRow, move.toCol)) return false;
    if (!game.board.board[move.fromRow][move.fromCol]) return false;
    if (move.fromRow === move.toRow && move.fromCol === move.toCol) return false;

    // User can't move a piece to a place where it's own piece is present
    if (game.board.board[move.toRow][move.toCol]) {
        if (game.currentPlayer === game.board.board[move.toRow][move.toCol].color) {
            return false;
        }
    }

    let isValid = validityFunctions[game.board.board[move.fromRow][move.fromCol].icon](game, move);

    // console.log("valid 1: ", JSON.stringify(isValid))
    
    if (isValid === true) {
        isValid = isValid && !isIllegalMove(game, move);
        // console.log("valid: ", JSON.stringify(isValid))
    }

   
    return isValid;
}
 
// Function to check if a rook move is valid
export function isValidRookMove(game, move) {
    // Check if the move is horizontal or vertical
    if (move.fromRow === move.toRow || move.fromCol === move.toCol) {
        // Check if there are any pieces in the way
        if (move.fromRow === move.toRow) {
            const start = Math.min(move.fromCol, move.toCol) + 1;
            const end = Math.max(move.fromCol, move.toCol);

            for (let col = start; col < end; col++) {
                if (game.board.board[move.fromRow][col]) {
                    return false;
                }
            }
        } else {
            const start = Math.min(move.fromRow, move.toRow) + 1;
            const end = Math.max(move.fromRow, move.toRow);

            for (let row = start; row < end; row++) {
                if (game.board.board[row][move.fromCol]) {
                    return false;
                }
            }
        }

        return true;
    }

    return false;
}

// Function to check if a knight move is valid
export function isValidKnightMove(game, move) {
    // Check if the move is L-shaped
    const rowDiff = Math.abs(move.toRow - move.fromRow);
    const colDiff = Math.abs(move.toCol - move.fromCol);

    return (
        (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2)
    );
}

// Function to check if a bishop move is valid
export function isValidBishopMove(game, move) {
    // Check if the move is diagonal
    const rowDiff = Math.abs(move.toRow - move.fromRow);
    const colDiff = Math.abs(move.toCol - move.fromCol);

    if (rowDiff === colDiff && (rowDiff > 0 || colDiff > 0)) {
        // Check if there are any pieces in the way
        const rowDir = move.toRow > move.fromRow ? 1 : -1;
        const colDir = move.toCol > move.fromCol ? 1 : -1;
        let row = move.fromRow + rowDir;
        let col = move.fromCol + colDir;
        while (row !== move.toRow && col !== move.toCol) {
            if (game.board.board[row][col]) {
                return false;
            }

            row += rowDir;
            col += colDir;
        }

        return true;
    }

    return false;
}

// Function to check if a queen move is valid
export function isValidQueenMove(game, move) {
    // Queen move is valid if it's a valid rook move or a valid bishop move
    return (
        isValidRookMove(game, move) ||
        isValidBishopMove(game, move)
    );
}

// Function to check if a king move is valid
export function isValidKingMove(game, move) {

    // Check if the move is one square away horizontally, vertically, or diagonally
    const rowDiff = Math.abs(move.toRow - move.fromRow);
    const colDiff = Math.abs(move.toCol - move.fromCol);

    return (
        (rowDiff === 1 && colDiff === 0) ||
        (rowDiff === 0 && colDiff === 1) ||
        (rowDiff === 1 && colDiff === 1)
    );
}

// Function to check if a pawn move is valid
export function isValidPawnMove(game, move) {

    const direction = game.currentPlayer=='white' ? -1 : 1;

    // Check if it's a valid pawn move one square forward
    if (move.fromCol === move.toCol && move.toRow === move.fromRow + direction && game.board.board[move.toRow][move.toCol] === null) {
        return true;
    }

    // Check if it's a valid pawn move two squares forward from the starting position
    if (
        (
            (direction === -1 && move.fromRow === 6) ||
            (direction === 1 && move.fromRow === 1)
        ) &&
        move.fromCol === move.toCol &&
        move.toRow === move.fromRow + 2 * direction &&
        game.board.board[move.toRow][move.toCol] === null &&
        game.board.board[move.fromRow + direction][move.fromCol] === null
    ) {
        return true;
    }

    // Check if it's a valid pawn capture move
    if (
        Math.abs(move.toCol - move.fromCol) === 1 &&
        move.toRow === move.fromRow + direction &&
        game.board.board[move.toRow][move.toCol] &&
        game.board.board[move.toRow][move.toCol].color !== game.currentPlayer
    ) {
        return true;
    }

    return false;
}

export function isPawnPromotion(game, move){
    if (game.board.board[move.fromRow][move.fromCol] && game.board.board[move.fromRow][move.fromCol].icon === ICONS[game.currentPlayer].pawn){
        if(
            (game.currentPlayer===COLORS.W && move.toRow===0) ||
            (game.currentPlayer===COLORS.B && move.toRow===7)
            
        ) return true;
    }
    return false;
}


// Function to check for checkmate
export function isCheckmate(game) {
    // Find the positions of both kings
    let kingPosition = null;

    let pieces = [];

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (
                game.board.board[row][col] &&
                game.currentPlayer === game.board.board[row][col].color
            ) {
                pieces.push([game.board.board[row][col], row, col]);
            }

            if (
                game.board.board[row][col] &&
                (
                    (game.currentPlayer === "black" && game.board.board[row][col].icon === "♚") ||
                    (game.currentPlayer === "white" && game.board.board[row][col].icon === "♔")
                )
            ) {
                kingPosition = {
                    row: row,
                    col: col,
                };
            }
        }
    }

    // Check if the current player's king is in check
    if (isKingThreatened(kingPosition, game)) {
        // Check if the current player has any valid move that can remove the check
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                for (let i = 0; i < pieces.length; i++) {
                    if (isValidMove(
                        game,
                        {
                            fromRow: pieces[i][1],
                            fromCol: pieces[i][2],
                            toRow: row,
                            toCol: col
                        }
                    )) {
                        return false;
                    }
                }
            }
        }

        return true; // No move can remove the check, it's checkmate
    }

    return false; // White king is not in checkmate
}


// Function to check if the king is threatened
export function isKingThreatened(kingPosition, game) {
    if (!kingPosition) return false;
    const kingColor = game.currentPlayer;
    const attackerColor = kingColor === COLORS.W ? COLORS.B : COLORS.W;
    const previousTurn = game.currentPlayer;
    game.currentPlayer = attackerColor;

    try {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = game.board.board[row][col];
                if (!piece || piece.color !== attackerColor) continue;
                const validator = validityFunctions[piece.icon];
                if (validator && validator(game, {
                    fromRow: row, fromCol: col,
                    toRow: kingPosition.row, toCol: kingPosition.col
                })) return true;
            }
        }
        return false;
    } finally {
        game.currentPlayer = previousTurn;
    }
}

export function isCheck(game) {
    let kingPosition = null;

    const kingIcon = game.currentPlayer === "black" ? "♚" : "♔";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = game.board.board[row][col];

            if (piece && piece.icon === kingIcon) {
                kingPosition = { row, col };
                break;
            }
        }

        if (kingPosition) break;
    }

    return isKingThreatened(kingPosition, game);
}

// Function to check for stalemate
export function isStalemate(game) {
    // Getting position of all the pieces of the current player
    let pieces = [];


    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (
                game.board.board[row][col] &&
                game.currentPlayer === game.board.board[row][col].color
            ) {
                pieces.push([game.board.board[row][col], row, col]);
            }
        }
    }

    // Going through all the squares present on the chess board
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            // Checking if any piece of the current player can move to this particular square
            for (let i = 0; i < pieces.length; i++) {
                if (isValidMove(
                    game,
                    {
                        fromRow: pieces[i][1],
                        fromCol: pieces[i][2],
                        toRow: row,
                        toCol: col
                    }
                )) {
                    return false;
                }
            }
        }
    }

    return true; // No valid moves available, it's stalemate
}

// Function to check if the move is legal
function isIllegalMove(game, move) {
    const movingColor = game.board.board[move.fromRow][move.fromCol]?.color;
    if (!movingColor) return true;

    const dummy = JSON.parse(JSON.stringify(game));
    dummy.selectedSquare = { row: move.fromRow, col: move.fromCol };
    dummy.currentPlayer = movingColor;
    makeMove(dummy, move.toRow, move.toCol);

    let kingPosition = null;
    const kingIcon = movingColor === COLORS.B ? ICONS.black.king : ICONS.white.king;
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (dummy.board.board[row][col]?.icon === kingIcon) {
                kingPosition = { row, col };
                break;
            }
        }
        if (kingPosition) break;
    }
    if (!kingPosition) return true;

    dummy.currentPlayer = movingColor;
    return isKingThreatened(kingPosition, dummy);
}
