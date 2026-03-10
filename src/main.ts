/**
 * 应用入口文件
 */

import { GameController } from '@/ui/GameController';
import { BOARD_SIZE_PRESETS } from '@/core/GameConfig';
import './style.css';

// 创建应用HTML结构
const app = document.getElementById('app');
if (!app) {
  throw new Error('找不到应用根元素');
}

// 生成棋盘大小选项
const boardSizeOptions = BOARD_SIZE_PRESETS.map((preset, index) => {
  const selected = index === 2 ? 'selected' : ''; // 默认选中15x15
  return `<option value="${preset.size}-${preset.winCount}" ${selected}>${preset.label}</option>`;
}).join('');

app.innerHTML = `
  <div class="container">
    <!-- 游戏标题 -->
    <h1 class="title">五子棋</h1>

    <!-- 游戏信息面板 -->
    <div class="info-panel">
      <div class="current-player">
        当前玩家: <span id="currentPlayer" class="player-black">黑方</span>
      </div>
      <div class="controls">
        <select id="boardSizeSelect" class="board-size-select">
          ${boardSizeOptions}
        </select>
        <button id="restartBtn" class="btn">重新开始</button>
        <button id="undoBtn" class="btn">悔棋</button>
      </div>
    </div>

    <!-- 棋盘容器 -->
    <div class="board-container">
      <canvas id="gameBoard"></canvas>
    </div>

    <!-- 游戏结果提示 -->
    <div id="gameResult" class="game-result hidden"></div>
  </div>
`;

// 获取DOM元素
const canvas = document.getElementById('gameBoard') as HTMLCanvasElement;
const currentPlayerEl = document.getElementById('currentPlayer') as HTMLElement;
const restartBtn = document.getElementById('restartBtn') as HTMLButtonElement;
const undoBtn = document.getElementById('undoBtn') as HTMLButtonElement;
const gameResultEl = document.getElementById('gameResult') as HTMLElement;
const boardSizeSelect = document.getElementById('boardSizeSelect') as HTMLSelectElement;

// 初始化游戏控制器
new GameController(canvas, currentPlayerEl, restartBtn, undoBtn, gameResultEl, boardSizeSelect);
