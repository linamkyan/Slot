import * as PIXI from 'pixi.js';

window.addEventListener('load', () => {
  const SYMBOLS = ['🍒', '🍋', '⭐', '💎', '🔔'];
  const REEL_WIDTH = 160;
  const SYMBOL_SIZE = 140;
  const REELS_COUNT = 3;
  const ROWS_COUNT = 3;

  const app = new PIXI.Application({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: 0x1a0a2e,
    resizeTo: window
  });
  document.getElementById('game-container').appendChild(app.view);

  let isSpinning = false;
  let isAutoSpin = false;
  let lightsRotation = 0;
  let winningSymbols = [];
  let balance = 1000;
  let currentWin = 0;
  let currentBet = 10;

  const background = createBackground();
  app.stage.addChild(background);

  const titleText = createTitle();
  app.stage.addChild(titleText);

  const payTable = createPayTable();
  app.stage.addChild(payTable);

  const slotFrame = createSlotFrame();
  app.stage.addChild(slotFrame);

  const reelsContainer = new PIXI.Container();
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  reelsContainer.x = centerX - (REEL_WIDTH * REELS_COUNT) / 2;
  reelsContainer.y = centerY - (SYMBOL_SIZE * ROWS_COUNT) / 2;
  app.stage.addChild(reelsContainer);

  const maskPadding = 8;
  const mask = new PIXI.Graphics();
  mask.beginFill(0xffffff);
  mask.drawRect(
    centerX - (REEL_WIDTH * REELS_COUNT) / 2 + maskPadding,
    centerY - (SYMBOL_SIZE * ROWS_COUNT) / 2 + maskPadding,
    REEL_WIDTH * REELS_COUNT - maskPadding * 2,
    SYMBOL_SIZE * ROWS_COUNT - maskPadding * 2
  );
  mask.endFill();
  reelsContainer.mask = mask;
  app.stage.addChild(mask);

  const reels = [];
  for (let i = 0; i < REELS_COUNT; i++) {
    const reel = createReel(i);
    reels.push(reel);
    reelsContainer.addChild(reel.container);
  }

  const bottomPanel = createBottomPanel();
  app.stage.addChild(bottomPanel);

  const spinButton = createSpinButton();
  app.stage.addChild(spinButton);

  const resultText = createResultText();
  app.stage.addChild(resultText);

  const fullscreenButton = createFullscreenButton();
  app.stage.addChild(fullscreenButton);

  function createTitle() {
    const text = new PIXI.Text('SLOT', {
      fontSize: 56,
      fill: 0xffd700,
      fontWeight: 'bold',
      stroke: 0xff6600,
      strokeThickness: 4,
      dropShadow: true,
      dropShadowDistance: 3,
      dropShadowColor: 0x000000
    });
    text.anchor.set(0.5);
    text.x = window.innerWidth / 2;
    text.y = 50;
    return text;
  }

  function createBackground() {
    const bg = new PIXI.Container();
    
    const gradient = new PIXI.Graphics();
    gradient.beginFill(0x1a0a2e);
    gradient.drawRect(0, 0, window.innerWidth, window.innerHeight);
    gradient.endFill();
    
    const stars = [];
    for (let i = 0; i < 60; i++) {
      const star = new PIXI.Graphics();
      const size = Math.random() * 2 + 1;
      star.beginFill(0xffd700, Math.random() * 0.5 + 0.3);
      star.drawCircle(0, 0, size);
      star.endFill();
      star.x = Math.random() * window.innerWidth;
      star.y = Math.random() * window.innerHeight;
      star.vx = (Math.random() - 0.5) * 0.2;
      star.vy = (Math.random() - 0.5) * 0.2;
      star.twinkleSpeed = Math.random() * 0.05 + 0.02;
      star.twinkleOffset = Math.random() * Math.PI * 2;
      stars.push(star);
      bg.addChild(star);
    }
    bg.stars = stars;
    
    bg.addChildAt(gradient, 0);
    return bg;
  }

  function createPayTable() {
    const table = new PIXI.Container();
    table.x = 40;
    table.y = 120;
    
    const itemHeight = 35;
    const payouts = [
      ['🔔', 'x50'],
      ['💎', 'x25'],
      ['⭐', 'x10'],
      ['🍋', 'x5'],
      ['🍒', 'x2']
    ];
    
    const titleHeight = 40;
    const paddingTop = 20;
    const paddingBottom = 20;
    const totalHeight = titleHeight + paddingTop + (payouts.length * itemHeight) + paddingBottom;
    
    const bg = new PIXI.Graphics();
    bg.lineStyle(3, 0xffd700);
    bg.beginFill(0x000000, 0.8);
    bg.drawRoundedRect(0, 0, 200, totalHeight, 10);
    bg.endFill();
    table.addChild(bg);
    
    const title = new PIXI.Text('PAYTABLE', {
      fontSize: 18,
      fill: 0xffd700,
      fontWeight: 'bold'
    });
    title.x = 100 - title.width / 2;
    title.y = 10;
    table.addChild(title);
    
    let yPos = titleHeight + paddingTop;
    payouts.forEach(([symbol, payout]) => {
      const row = new PIXI.Container();
      
      const symbolsText = new PIXI.Text(`${symbol} ${symbol} ${symbol}`, {
        fontSize: 22,
        fill: 0xffffff
      });
      symbolsText.x = 15;
      row.addChild(symbolsText);
      
      const payoutText = new PIXI.Text(payout.toString(), {
        fontSize: 20,
        fill: 0xffff00,
        fontWeight: 'bold'
      });
      payoutText.x = 145;
      row.addChild(payoutText);
      
      row.y = yPos;
      table.addChild(row);
      yPos += itemHeight;
    });
    
    return table;
  }

  function createSlotFrame() {
    const frame = new PIXI.Container();
    
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const gridWidth = REEL_WIDTH * REELS_COUNT;
    const gridHeight = SYMBOL_SIZE * ROWS_COUNT;
    const padding = 20;
    
    const shadow = new PIXI.Graphics();
    shadow.beginFill(0x000000, 0.5);
    shadow.drawRoundedRect(
      centerX - gridWidth / 2 - padding - 10,
      centerY - gridHeight / 2 - padding - 10,
      gridWidth + (padding + 10) * 2,
      gridHeight + (padding + 10) * 2,
      30
    );
    shadow.endFill();
    shadow.alpha = 0.6;
    
    const outerFrame = new PIXI.Graphics();
    outerFrame.lineStyle(14, 0xffd700);
    outerFrame.beginFill(0x2a1a4a);
    outerFrame.drawRoundedRect(
      centerX - gridWidth / 2 - padding,
      centerY - gridHeight / 2 - padding,
      gridWidth + padding * 2,
      gridHeight + padding * 2,
      25
    );
    outerFrame.endFill();
    
    const innerBorder = new PIXI.Graphics();
    innerBorder.lineStyle(8, 0xffd700);
    innerBorder.beginFill(0x1a0a2e);
    innerBorder.drawRoundedRect(
      centerX - gridWidth / 2,
      centerY - gridHeight / 2,
      gridWidth,
      gridHeight,
      12
    );
    innerBorder.endFill();
    
    frame.lights = [];
    const lightsRadiusX = gridWidth / 2 + padding + 30;
    const lightsRadiusY = gridHeight / 2 + padding + 30;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * lightsRadiusX;
      const y = centerY + Math.sin(angle) * lightsRadiusY;
      
      const light = new PIXI.Graphics();
      const colors = [0xff0000, 0xff00ff, 0x00ffff, 0xffff00];
      light.beginFill(colors[i % 4]);
      light.drawCircle(0, 0, 5);
      light.endFill();
      light.x = x;
      light.y = y;
      
      frame.lights.push(light);
      frame.addChild(light);
    }
    
    frame.addChild(shadow, outerFrame, innerBorder);
    return frame;
  }

  function createBottomPanel() {
    const panel = new PIXI.Container();
    const panelY = window.innerHeight - 130;
    panel.y = panelY;
    
    const bg = new PIXI.Graphics();
    bg.lineStyle(3, 0xffd700);
    bg.beginFill(0x0a0a1a, 0.9);
    bg.drawRect(0, 0, window.innerWidth, 130);
    bg.endFill();
    panel.addChild(bg);
    
    const centerX = window.innerWidth / 2;
    const gap = 20;
    const balanceWidth = 200;
    const winWidth = 200;
    const autoWidth = 140;
    
    const totalWidth = balanceWidth + winWidth + autoWidth + (gap * 2);
    const startX = centerX - totalWidth / 2;
    
    const balanceBox = createInfoBox('BALANCE', balance.toString(), startX, 25, balanceWidth);
    const winBox = createInfoBox('WIN', '0', startX + balanceWidth + gap, 25, winWidth);
    
    const autoButton = createControlButton('AUTO', startX + balanceWidth + winWidth + (gap * 2), 35, 0x7b00ff);
    autoButton.on('pointerdown', () => {
      isAutoSpin = !isAutoSpin;
      autoButton.children[1].text = isAutoSpin ? 'STOP' : 'AUTO';
      autoButton.children[0].tint = isAutoSpin ? 0xff6600 : 0xffffff;
      
      if (isAutoSpin && !isSpinning) {
        onSpin();
      }
    });
    
    panel.addChild(balanceBox, winBox, autoButton);
    panel.balanceText = balanceBox.valueText;
    panel.winText = winBox.valueText;
    
    return panel;
  }

  function createInfoBox(label, value, x, y, width) {
    const box = new PIXI.Container();
    box.x = x;
    box.y = y;
    
    const bg = new PIXI.Graphics();
    bg.lineStyle(3, 0xffd700);
    bg.beginFill(0x1a0a2e);
    bg.drawRoundedRect(0, 0, width, 70, 10);
    bg.endFill();
    box.addChild(bg);
    
    const labelText = new PIXI.Text(label, {
      fontSize: 16,
      fill: 0xcccccc,
      fontWeight: 'bold'
    });
    labelText.x = width / 2 - labelText.width / 2;
    labelText.y = 10;
    box.addChild(labelText);
    
    const valueText = new PIXI.Text(value, {
      fontSize: 28,
      fill: 0xffff00,
      fontWeight: 'bold'
    });
    valueText.anchor.set(0.5);
    valueText.x = width / 2;
    valueText.y = 50;
    box.addChild(valueText);
    box.valueText = valueText;
    
    return box;
  }

  function createControlButton(label, x, y, color) {
    const button = new PIXI.Container();
    button.x = x;
    button.y = y;
    
    const bg = new PIXI.Graphics();
    bg.lineStyle(3, 0xffd700);
    bg.beginFill(color);
    bg.drawRoundedRect(0, 0, 140, 55, 10);
    bg.endFill();
    button.addChild(bg);
    
    const text = new PIXI.Text(label, {
      fontSize: 24,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    text.anchor.set(0.5);
    text.x = 70;
    text.y = 27;
    button.addChild(text);
    
    button.interactive = true;
    button.buttonMode = true;
    
    button.on('pointerover', () => {
      bg.tint = 0xccccff;
      button.scale.set(1.02);
    });
    
    button.on('pointerout', () => {
      bg.tint = 0xffffff;
      button.scale.set(1);
    });
    
    return button;
  }

  function createSpinButton() {
    const button = new PIXI.Container();
    button.x = window.innerWidth - 120;
    button.y = window.innerHeight - 120;
    
    const outerCircle = new PIXI.Graphics();
    outerCircle.lineStyle(5, 0xffd700);
    outerCircle.beginFill(0x7b00ff);
    outerCircle.drawCircle(0, 0, 55);
    outerCircle.endFill();
    
    const innerGlow = new PIXI.Graphics();
    innerGlow.lineStyle(3, 0xff00ff, 0.5);
    innerGlow.drawCircle(0, 0, 48);
    
    const text = new PIXI.Text('SPIN', {
      fontSize: 18,
      fill: 0xffffff,
      fontWeight: 'bold'
    });
    text.anchor.set(0.5);
    
    button.addChild(outerCircle, innerGlow, text);
    button.interactive = true;
    button.buttonMode = true;
    
    button.on('pointerdown', () => {
      if (!isSpinning) {
        onSpin();
        button.scale.set(0.9);
        setTimeout(() => button.scale.set(1), 100);
        outerCircle.alpha = 0.5;
        text.alpha = 0.5;
      }
    });
    
    button.on('pointerover', () => {
      if (!isSpinning) {
        outerCircle.tint = 0xccccff;
        button.scale.set(1.1);
      }
    });
    
    button.on('pointerout', () => {
      outerCircle.tint = 0xffffff;
      if (!isSpinning) button.scale.set(1);
    });
    
    button.outerCircle = outerCircle;
    button.textElement = text;
    
    return button;
  }

  function createFullscreenButton() {
    const button = new PIXI.Container();
    button.x = window.innerWidth - 80;
    button.y = 20;
    
    const bg = new PIXI.Graphics();
    bg.lineStyle(3, 0xffd700);
    bg.beginFill(0x1a0a2e, 0.9);
    bg.drawRoundedRect(0, 0, 60, 60, 10);
    bg.endFill();
    button.addChild(bg);
    
    const icon = new PIXI.Text('⛶', {
      fontSize: 36,
      fill: 0xffd700,
      fontWeight: 'bold'
    });
    icon.anchor.set(0.5);
    icon.x = 30;
    icon.y = 30;
    button.addChild(icon);
    
    button.interactive = true;
    button.buttonMode = true;
    
    button.on('pointerdown', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen error:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });
    
    button.on('pointerover', () => {
      bg.tint = 0xccccff;
      button.scale.set(1.05);
    });
    
    button.on('pointerout', () => {
      bg.tint = 0xffffff;
      button.scale.set(1);
    });
    
    return button;
  }

  function createReel(index) {
    const container = new PIXI.Container();
    container.x = index * REEL_WIDTH;
    
    const symbols = [];
    for (let row = 0; row < 3; row++) {
      const symbol = createSymbol(getRandomSymbol());
      symbol.y = row * SYMBOL_SIZE;
      symbol.baseY = row * SYMBOL_SIZE;
      symbol.rowIndex = row;
      symbols.push(symbol);
      container.addChild(symbol);
    }
    
    return {
      container,
      symbols,
      spinning: false,
      scrollOffset: 0,
      scrollSpeed: 0,
      targetSymbols: []
    };
  }

  function createSymbol(emoji) {
    const container = new PIXI.Container();
    
    const text = new PIXI.Text(emoji, {
      fontSize: 90,
      align: 'center'
    });
    text.anchor.set(0.5);
    text.x = REEL_WIDTH / 2;
    text.y = SYMBOL_SIZE / 2;
    
    container.addChild(text);
    
    return container;
  }

  function getRandomSymbol() {
    return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  }

  function createResultText() {
    const text = new PIXI.Text('', {
      fontSize: 64,
      fill: 0xffff00,
      fontWeight: 'bold',
      stroke: 0xff0000,
      strokeThickness: 6,
      dropShadow: true,
      dropShadowDistance: 5,
      dropShadowColor: 0x000000,
      dropShadowBlur: 10
    });
    text.anchor.set(0.5);
    text.x = window.innerWidth / 2;
    text.y = window.innerHeight / 2 - 280;
    return text;
  }

  async function onSpin() {
    if (isSpinning) return;
    
    if (balance < currentBet) {
      resultText.text = 'You need more money!';
      resultText.style.fill = 0xff0000;
      resultText.alpha = 1;
      setTimeout(() => {
        resultText.alpha = 0;
      }, 2000);
      isAutoSpin = false;
      return;
    }
    
    balance -= currentBet;
    bottomPanel.balanceText.text = balance.toString();
    
    isSpinning = true;
    resultText.text = '';
    resultText.alpha = 0;
    currentWin = 0;
    bottomPanel.winText.text = '0';
    winningSymbols = [];
    
    reels.forEach((reel) => {
      reel.spinning = true;
      reel.scrollSpeed = 5;
      reel.targetSymbols = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];
    });
    
    for (let i = 0; i < REELS_COUNT; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      reels[i].spinning = false;
      reels[i].scrollSpeed = 0;
      reels[i].scrollOffset = 0;
      
      reels[i].symbols.forEach((symbol, row) => {
        symbol.baseY = row * SYMBOL_SIZE;
        symbol.y = row * SYMBOL_SIZE;
        symbol.children[0].text = reels[i].targetSymbols[row];
        symbol.alpha = 1;
      });
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
    checkWin();
    
    isSpinning = false;
    
    spinButton.outerCircle.alpha = 1;
    spinButton.textElement.alpha = 1;
    
    if (isAutoSpin && balance >= currentBet) {
      setTimeout(() => onSpin(), 1500);
    } else if (isAutoSpin && balance < currentBet) {
      isAutoSpin = false;
      bottomPanel.children.forEach(child => {
        if (child.children[1] && child.children[1].text === 'STOP') {
          child.children[1].text = 'AUTO';
          child.children[0].tint = 0xffffff;
        }
      });
    }
  }

  app.ticker.add(() => {
    if (background.stars) {
      background.stars.forEach((star) => {
        star.x += star.vx;
        star.y += star.vy;
        
        if (star.x < 0) star.x = window.innerWidth;
        if (star.x > window.innerWidth) star.x = 0;
        if (star.y < 0) star.y = window.innerHeight;
        if (star.y > window.innerHeight) star.y = 0;
        
        star.alpha = 0.3 + Math.sin(Date.now() * star.twinkleSpeed + star.twinkleOffset) * 0.4;
      });
    }
    
    lightsRotation += 0.04;
    slotFrame.lights.forEach((light, i) => {
      const offset = Math.sin(lightsRotation + i * 0.5) * 0.5 + 0.5;
      light.alpha = offset * 0.7 + 0.3;
      light.scale.set(offset * 0.4 + 0.6);
    });
    
    reels.forEach(reel => {
      if (reel.spinning) {
        reel.scrollSpeed = Math.min(reel.scrollSpeed + 0.5, 25);
        reel.scrollOffset += reel.scrollSpeed;
        
        reel.symbols.forEach(symbol => {
          symbol.y = symbol.baseY + reel.scrollOffset;
          symbol.alpha = 0.7;
          
          if (symbol.y > SYMBOL_SIZE * 3) {
            symbol.y -= SYMBOL_SIZE * 3;
            symbol.baseY -= SYMBOL_SIZE * 3;
            symbol.children[0].text = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          }
        });
      } else {
        if (reel.scrollSpeed > 0) {
          reel.scrollSpeed = Math.max(reel.scrollSpeed - 1, 0);
          reel.scrollOffset += reel.scrollSpeed;
          
          reel.symbols.forEach(symbol => {
            symbol.y = symbol.baseY + reel.scrollOffset;
          });
        } else {
          reel.scrollOffset = 0;
          reel.symbols.forEach(symbol => {
            symbol.y = symbol.baseY;
            symbol.alpha = 1;
          });
        }
      }
    });
    
    winningSymbols.forEach(symbol => {
      symbol.rotation = Math.sin(Date.now() * 0.004) * 0.08;
      const baseScale = 1;
      const pulseAmount = Math.sin(Date.now() * 0.006) * 0.12;
      symbol.scale.set(baseScale + pulseAmount);
    });
  });

  function checkWin() {
    const grid = reels.map(reel => reel.symbols.map(s => s.children[0].text));
    
    const payouts = {
      '🔔': 50,
      '💎': 25,
      '⭐': 10,
      '🍋': 5,
      '🍒': 2
    };
    
    let hasWin = false;
    let totalWin = 0;
    winningSymbols = [];
    
    for (let row = 0; row < 3; row++) {
      const line = [grid[0][row], grid[1][row], grid[2][row]];
      
      if (line[0] === line[1] && line[1] === line[2]) {
        hasWin = true;
        const winSymbol = line[0];
        const multiplier = payouts[winSymbol] || 1;
        const lineWin = currentBet * multiplier;
        totalWin += lineWin;
        
        winningSymbols.push(reels[0].symbols[row]);
        winningSymbols.push(reels[1].symbols[row]);
        winningSymbols.push(reels[2].symbols[row]);
      }
    }
    
    if (hasWin) {
      currentWin = totalWin;
      balance += currentWin;
      bottomPanel.balanceText.text = balance.toString();
      bottomPanel.winText.text = currentWin.toString();
      showWin();
    } else {
      currentWin = 0;
      bottomPanel.winText.text = '0';
      
      resultText.text = 'TRY AGAIN!';
      resultText.style.fill = 0xff6600;
      resultText.alpha = 1;
      
      setTimeout(() => {
        let alpha = 1;
        const fadeOut = setInterval(() => {
          alpha -= 0.05;
          if (alpha <= 0) {
            clearInterval(fadeOut);
            resultText.alpha = 0;
          } else {
            resultText.alpha = alpha;
          }
        }, 30);
      }, 1500);
    }
  }

  function showWin() {
    bottomPanel.balanceText.text = balance.toString();
    bottomPanel.winText.text = currentWin.toString();
    
    resultText.text = `WIN ${currentWin}!`;
    resultText.style.fill = 0xffff00;
    resultText.alpha = 1;
    
    const pulseText = () => {
      let scale = 1;
      let growing = true;
      
      const pulse = setInterval(() => {
        if (growing) {
          scale += 0.05;
          if (scale >= 1.3) growing = false;
        } else {
          scale -= 0.05;
          if (scale <= 1) growing = true;
        }
        resultText.scale.set(scale);
      }, 30);
      
      setTimeout(() => {
        clearInterval(pulse);
        resultText.scale.set(1);
        setTimeout(() => {
          let alpha = 1;
          const fadeOut = setInterval(() => {
            alpha -= 0.05;
            if (alpha <= 0) {
              clearInterval(fadeOut);
              resultText.alpha = 0;
            } else {
              resultText.alpha = alpha;
            }
          }, 30);
        }, 1000);
      }, 2500);
    };
    
    pulseText();
    
    winningSymbols.forEach((symbol, i) => {
      setTimeout(() => {
        const glow = new PIXI.Graphics();
        glow.beginFill(0xffff00, 0.4);
        glow.drawCircle(REEL_WIDTH / 2, SYMBOL_SIZE / 2, 70);
        glow.endFill();
        symbol.addChildAt(glow, 0);
        
        setTimeout(() => {
          symbol.removeChild(glow);
        }, 2500);
      }, i * 100);
    });
  }
});