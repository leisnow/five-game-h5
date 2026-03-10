/**
 * GameState 单元测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GameState, PLAYER } from '@/core/GameState';

describe('GameState', () => {
  let game: GameState;
  const BOARD_SIZE = 15;
  const WIN_COUNT = 5;

  beforeEach(() => {
    game = new GameState(BOARD_SIZE, WIN_COUNT);
  });

  describe('初始化', () => {
    it('应该创建15x15的空棋盘', () => {
      expect(game.board.length).toBe(BOARD_SIZE);
      expect(game.board[0].length).toBe(BOARD_SIZE);

      // 检查所有位置都是空的
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          expect(game.board[row][col]).toBe(PLAYER.NONE);
        }
      }
    });

    it('应该设置黑方为先手', () => {
      expect(game.currentPlayer).toBe(PLAYER.BLACK);
    });

    it('游戏初始状态应该未结束', () => {
      expect(game.isGameOver).toBe(false);
      expect(game.winner).toBe(PLAYER.NONE);
    });

    it('历史记录应该为空', () => {
      expect(game.history).toEqual([]);
    });

    it('应该正确设置棋盘大小和获胜连子数', () => {
      expect(game.boardSize).toBe(BOARD_SIZE);
      expect(game.winCount).toBe(WIN_COUNT);
    });
  });

  describe('落子功能', () => {
    it('应该能在空位置落子', () => {
      const result = game.placeStone(7, 7);
      expect(result).toBe(true);
      expect(game.board[7][7]).toBe(PLAYER.BLACK);
    });

    it('落子后应该切换玩家', () => {
      game.placeStone(7, 7);
      expect(game.currentPlayer).toBe(PLAYER.WHITE);

      game.placeStone(7, 8);
      expect(game.currentPlayer).toBe(PLAYER.BLACK);
    });

    it('不能在已有棋子的位置落子', () => {
      game.placeStone(7, 7);
      const result = game.placeStone(7, 7);
      expect(result).toBe(false);
    });

    it('不能在超出边界的位置落子', () => {
      expect(game.placeStone(-1, 0)).toBe(false);
      expect(game.placeStone(0, -1)).toBe(false);
      expect(game.placeStone(BOARD_SIZE, 0)).toBe(false);
      expect(game.placeStone(0, BOARD_SIZE)).toBe(false);
    });

    it('落子应该记录到历史', () => {
      game.placeStone(7, 7);
      expect(game.history.length).toBe(1);
      expect(game.history[0]).toEqual({
        row: 7,
        col: 7,
        player: PLAYER.BLACK
      });
    });
  });

  describe('胜负判断', () => {
    it('应该检测横向五连', () => {
      // 黑方横向五连
      for (let i = 0; i < 5; i++) {
        game.placeStone(7, i);
        if (i < 4) game.placeStone(8, i); // 白方落子
      }

      expect(game.isGameOver).toBe(true);
      expect(game.winner).toBe(PLAYER.BLACK);
    });

    it('应该检测纵向五连', () => {
      // 黑方纵向五连
      for (let i = 0; i < 5; i++) {
        game.placeStone(i, 7);
        if (i < 4) game.placeStone(i, 8); // 白方落子
      }

      expect(game.isGameOver).toBe(true);
      expect(game.winner).toBe(PLAYER.BLACK);
    });

    it('应该检测左上到右下斜向五连', () => {
      // 黑方斜向五连
      for (let i = 0; i < 5; i++) {
        game.placeStone(i, i);
        if (i < 4) game.placeStone(i, i + 1); // 白方落子
      }

      expect(game.isGameOver).toBe(true);
      expect(game.winner).toBe(PLAYER.BLACK);
    });

    it('应该检测右上到左下斜向五连', () => {
      // 黑方斜向五连
      for (let i = 0; i < 5; i++) {
        game.placeStone(i, 4 - i);
        if (i < 4) game.placeStone(i, 5 - i); // 白方落子
      }

      expect(game.isGameOver).toBe(true);
      expect(game.winner).toBe(PLAYER.BLACK);
    });

    it('游戏结束后不能继续落子', () => {
      // 创建横向五连
      for (let i = 0; i < 5; i++) {
        game.placeStone(7, i);
        if (i < 4) game.placeStone(8, i);
      }

      // 尝试继续落子
      const result = game.placeStone(9, 9);
      expect(result).toBe(false);
    });
  });

  describe('悔棋功能', () => {
    it('应该能悔棋', () => {
      game.placeStone(7, 7);
      game.placeStone(7, 8);

      const result = game.undo();
      expect(result).toBe(true);
      expect(game.board[7][8]).toBe(PLAYER.NONE);
      expect(game.currentPlayer).toBe(PLAYER.WHITE);
      expect(game.history.length).toBe(1);
    });

    it('没有历史记录时不能悔棋', () => {
      const result = game.undo();
      expect(result).toBe(false);
    });

    it('悔棋应该恢复游戏状态', () => {
      // 创建获胜局面
      for (let i = 0; i < 5; i++) {
        game.placeStone(7, i);
        if (i < 4) game.placeStone(8, i);
      }

      expect(game.isGameOver).toBe(true);

      // 悔棋
      game.undo();
      expect(game.isGameOver).toBe(false);
      expect(game.winner).toBe(PLAYER.NONE);
    });
  });

  describe('重置功能', () => {
    it('应该重置所有游戏状态', () => {
      // 进行一些落子
      game.placeStone(7, 7);
      game.placeStone(7, 8);
      game.placeStone(8, 7);

      // 重置
      game.reset();

      // 检查状态
      expect(game.currentPlayer).toBe(PLAYER.BLACK);
      expect(game.isGameOver).toBe(false);
      expect(game.winner).toBe(PLAYER.NONE);
      expect(game.history).toEqual([]);

      // 检查棋盘为空
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          expect(game.board[row][col]).toBe(PLAYER.NONE);
        }
      }
    });
  });

  describe('平局判断', () => {
    it('棋盘满时应该判定为平局', () => {
      // 使用特殊模式填满棋盘，避免形成五连
      // 使用3格一循环的模式：黑黑白黑黑白...
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          const index = row * BOARD_SIZE + col;
          const player = index % 3 === 2 ? PLAYER.WHITE : PLAYER.BLACK;
          game.board[row][col] = player;
        }
      }

      // 手动设置最后一个位置触发检查
      game.board[BOARD_SIZE - 1][BOARD_SIZE - 1] = PLAYER.NONE;
      game.currentPlayer = PLAYER.BLACK;
      game.placeStone(BOARD_SIZE - 1, BOARD_SIZE - 1);

      expect(game.isGameOver).toBe(true);
      expect(game.winner).toBe(PLAYER.NONE);
    });
  });

  describe('不同棋盘大小', () => {
    it('应该支持9x9棋盘', () => {
      const smallGame = new GameState(9, 5);
      expect(smallGame.boardSize).toBe(9);
      expect(smallGame.board.length).toBe(9);
      expect(smallGame.board[0].length).toBe(9);
    });

    it('应该支持19x19棋盘', () => {
      const largeGame = new GameState(19, 5);
      expect(largeGame.boardSize).toBe(19);
      expect(largeGame.board.length).toBe(19);
      expect(largeGame.board[0].length).toBe(19);
    });
  });
});
