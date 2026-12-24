<!DOCTYPE html>
<html lang="zh-TW">
<head>
<link rel="manifest" href="manifest.json">
<!-- 針對蘋果 iPhone 的全螢幕與圖示支援 -->
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="apple-touch-icon" href="icon.png">
<script src="https://accounts.google.com/gsi/client" async defer></script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Fliqlo Style Flip Clock & Zen Timer</title>

<!-- 引入 Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@700&family=Noto+Serif+JP:wght@400;700&family=Playfair+Display+SC:wght@400;700&display=swap" rel="stylesheet">

<style>
    :root {
        --current-stage-color: #ffffff; 
    }

    html { overflow: hidden; }
    body {
        margin: 0; padding: 0; position: relative; /* 兩者一起避免超出畫面的元素把手機版面撐寬 */
        background-color: #000000;
        display: flex; justify-content: center; align-items: center;
        height: 100dvh; width: 100vw;
        overflow: hidden;
        font-family: 'Oswald', sans-serif; 
        transition: background-color 2s ease;
    }

    /* ===== 動態宇宙背景模組 ===== */
    #universe-layer { 
        position: absolute; inset: 0; z-index: -2; pointer-events: none; overflow: hidden; /* 避免星空層把手機版面撐寬 */
        transition: opacity 0.5s ease;
    }
    
    #stars-container {
        position: absolute; inset: -100%; 
        transform-origin: 20% 80%;
        animation: rotateSky 14400s linear infinite; 
        opacity: 0; transition: opacity 2s ease;
    }
    /* 修正物理引擎：台灣（北半球）星空為逆時針旋轉 */
    @keyframes rotateSky { 100% { transform: rotate(-360deg); } }

    /* 魔法：利用少數圖層發散無數陰影，取代原本的 .star 設定 */
    .star-layer {
        position: absolute;
        top: 0; left: 0;
        background: transparent;
        border-radius: 50%;
    }

    /* 簡化版星空：三張和螢幕一樣大的靜態圖，兩張輪流明暗，不旋轉 */
    #stars-lite { position: absolute; inset: 0; opacity: 0; transition: opacity 2s ease; }
    #stars-lite canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    #stars-lite canvas:nth-child(2) { animation: twinkleLayer 4.5s infinite alternate ease-in-out; }
    #stars-lite canvas:nth-child(3) { animation: twinkleLayer 6.5s infinite alternate ease-in-out -3s; }
    body.lite-sky .whale-star { animation: none; }
    body.lite-sky .constellation { animation: constellationGlow 5s ease-in-out infinite alternate; }
    @keyframes constellationGlow { 0% { opacity: 0.4; } 100% { opacity: 0.7; } }

    @keyframes twinkleLayer {
    0% { opacity: 0.15; }
    100% { opacity: 1; }
}

    /* 調整北極星：縮小尺寸、柔化光暈，並加入微弱的呼吸動畫讓它融入星空 */
    #north-star {
        position: absolute; top: 80%; left: 20%;
        width: 2px; height: 2px; border-radius: 50%;
        background-color: var(--current-stage-color);
        box-shadow: 0 0 6px var(--current-stage-color), 0 0 10px var(--current-stage-color);
        transform: translate(-50%, -50%);
        z-index: -1; opacity: 0; 
        transition: opacity 2s ease, background-color 1s ease, box-shadow 1s ease;
        animation: northStarPulse 6s infinite alternate ease-in-out;
    }
    
    @keyframes northStarPulse {
        0% { filter: brightness(0.5); }
        100% { filter: brightness(1.2); }
    }
    #fireflies-layer { position: absolute; inset: 0; opacity: 0; transition: opacity 10s ease; }
    .firefly {
        position: absolute; width: 3px; height: 3px; border-radius: 50%;
        background-color: rgba(170, 255, 100, 0.9);
        box-shadow: 0 0 8px rgba(170, 255, 100, 1);
        animation: flicker 3s ease-in-out infinite alternate;
    }
    /* 🌟 新藍螢火蟲與沉金螢火蟲的特殊發光特效（更亮、更大） */
    /* 🌟 新增的呼吸閃爍特效動畫 */
@keyframes rarePulse {
    0% { transform: scale(1); opacity: 0.6; filter: brightness(1); }
    100% { transform: scale(1.3); opacity: 1; filter: brightness(1.6); }
}

/* 🌟 新藍螢火蟲：取消十字特效，大小不變，改為精緻的發亮藍 */
.firefly.rare-blue {
    background-color: #80d8ff; /* 發亮藍核心 */
    box-shadow: 0 0 8px #00b0ff, 0 0 15px rgba(0, 120, 255, 0.8);
    animation: rarePulse 1.2s ease-in-out infinite alternate;
    z-index: 2;
}
/* 確保徹底移除上一版的十字星芒 */
.firefly.rare-blue::after, .firefly.rare-blue::before {
    display: none;
}

/* 🌟 沉金螢火蟲：本體改為與尾焰一致的極致亮金色 */
.firefly.rare-gold {
    background-color: #ffea00; /* 本體變成亮金色 */
    box-shadow: 0 0 10px #ffea00, 0 0 20px #ffc400, 0 0 35px rgba(255, 171, 0, 0.8);
    animation: rarePulse 0.8s ease-in-out infinite alternate;
    z-index: 2;
}

/* 沉金尾焰 (維持你上一版成功的設定) */
.gold-trail {
    position: absolute; width: 2.5px; height: 2.5px; border-radius: 50%;
    background-color: #ffea00; box-shadow: 0 0 8px #ffc400;
    pointer-events: none; z-index: 1;
    animation: fadeTrail 1.2s ease-out forwards;
}
@keyframes fadeTrail {
    0% { opacity: 0.9; transform: scale(1); }
    100% { opacity: 0; transform: scale(0.2) translateY(-15px); }
}
    
    @keyframes flicker { 0% { opacity: 0.2; } 100% { opacity: 1; } }

    #shooting-stars-layer { position: absolute; inset: 0; opacity: 0; transition: opacity 2s ease; overflow: hidden;}
    .shooting-star { position: absolute; height: 1.5px; transform-origin: right center; opacity: 0; z-index: -1; border-radius: 2px 0 0 2px; }
    .shooting-star::before { content: ''; position: absolute; right: 0; top: 50%; transform: translate(50%, -50%); border-radius: 50%; }

    .shooting-star.normal { background: linear-gradient(to left, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 100%); }
    .shooting-star.normal::before { width: 2.5px; height: 2.5px; background: #fff; box-shadow: 0 0 4px 0.5px rgba(255,255,255,0.8); }

    .shooting-star.fire-green { background: linear-gradient(to left, rgba(110,255,120,0.9) 0%, rgba(110,255,120,0) 100%); height: 2px; }
    .shooting-star.fire-green::before { width: 3.5px; height: 3.5px; background: #eaffeb; box-shadow: 0 0 8px 1px #6eff78; }

    .shooting-star.fire-orange { background: linear-gradient(to left, rgba(255,140,0,0.9) 0%, rgba(255,140,0,0) 100%); height: 2px; }
    .shooting-star.fire-orange::before { width: 3.5px; height: 3.5px; background: #fff1dc; box-shadow: 0 0 10px 1.5px #ffa500; }

    .shooting-star.fire-bright { background: linear-gradient(to left, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%); height: 2px; }
    .shooting-star.fire-bright::before { width: 4px; height: 4px; background: #fff; box-shadow: 0 0 12px 2px #fff; }

    .satellite {
        position: absolute; width: 2.5px; height: 2.5px; background-color: #ffffff; border-radius: 50%;
        box-shadow: 0 0 4px rgba(255, 255, 255, 0.8); z-index: -1;
    }

    /* ===== 最終獎勵：星鯨 ===== */
    #whale-layer { position: absolute; inset: 0; overflow: hidden; opacity: 0; transition: opacity 3s ease; }
    .whale { position: absolute; width: min(62vh, 85vw); will-change: transform; }
    .whale svg { display: block; width: 100%; overflow: visible; animation: whaleBob 9s ease-in-out infinite alternate; }
    .whale-tail { transform-origin: 105px 80px; animation: whaleTail 4.5s ease-in-out infinite alternate; }
    .whale-fin { transform-origin: 262px 122px; animation: whaleFin 6s ease-in-out infinite alternate; }
    .whale-star { animation: whaleTwinkle 3s ease-in-out infinite alternate; }
    @keyframes whaleBob { 0% { transform: translateY(-6px) rotate(-2deg); } 100% { transform: translateY(8px) rotate(2deg); } }
    @keyframes whaleTail { 0% { transform: rotate(-7deg); } 100% { transform: rotate(8deg); } }
    @keyframes whaleFin { 0% { transform: rotate(-8deg); } 100% { transform: rotate(10deg); } }
    @keyframes whaleTwinkle { 0% { opacity: 0.45; } 100% { opacity: 1; } }

    .backlight {
        position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 45vw; height: 45vh; 
        background-color: var(--backlight-color, transparent); filter: blur(80px); opacity: 0; z-index: 0; pointer-events: none;
        transition: opacity 1s ease, background-color 2s ease; animation: pulseLight 4s infinite alternate ease-in-out; animation-play-state: paused;
    }
    @keyframes pulseLight { 0% { transform: translate(-50%, -50%) scale(0.9); opacity: 0.75; } 100% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; } }

    /* ===== 手動選單按鈕 ===== */
    .menu-btn {
        position: fixed; top: 25px; width: 40px; height: 40px; display: flex; justify-content: center; align-items: center;
        color: rgba(255,255,255,0.25); cursor: pointer; z-index: 1001; transition: color 0.3s, background 0.3s; border-radius: 8px;
    }
    .menu-btn:hover, .menu-btn:active { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.05); }
    .menu-btn svg { width: 26px; height: 26px; }
    .left-menu-btn { left: clamp(10px, 3vw, 20px); }
    .right-menu-btn { right: clamp(10px, 3vw, 20px); }


/* ⭐ 新增：階段表情符號選擇器樣式 (清除系統預設白底) */
    .stage-emoji-btn {
        -webkit-appearance: none; 
        appearance: none; 
        background: transparent; 
        border: 1px solid rgba(255, 255, 255, 0.1); 
        border-radius: 6px;
        font-size: 15px;
        cursor: pointer;
        padding: 6px 0;
        flex: 1;
        margin: 0 3px;
        transition: all 0.2s;
        text-align: center;
        color: #fff;
        outline: none; 
    }
    .stage-emoji-btn:first-child { margin-left: 0; }
    .stage-emoji-btn:last-child { margin-right: 0; }
    .stage-emoji-btn:hover { 
        background: rgba(255, 255, 255, 0.08); 
    }
    .stage-emoji-btn.active {
        background: rgba(139, 115, 85, 0.3);
        border-color: #8B7355;
        transform: translateY(-2px);
        box-shadow: 0 2px 8px rgba(139, 115, 85, 0.4);
    }

    
    /* ===== 主時鐘 UI (完全還原完美比例與黃金對稱) ===== */
    .clock-container { 
        position: relative;
        display: flex;
        transition: opacity 1s ease, cursor 0.3s; z-index: 10;
    }
    
    .main-cards {
        display: flex; gap: min(2vw, 2vh); position: relative;
    }

    .card-wrapper {
        position: relative; 
    }

    .flip-unit {
        position: relative; width: min(48vw, 45vh); height: min(62vw, 56vh);  
        border-radius: min(3vw, 3vh); background-color: #111111; 
        perspective: 1000px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.95);
    }
    .card {
        position: absolute; left: 0; width: 100%; height: 50%; background-color: inherit;
        color: #666666; font-size: min(45vw, 42vh); font-weight: 700; 
        display: flex; justify-content: center; overflow: hidden;
    }
    .card.top { top: 0; align-items: flex-end; transform-origin: bottom; border-radius: min(3vw, 3vh) min(3vw, 3vh) 0 0; }
    .card.bottom { bottom: 0; align-items: flex-start; transform-origin: top; border-radius: 0 0 min(3vw, 3vh) min(3vw, 3vh); }
    .card.top span { transform: translateY(calc(50% - 3.5%)); display: inline-block; }
    .card.bottom span { transform: translateY(calc(-50% - 3.5%)); display: inline-block; }
    .flip-unit::after {
        content: ''; position: absolute; top: 50%; left: 0; width: 100%; height: 2px;
        background-color: #000000; transform: translateY(-50%); z-index: 5;
    }

    .flip-unit.tiny {
        position: absolute;
        left: 100%;
        margin-left: min(2vw, 2vh);
        bottom: 0;
        width: min(10vw, 8.5vh); height: min(14vw, 12vh); 
        background-color: transparent; z-index: 20; box-shadow: none; 
        transition: clip-path 0.5s ease;
    }
    .flip-unit.tiny.flask-shape {
        clip-path: url(#flask-mask); -webkit-clip-path: url(#flask-mask);
    }

    /* 直式螢幕：右邊放不下燒瓶，改放在分鐘卡片下方 */
    @media (max-aspect-ratio: 113/100) {
        .flip-unit.tiny { left: auto; right: 0; bottom: auto; top: 100%; margin: min(3vw, 3vh) 0 0; width: min(14vw, 12vh); height: min(19vw, 16vh); }
        .tiny-sec-text { font-size: min(5.5vw, 5vh); }
    }

    .water-container { position: absolute; inset: 0; background-color: #1a1a1a; overflow: hidden; z-index: 1; opacity: 0; transition: opacity 1s ease; }
    /* 一定要是正方形：長方形旋轉時水面會上下跳，看起來就跟剩餘時間對不上 */
    .water-layer-1, .water-layer-2 { position: absolute; left: -150%; width: 400%; aspect-ratio: 1; top: 100%; border-radius: 46%; }
    
    .water-layer-1 { background-color: rgba(220, 220, 220, 0.35); animation: spinWave 5s linear infinite; z-index: 3; }
    .water-layer-2 { background-color: rgba(60, 60, 60, 0.9); border-radius: 47%; animation: spinWave 7s linear infinite; z-index: 2; }
    
    @keyframes spinWave {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    .tiny-sec-text {
        position: absolute; top: 15%; height: 85%; width: 100%;
        display: flex; align-items: center; justify-content: center;
        font-size: min(4vw, 3.5vh); color: #666666; font-weight: 700; z-index: 10;
        font-family: 'Oswald', sans-serif; text-shadow: 0 2px 5px rgba(0,0,0,0.95); 
        transition: opacity 0.5s ease;
    }
    .flip-unit.tiny::after { display: none; }

    .flip-top, .flip-bottom { z-index: 10; }
    .flip-unit:not(.tiny) .flip-top { animation: flipTop 0.4s ease-in forwards; }
    .flip-unit:not(.tiny) .flip-bottom { animation: flipBottom 0.4s ease-out 0.4s forwards; transform: rotateX(90deg); }

    @keyframes flipTop {
        0% { transform: rotateX(0deg); }
        100% { transform: rotateX(-90deg); }
    }
    @keyframes flipBottom {
        0% { transform: rotateX(90deg); }
        100% { transform: rotateX(0deg); }
    }

    .ampm {
        position: absolute; bottom: min(1.5vw, 1.5vh); left: min(2vw, 2vh); color: #555555; 
        font-size: min(4vw, 3.5vh); font-weight: 700; letter-spacing: 1px; z-index: 20; 
        transition: opacity 0.5s ease; pointer-events: none;
    }

    .mode-toggle {
        position: fixed; bottom: min(3vw, 25px); right: min(3vw, 30px);
        width: min(6vw, 45px); height: min(6vw, 45px); font-size: min(4.5vw, 35px);
        display: flex; justify-content: center; align-items: center; opacity: 0.3; cursor: pointer; transition: opacity 0.3s ease, transform 0.3s ease; z-index: 100;
    }
    .mode-toggle:hover { opacity: 0.9; transform: scale(1.1); }

    /* 放大手機上的可點範圍（外觀不變） */
    .mode-toggle::before, .reset-btn::before { content: ''; position: absolute; inset: -12px; }

    /* ===== 暫停時才出現的重置按鈕 ===== */
    .reset-btn {
        position: fixed; bottom: min(3vw, 25px); right: calc(min(3vw, 30px) + min(6vw, 45px) + 60px);
        height: min(6vw, 45px); min-height: 28px; padding: 0 12px; display: flex; align-items: center; gap: 6px;
        background: rgba(20, 20, 20, 0.6); border: 1px solid rgba(255,255,255,0.15); border-radius: 30px;
        color: #b5b5b5; font-family: 'Noto Serif JP', serif; font-size: 13px; letter-spacing: 1px; white-space: nowrap;
        cursor: pointer; z-index: 100; opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0.3s, color 0.2s, border-color 0.2s;
    }
    .reset-btn.show { opacity: 1; visibility: visible; }
    .reset-btn.confirm { color: #e74c3c; border-color: rgba(231,76,60,0.6); }

    /* ===== 模式 / 倒數 / 白噪音 面板 ===== */
    .mode-panel {
        position: fixed; right: min(3vw, 30px); bottom: calc(min(3vw, 25px) + min(6vw, 45px) + 16px);
        width: 280px; max-width: calc(100vw - 6vw); max-height: calc(100dvh - 100px); overflow-y: auto; box-sizing: border-box; padding: 16px;
        background: rgba(15, 15, 15, 0.9); backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px);
        border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; box-shadow: 0 10px 40px rgba(0,0,0,0.7);
        font-family: 'Noto Serif JP', serif; color: #b5b5b5; z-index: 1002;
        opacity: 0; visibility: hidden; transform: translateY(10px); transform-origin: bottom right;
        transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
    }
    .mode-panel.open { opacity: 1; visibility: visible; transform: none; }
    .panel-row { display: flex; gap: 6px; }
    .panel-label { font-size: 12px; color: #8B7355; font-weight: 700; letter-spacing: 1px; margin: 16px 0 8px; }
    .panel-btn {
        -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; min-height: 38px; padding: 0 2px;
        background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px;
        color: #b5b5b5; font-family: inherit; font-size: 13px; cursor: pointer; transition: background 0.2s, color 0.2s, border-color 0.2s;
    }
    .panel-btn:hover { background: rgba(255,255,255,0.1); }
    .panel-btn.active { background: rgba(139,115,85,0.6); border-color: #8B7355; color: #fff; }
    .panel-btn.remembered { border-color: #8B7355; }
    .panel-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    #stage-status { font-size: 12px; color: #888; text-align: center; margin-bottom: 10px; letter-spacing: 1px; }
    #cd-settings { display: none; margin-top: 12px; }
    #cd-settings.show { display: block; }
    .cd-stepper { margin: 8px 0; align-items: center; }
    .cd-stepper .panel-btn { flex: 0 0 48px; font-size: 18px; }
    .cd-stepper input {
        -moz-appearance: textfield; appearance: textfield; width: 52px; background: none; border: none; outline: none;
        color: #fff; font-family: 'Oswald', sans-serif; font-size: 28px; text-align: right;
    }
    .cd-stepper input::-webkit-inner-spin-button, .cd-stepper input::-webkit-outer-spin-button { -webkit-appearance: none; }
    .cd-stepper input:disabled { opacity: 0.35; }
    .cd-stepper .cd-field { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; height: 44px; box-sizing: border-box; cursor: text; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.18); border-radius: 8px; transition: border-color 0.2s; }
    .cd-stepper .cd-field:hover, .cd-stepper .cd-field:focus-within { border-color: #d9c3a0; }
    .cd-stepper .cd-field i { font-style: normal; font-size: 13px; color: #8B7355; }
    #cd-start { width: 100%; background: rgba(139,115,85,0.35); border-color: rgba(139,115,85,0.6); color: #fff; letter-spacing: 2px; }
    .preset-btn { min-height: 46px; line-height: 1.3; font-size: 15px; }
    .preset-btn small { display: block; font-size: 10.5px; opacity: 0.7; }
    .panel-btn.running::after { content: ''; display: inline-block; width: 6px; height: 6px; margin-left: 5px; border-radius: 50%; background: #aaff64; vertical-align: middle; }
    .notif-row { display: none; align-items: center; justify-content: space-between; margin-top: 14px; font-size: 13px; cursor: pointer; }
    .notif-row.show { display: flex; }
    .notif-row small { display: block; font-size: 10.5px; color: #888; }
    .notif-row input { width: 18px; height: 18px; accent-color: #8B7355; }
    .sound-picks { display: none; margin-top: 10px; }
    .sound-picks.show { display: block; }
    .sound-picks .panel-row { gap: 4px; }
    .sound-picks .panel-btn { min-height: 36px; font-size: 15px; background: none; }
    .sound-picks .panel-btn[data-preset-sound] { font-size: 13px; }
    .panel-btn[data-noise] { font-size: 13.5px; }
    .sound-picks .panel-btn.not-yet { opacity: 0.3; filter: grayscale(1); }
    .sound-picks .panel-btn.active { background: rgba(139,115,85,0.4); }
    .sound-picks .panel-btn.locked { background: rgba(139,115,85,0.6); box-shadow: 0 0 0 1px #fff; }
    .sound-caption { font-size: 11.5px; color: #888; margin-top: 7px; line-height: 1.5; }

    /* 手機橫式：高度不夠，改成左右兩欄 */
    @media (max-height: 440px) {
        .mode-panel.open { display: flex; gap: 20px; }
        .mode-panel { width: 520px; max-height: calc(100dvh - 75px); }
        .panel-col { flex: 1; min-width: 0; }
        .panel-col .panel-label { margin-top: 0; }
    }
    .volume-music { margin: 14px 0 0; }
    input[type=range] { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 22px; background: none; cursor: pointer; }
    input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: rgba(255,255,255,0.15); }
    input[type=range]::-moz-range-track { height: 4px; border-radius: 4px; background: rgba(255,255,255,0.15); }
    input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; margin-top: -6px; border-radius: 50%; background: #8B7355; }
    input[type=range]::-moz-range-thumb { width: 16px; height: 16px; border: none; border-radius: 50%; background: #8B7355; }

    /* ===== 全螢幕：在右下角按鈕旁邊，平常半透明，滑鼠靠近變清楚 ===== */
    .fs-btn {
        -webkit-appearance: none; appearance: none; background: none; border: none; outline: none; border-radius: 8px; padding: 0;
        position: fixed; bottom: calc(min(3vw, 25px) + min(3vw, 22.5px) - 20px); right: calc(min(3vw, 30px) + min(6vw, 45px) + 12px); width: 40px; height: 40px;
        display: flex; align-items: center; justify-content: center; color: #fff; opacity: 0.38; cursor: pointer; z-index: 100; transition: opacity 0.3s, background 0.3s;
    }
    .fs-btn svg { width: 24px; height: 24px; }
    .fs-btn:hover, .fs-btn:focus-visible, .fs-btn:active { opacity: 1; background: rgba(255,255,255,0.08); }

    /* ===== 右側控制台 ===== */
    .ctl-card { flex: none; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 12px 13px 13px; margin-bottom: 12px; }
    .ctl-head { display: flex; justify-content: space-between; align-items: center; min-height: 28px; margin-bottom: 6px; font-size: 14px; font-weight: 700; color: #8B7355; letter-spacing: 1px; }
    .ctl-line { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07); font-size: 12px; color: #999; }
    .ctl-line.first { margin-top: 0; padding-top: 0; border-top: none; }
    .ctl-volume.off { opacity: 0.35; pointer-events: none; }
    .ctl-sub { font-size: 12px; color: #999; margin: 10px 0 6px; }
    .ctl-head + .ctl-sub { margin-top: 0; }
    .ctl-switch { -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 5px 14px; color: #b5b5b5; font-family: inherit; font-size: 12px; cursor: pointer; }
    .ctl-switch:hover { background: rgba(139,115,85,0.4); color: #fff; }
    .ctl-switch.active { background: rgba(139,115,85,0.6); border-color: #8B7355; color: #fff; }
    .ctl-volume span { flex: 0 0 52px; }
    .ctl-volume { display: flex; align-items: center; gap: 12px; margin-top: 10px; font-size: 12px; color: #999; white-space: nowrap; }
    .ctl-volume input { margin: 0; }
    #sfx-controls { transition: opacity 0.2s; }
    #sfx-controls .panel-row { margin-top: 8px; }
    #sfx-controls.off { opacity: 0.35; pointer-events: none; }

    /* ===== 連勝火焰 ===== */
    #streak-overlay {
        --f1: #ffb02e; --f2: #ff5a1f; --f3: #fff0a8; --f4: #ffb830; --fg: 255,120,30;
        position: fixed; inset: 0; z-index: 1200; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; padding: 20px;
        background: radial-gradient(circle at 50% 38%, rgba(var(--fg),0.16), transparent 55%), rgba(8,8,8,0.95); font-family: 'Noto Serif JP', serif; color: #b5b5b5; text-align: center;
        opacity: 0; visibility: hidden; transition: opacity 0.35s ease, visibility 0.35s;
    }
    #streak-overlay.show { opacity: 1; visibility: visible; }
    .streak-flame { position: relative; }
    .streak-flame.hue > svg { animation: flameHue 7s linear infinite alternate; }
    @keyframes flameHue { 0% { filter: hue-rotate(-35deg); } 100% { filter: hue-rotate(55deg); } }
    .spark { position: absolute; bottom: 12%; width: 5px; height: 5px; border-radius: 50%; opacity: 0; animation: sparkUp 3s ease-out infinite; }
    @keyframes sparkUp { 0% { transform: translateY(0) scale(1); opacity: 0; } 15% { opacity: 0.9; } 100% { transform: translateY(-34vh) scale(0.2); opacity: 0; } }
    .flame-ring { position: absolute; left: 50%; top: 58%; width: 150%; aspect-ratio: 1; margin: -75% 0 0 -75%; border-radius: 50%; box-sizing: border-box; border: 1px solid rgba(var(--fg),0.6); animation: flameRing 3.2s ease-out infinite; }
    @keyframes flameRing { 0% { transform: scale(0.5); opacity: 0.9; } 100% { transform: scale(1.15); opacity: 0; } }
    .flame-whale { position: absolute; left: 50%; top: 46%; width: 62%; margin-left: -31%; animation: flameWhale 9s ease-in-out infinite alternate; }
    .flame-whale svg { animation: whaleBob 3s ease-in-out infinite alternate; }
    @keyframes flameWhale { 0% { transform: translateX(-135%); } 100% { transform: translateX(135%); } }
    .flame-row { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin: 4px 0 6px; }
    .flame-row button { -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 9px; padding: 6px 2px 4px; color: #888; font-family: inherit; font-size: 10px; cursor: pointer; }
    .flame-row button svg { width: 26px; height: 31px; display: block; margin: 0 auto 3px; overflow: visible; }
    .flame-row button svg path { animation: none; }
    .flame-row button.on { border-color: #d9c3a0; color: #fff; background: rgba(139,115,85,0.35); }
    .flame-row button.no svg { filter: brightness(0) invert(1) opacity(0.15); }
    .flame-row button.no { cursor: default; }
    #streak-overlay.cold .streak-flame { filter: grayscale(0.9) brightness(0.55); }
    #streak-close { position: absolute; top: 18px; right: 20px; width: 48px; height: 48px; background: none; border: none; color: #999; font-size: 36px; font-weight: 300; line-height: 1; cursor: pointer; }
    #streak-close:hover { color: #fff; }
    .streak-flame { height: min(40vh, 300px); aspect-ratio: 200 / 240; filter: drop-shadow(0 0 34px rgba(var(--fg),0.45)); }
    .streak-flame svg { width: 100%; height: 100%; overflow: visible; }
    .streak-flame path { transform-box: fill-box; transform-origin: 50% 100%; }
    .flame-a { animation: flameA 1.7s ease-in-out infinite alternate; }
    .flame-b { animation: flameB 1.1s ease-in-out infinite alternate; }
    @keyframes flameA { 0% { transform: scale(1, 1) skewX(-1.5deg); } 50% { transform: scale(0.98, 1.03) skewX(1deg); } 100% { transform: scale(1.02, 0.98) skewX(2deg); } }
    @keyframes flameB { 0% { transform: scale(1, 0.94) skewX(2deg); } 100% { transform: scale(0.95, 1.06) skewX(-3deg); } }
    #streak-overlay.play .streak-flame { animation: flameIn 0.9s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
    @keyframes flameIn { 0% { transform: translateY(40px) scale(0.2); opacity: 0; } 100% { transform: none; opacity: 1; } }
    #streak-number { font-family: 'Oswald', sans-serif; font-weight: 700; font-size: min(17vh, 120px); line-height: 1.1; color: #fff; margin-top: 6px; }
    #streak-number.pop { animation: streakPop 0.5s cubic-bezier(0.2, 1.8, 0.4, 1); }
    @keyframes streakPop { 0% { transform: scale(0.6); } 100% { transform: scale(1); } }
    #streak-label { font-size: 18px; letter-spacing: 6px; text-indent: 6px; color: var(--f1); }
    #streak-week { display: flex; gap: 12px; margin: 22px 0 12px; font-size: 12px; color: #888; }
    #streak-week span { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    #streak-week i { width: 20px; height: 20px; border-radius: 50%; box-sizing: border-box; border: 1px solid rgba(255,255,255,0.18); }
    #streak-week .on i { border: none; background: linear-gradient(var(--f1), var(--f2)); }
    #streak-week .today { color: #fff; }
    #streak-note { font-size: 13px; min-height: 20px; }
    #streak-gift { -webkit-appearance: none; appearance: none; display: none; margin-top: 14px; padding: 10px 18px; border-radius: 22px; border: 1px solid #8B7355; background: rgba(139,115,85,0.5); color: #fff; font-family: inherit; font-size: 13px; cursor: pointer; }
    #streak-gift.show { display: block; }
    @media (max-height: 440px) { #streak-week { margin: 8px 0 6px; } }
    @media (prefers-reduced-motion: reduce) { #streak-overlay * { animation: none !important; } }

    /* ===== 隱藏款 ===== */
    .hid-fly { position: absolute; width: 4px; height: 4px; border-radius: 50%; }
    .hid-fly.crimson { background: #ff8a95; box-shadow: 0 0 9px #ff3b55, 0 0 20px rgba(255,40,80,0.85); animation: rarePulse 1s ease-in-out infinite alternate; }
    .hid-fly.moon { background: #fff; box-shadow: 0 0 10px #fff, 0 0 26px rgba(205,220,255,0.95), 0 0 48px rgba(170,190,255,0.5); animation: rarePulse 1.6s ease-in-out infinite alternate; }
    .hid-fly.moon::after { content: ''; position: absolute; inset: -11px; border-radius: 50%; border: 1px solid rgba(215,228,255,0.45); }
    .shooting-star.violet { height: 2px; background: linear-gradient(to left, rgba(200,120,255,0.95), rgba(110,60,255,0)); }
    .shooting-star.violet::before { width: 4px; height: 4px; background: #f6eaff; box-shadow: 0 0 12px 2px #b35cff; }
    .shooting-star.rainbow { height: 2.5px; background: linear-gradient(to left, #fff, #ff8a8a 12%, #ffd27a 28%, #a8ff9e 46%, #7fd6ff 64%, rgba(180,130,255,0.6) 82%, rgba(180,130,255,0)); }
    .shooting-star.rainbow::before { width: 4.5px; height: 4.5px; background: #fff; box-shadow: 0 0 14px 3px rgba(255,255,255,0.9); }
    .hid-beast { position: absolute; will-change: transform; }
    .hid-beast svg { display: block; width: 100%; overflow: visible; animation: whaleBob 6s ease-in-out infinite alternate; }
    .hid-beast.jelly { width: min(26vh, 38vw); } .hid-beast.phoenix { width: min(34vh, 52vw); }
    .hid-pair { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; animation: pairSpin 3.4s linear infinite; }
    .hid-pair i { position: absolute; top: 20px; width: 4px; height: 4px; border-radius: 50%; }
    .hid-pair i:first-child { left: 0; background: #b8fff0; box-shadow: 0 0 9px #35e6c0, 0 0 20px rgba(40,230,190,0.8); }
    .hid-pair i:last-child { right: 0; background: #ffe6b0; box-shadow: 0 0 9px #ffb02e, 0 0 20px rgba(255,170,40,0.8); }
    @keyframes pairSpin { 100% { transform: rotate(360deg); } }
    .hid-beast.fox { width: min(30vh, 46vw); }
    .hid-beast.fox svg { animation: foxHop 0.9s ease-in-out infinite alternate; }
    @keyframes foxHop { 0% { transform: translateY(5px) rotate(2deg); } 100% { transform: translateY(-7px) rotate(-3deg); } }
    .hid-dust { position: absolute; border-radius: 50%; }
    .hid-ring { position: absolute; width: 110px; height: 110px; border-radius: 50%; border: 1px solid rgba(215,228,255,0.8); box-shadow: 0 0 12px rgba(190,210,255,0.35), inset 0 0 12px rgba(190,210,255,0.25); }
    .hid-head { position: absolute; right: 0; top: 50%; width: 1px; height: 1px; }
    .hid-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 12px 0 4px; }
    .hid-card { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 0; padding: 11px 1px 8px; background: rgba(255,255,255,0.03); border: 1px dashed rgba(255,255,255,0.14); border-radius: 10px; color: #777; font-family: inherit; font-size: 10.5px; cursor: pointer; }
    .hid-card:hover { border-color: rgba(217,195,160,0.5); }
    .hid-card svg { width: 46px; height: 46px; overflow: visible; }
    .hid-card.met { border: 1px solid rgba(217,195,160,0.45); color: #ddd; }
    .hid-card:not(.met) svg { filter: brightness(0) invert(1) opacity(0.17); }
    .hid-card b { font-weight: 400; font-family: 'Oswald', sans-serif; font-size: 13px; color: #d9c3a0; }

    /* 織星座：只用淺白色；will-change 讓每個星座自成一小塊，不會把整片星空變成一張大圖 */
    #weave-lite { position: absolute; inset: 0; opacity: 0; transition: opacity 2s ease; }
    .weave-shape { position: absolute; will-change: transform, opacity; opacity: 0; transition: opacity 3s ease; }
    .weave-shape svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .weave-shape line { stroke: #e6e6e6; stroke-width: 0.6; stroke-linecap: round; opacity: 0.75; }
    .weave-shape circle { fill: #f2f2f2; opacity: 0.4; transition: opacity 3s ease; }
    .weave-shape circle.lit { opacity: 1; }
    .weave-shape .weave-tip { opacity: 0.9; animation: weaveTip 2.4s ease-in-out infinite alternate; }
    @keyframes weaveTip { 0% { opacity: 0.25; } 100% { opacity: 1; } }
    .weave-shape.done .weave-tip { display: none; }

    .remind-row { align-items: center; }
    .remind-row .ctl-switch { margin: 0; flex: 0 0 auto; }
    #remind-time { flex: 1; min-width: 0; box-sizing: border-box; padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #ddd; color-scheme: dark; font-family: inherit; font-size: 14px; }

    /* 節日彩蛋 */
    .fest-fly { position: absolute; left: 0; top: 0; width: 3px; height: 3px; margin: -1.5px; border-radius: 50%; opacity: 0; will-change: transform, opacity; }
    body.fest-show #universe-layer { opacity: 1 !important; }
    #streak-fest { display: none; flex-direction: column; align-items: center; gap: 6px; margin-bottom: 14px; font-size: 13px; letter-spacing: 2px; color: #d9c3a0; }
    #streak-fest.show { display: flex; }
    #streak-fest svg { width: min(13vh, 84px); height: min(13vh, 84px); overflow: visible; }
    .fest-fall { position: absolute; top: -10px; width: 4px; height: 4px; border-radius: 50%; opacity: 0; pointer-events: none; animation: festFall 7s linear infinite; }
    @keyframes festFall { 0% { transform: translate(0, 0); opacity: 0; } 12% { opacity: 0.75; } 80% { opacity: 0.5; } 100% { transform: translate(24px, 96vh); opacity: 0; } }
    /* 換季彩蛋：飄落物都在卡片後面，卡片頂端的草、藤、葉、雪畫在 canvas 上 */
    .season-air { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 5; opacity: 0; transition: opacity 2.5s ease; }
    .season-air.show { opacity: 1; }
    .season-air > i { position: absolute; left: 0; top: 0; display: block; will-change: transform; }
    .season-air > i > * { display: block; }
    .season-air .flake { border-radius: 50%; background: radial-gradient(circle, rgba(236,242,250,0.95), rgba(214,226,242,0.5) 45%, rgba(214,226,242,0) 72%); }
    .season-air .beam { position: absolute; top: -25%; height: 150%; transform: rotate(24deg); background: linear-gradient(90deg, rgba(255,226,150,0), rgba(255,226,150,0.16) 45%, rgba(255,236,185,0.2) 55%, rgba(255,226,150,0)); -webkit-mask-image: linear-gradient(#000 10%, transparent 82%); mask-image: linear-gradient(#000 10%, transparent 82%); }
    .season-ledge { opacity: 0.8; position: absolute; top: 0; width: min(48vw, 45vh); height: 0; z-index: 15; pointer-events: none; }
    .season-ledge canvas { position: absolute; transform-origin: 50% var(--root); }
    .season-ledge.sway canvas { animation: ledgeSway 8s ease-in-out infinite alternate; }
    .season-ledge.sway canvas + canvas { animation-duration: 6.5s; animation-delay: -2s; }
    @keyframes ledgeSway { from { transform: skewX(-1.2deg); } to { transform: skewX(1.2deg); } }
    .fest-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 4px; }
    .fest-chip { -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.04); border: 1px solid rgba(217,195,160,0.35); border-radius: 14px; padding: 6px 10px; color: #ccc; font-family: inherit; font-size: 12px; cursor: pointer; }

    /* 連勝解鎖的星座 */
    #constellations, #hidden-layer { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    #constellations { opacity: 0; transition: opacity 2s ease; }
    .constellation { position: absolute; pointer-events: none; opacity: 0.6; }
    .constellation svg { width: 100%; display: block; overflow: visible; }
    #con-dipper { width: clamp(130px, 21vw, 300px); left: 4%; top: 13%; }
    #con-orion { width: clamp(90px, 13vw, 190px); right: 5%; bottom: 17%; }
    .whale.gold > svg, .whale.gold .whale-calf svg { filter: sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.25); }

    /* ===== 獎勵頁 ===== */
    .rw-tabs { display: flex; gap: 5px; margin-bottom: 10px; }
    .rw-intro { font-size: 12px; line-height: 1.7; color: #a5a5a5; margin: 0 2px 4px; }
    .rw-tag { display: inline-block; margin-right: 6px; padding: 1px 6px; border-radius: 5px; font-size: 10px; font-weight: 400; vertical-align: 1px; }
    .rw-tag.real { background: rgba(120,190,130,0.18); color: #9fd3a8; }
    .rw-tag.app { background: rgba(120,170,240,0.18); color: #a6c8f5; }
    #rewards-body details { margin-top: 18px; } #rewards-body summary { font-size: 12.5px; color: #8B7355; font-weight: 700; cursor: pointer; padding: 6px 2px; }
    #view-rewards { transform: translateX(120%); opacity: 0; visibility: hidden; }
    #view-rewards.active { transform: translateX(0); opacity: 1; visibility: visible; }
    .reward-entry { -webkit-appearance: none; appearance: none; display: flex; justify-content: space-between; width: 100%; margin-top: 12px; padding: 10px 12px; background: rgba(139,115,85,0.2); border: 1px solid rgba(139,115,85,0.4); border-radius: 8px; color: #d9c3a0; font-family: inherit; font-size: 13px; cursor: pointer; }
    .reward-entry:hover { background: rgba(139,115,85,0.4); }
    .rw-item { flex: none; display: grid; grid-template-columns: 30px 1fr auto; gap: 2px 8px; align-items: center; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 11px 11px; margin-bottom: 8px; }
    .rw-item.ready { border-color: rgba(217,195,160,0.55); }
    .rw-icon { font-size: 20px; text-align: center; }
    .rw-name { font-size: 13.5px; color: #e4e4e4; font-weight: 700; }
    .rw-name button { background: none; border: none; color: #777; cursor: pointer; font-size: 13px; padding: 2px 6px; }
    .rw-desc { font-size: 11px; color: #888; line-height: 1.5; }
    .rw-btn { -webkit-appearance: none; appearance: none; min-width: 58px; min-height: 34px; padding: 0 8px; border-radius: 8px; border: 1px solid #8B7355; background: rgba(139,115,85,0.6); color: #fff; font-family: inherit; font-size: 12px; cursor: pointer; }
    .rw-btn:disabled { background: none; border-color: rgba(255,255,255,0.1); color: #777; cursor: default; }
    .rw-needs { grid-column: 2 / -1; display: flex; flex-direction: column; gap: 4px; margin-top: 5px; }
    .rw-need { display: grid; grid-template-columns: 1fr auto; gap: 3px; font-size: 11px; color: #999; }
    .rw-need i { grid-column: 1 / -1; height: 3px; border-radius: 3px; background: rgba(255,255,255,0.1); overflow: hidden; }
    .rw-need i::after { content: ''; display: block; height: 100%; width: var(--p); background: #8B7355; border-radius: 3px; }
    .rw-need.met, .rw-need.met b { color: #d9c3a0; }
    .rw-need b { font-weight: 400; font-family: 'Oswald', sans-serif; }
    .rw-table { width: 100%; border-collapse: collapse; font-size: 11.5px; text-align: right; }
    .rw-table th, .rw-table td { padding: 5px 2px; border-bottom: 1px solid rgba(255,255,255,0.06); font-weight: 400; }
    .rw-table th { color: #8B7355; }
    .rw-table td:first-child, .rw-table th:first-child { text-align: left; white-space: nowrap; }
    body.meteor-show #universe-layer, body.meteor-show #shooting-stars-layer, body.firefly-show #universe-layer, body.firefly-show #fireflies-layer { opacity: 1 !important; }
    .whale-calf { position: absolute; width: 34%; }
    .whale-name { position: absolute; left: 50%; top: 104%; transform: translateX(-50%); font-family: 'Noto Serif JP', serif; font-size: 13px; letter-spacing: 3px; color: #bfe0ff; opacity: 0.55; white-space: nowrap; }
    .whale-name.flip { transform: translateX(-50%) scaleX(-1); }

    /* ===== 看另一頁時的小提示列 ===== */
    #peek-note {
        position: fixed; left: 50%; bottom: max(70px, 7vh); transform: translateX(-50%); z-index: 60; display: flex; align-items: center; gap: 10px; padding: 6px 6px 6px 16px;
        background: rgba(20,20,20,0.75); border: 1px solid rgba(139,115,85,0.4); border-radius: 30px; color: #999; font-family: 'Noto Serif JP', serif; font-size: 12.5px; letter-spacing: 1px; white-space: nowrap;
        opacity: 0; visibility: hidden; transition: opacity 0.3s, visibility 0.3s;
    }
    #peek-note.show { opacity: 1; visibility: visible; }
    #peek-note b { font-family: 'Oswald', sans-serif; font-size: 15px; color: #ddd; min-width: 44px; text-align: center; }
    #peek-note button { -webkit-appearance: none; appearance: none; border: none; border-radius: 20px; padding: 7px 12px; background: rgba(139,115,85,0.45); color: #fff; font-family: inherit; font-size: 12.5px; cursor: pointer; }
    #peek-note button:hover { background: rgba(139,115,85,0.8); }
    @media (max-height: 440px) { #peek-note { bottom: 14px; } }

    /* ===== 超時結算小視窗 ===== */
    .claim-overlay {
        position: fixed; inset: 0; z-index: 1100; display: flex; align-items: center; justify-content: center;
        background: rgba(0,0,0,0.35); opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0.3s;
    }
    .claim-overlay.show { opacity: 1; visibility: visible; }
    .claim-box {
        width: 290px; max-width: calc(100vw - 40px); box-sizing: border-box; padding: 20px; text-align: center;
        background: rgba(18,18,18,0.95); border: 1px solid rgba(139,115,85,0.5); border-radius: 14px; box-shadow: 0 10px 40px rgba(0,0,0,0.8);
        font-family: 'Noto Serif JP', serif; color: #b5b5b5; font-size: 14px; line-height: 1.7; overflow-wrap: anywhere;
    }
    .claim-title { color: #8B7355; font-size: 15px; font-weight: 700; letter-spacing: 1px; }
    #claim-time { font-family: 'Oswald', sans-serif; font-size: 40px; line-height: 1.3; color: #fff; }
    #claim-text { margin-bottom: 14px; }
    .claim-box .panel-btn { min-height: 42px; }
    #claim-yes { background: rgba(139,115,85,0.6); border-color: #8B7355; color: #fff; }
    #claim-cancel { background: none; border: none; width: 100%; margin-top: 6px; min-height: 36px; color: #888; }
    .ampm.overtime { color: #8B7355; opacity: 1 !important; }

    /* ===== 右側欄 ===== */
    .env-note { font-size: 11.5px; color: #888; margin: 0 0 10px; line-height: 1.6; }
    .env-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px; }
    .env-grid .set-chip b { font-size: 19px; }
    .env-lock.locked { opacity: 0.35; }
    .env-lock.locked, .env-lock.locked * { cursor: not-allowed; }
    .glow-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .glow-row .stage-emoji-btn { margin: 0; min-width: 0; min-height: 36px; padding: 0; }
    .glow-row .stage-emoji-btn.auto { font-size: 12px; font-family: 'Noto Serif JP', serif; color: #b5b5b5; }
    #meteor-collection-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .collect-item { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 9px 2px; text-align: center; font-size: 11px; color: #888; }
    .collect-item b { display: block; font-size: 17px; line-height: 1.4; }
    .collect-item .playfair-num { display: block; font-size: 15px; }
    .panel-foot { margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.07); }
    .panel-foot .panel-btn { min-height: 34px; font-size: 12px; }

    /* ===== 計時頁的迷你時刻 ===== */
    #mini-clock {
        position: fixed; top: 33px; left: 50%; transform: translateX(-50%); z-index: 20; pointer-events: none;
        font-family: 'Oswald', sans-serif; font-weight: 700; font-size: 17px; letter-spacing: 2px; color: #fff; opacity: 0; transition: opacity 0.6s ease;
    }
    #mini-clock.show { opacity: 0.22; }

    /* ===== 左側欄：今日時數與獎勵 ===== */
    .today-hero { text-align: center; padding: 6px 0 18px; }
    .today-hero .summary-date { font-family: 'Playfair Display SC', serif; font-size: 12px; color: #777; letter-spacing: 2px; text-transform: uppercase; }
    #total-time { display: block; margin: 4px 0 2px; }
    #total-time .playfair-num { font-family: 'Oswald', sans-serif; font-size: 54px; line-height: 1.15; }
    #total-time .sub-time-unit { font-size: 16px; color: #8B7355; margin: 0 6px 0 2px; }
    .today-hero .hero-sub { font-size: 12.5px; color: #888; letter-spacing: 1px; }
    .reward-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px 15px; margin-bottom: 18px; }
    .reward-head { display: flex; justify-content: space-between; align-items: center; font-size: 14px; font-weight: 700; color: #8B7355; letter-spacing: 1px; min-height: 22px; }
    #meteor-streak-badge { -webkit-appearance: none; appearance: none; border: 1px solid rgba(255,152,0,0.25); background: none; color: #b98a55; font-family: inherit; font-size: 12px; padding: 5px 10px; border-radius: 14px; letter-spacing: 0; cursor: pointer; }
    #meteor-streak-badge.done { background: rgba(255,140,0,0.15); color: #ff9800; }
    #meteor-streak-badge:hover { background: rgba(255,140,0,0.28); }
    .reward-track { position: relative; height: 4px; margin: 34px 10px 12px 0; background: rgba(255,255,255,0.1); border-radius: 4px; }
    #reward-fill { height: 100%; width: 0; border-radius: 4px; background: linear-gradient(to right, #8B7355, #d9c3a0); transition: width 0.6s ease; }
    .reward-stop { position: absolute; top: 50%; transform: translate(-50%, -50%); width: 9px; height: 9px; border-radius: 50%; background: #333; border: 1px solid #555; box-sizing: border-box; }
    .reward-stop span { position: absolute; bottom: 9px; left: 50%; transform: translateX(-50%); font-size: 16px; filter: grayscale(1); opacity: 0.35; }
    .reward-stop.reached { background: #d9c3a0; border-color: #d9c3a0; }
    .reward-stop.reached span { filter: none; opacity: 1; }
    #meteor-forecast-text { font-size: 13px; line-height: 1.6; color: #b5b5b5; }
    .reward-stats { display: flex; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; }
    .reward-stats div { flex: 1; font-size: 11px; color: #777; }
    .reward-stats small { display: block; font-size: 10px; color: #666; line-height: 1.5; margin-top: 2px; }
    .reward-stats .playfair-num { display: block; font-size: 17px; line-height: 1.4; }

    /* ===== 設定頁 ===== */
    .set-label { font-size: 12px; color: #8B7355; font-weight: 700; letter-spacing: 1px; margin: 18px 2px 8px; }
    .set-chips { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .set-chip { flex: 1; cursor: pointer; }
    .set-chip input { position: absolute; opacity: 0; pointer-events: none; }
    .set-chip span { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; height: 62px; border-radius: 10px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: #888; font-size: 12.5px; transition: background 0.2s, color 0.2s, border-color 0.2s; }
    .set-chip b { font-family: 'Oswald', sans-serif; font-size: 17px; line-height: 1.2; color: inherit; }
    .set-chip span:hover { background: rgba(255,255,255,0.09); }
    .set-chip input:checked + span { background: rgba(139,115,85,0.35); border-color: #8B7355; color: #fff; }
    .set-chip input:focus-visible + span { outline: 1px solid #fff; }
    .set-row { display: flex; gap: 8px; }
    .set-row .panel-btn { min-height: 42px; }
    .set-row input { flex: 1; min-width: 0; box-sizing: border-box; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 0 12px; color: #fff; font-family: 'Noto Serif JP', serif; font-size: 13px; outline: none; }
    .set-row input:focus { border-color: #8B7355; }
    .set-guide { margin-top: 18px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); color: #b5b5b5; font-size: 11.5px; line-height: 1.6; }
    .set-guide summary { padding: 13px 15px; cursor: pointer; color: #8B7355; font-size: 13.5px; font-weight: 700; letter-spacing: 1px; }
    .set-guide > div { padding: 2px 15px 15px; }

    .toast {
        position: fixed; top: 10%; left: 50%; transform: translateX(-50%) translateY(-20px);
        background-color: rgba(20, 20, 20, 0.85); color: #ffffff; padding: min(2vw, 15px) min(4vw, 30px); border-radius: 30px;
        font-size: min(3.5vw, 18px); font-family: 'Noto Serif JP', serif; letter-spacing: 1px; opacity: 0; visibility: hidden;
        transition: opacity 1s ease, transform 1s ease; z-index: 1000; box-shadow: 0 5px 20px rgba(0,0,0,0.6); border: 1px solid rgba(255,255,255,0.1); white-space: nowrap; display: flex; align-items: center;
    }
    .toast.show { opacity: 1; visibility: visible; transform: translateX(-50%) translateY(0); }

    /* 泡泡與勵志短句系統 */
    #bubbles-container { position: fixed; inset: 0; z-index: 50; pointer-events: none; overflow: hidden; }
    .bubble-wrapper { position: absolute; pointer-events: auto; opacity: 0; transition: opacity 0.8s ease; animation: floatBubble 6s ease-in-out infinite alternate; }
    .bubble-wrapper.show { opacity: 1; }
    .soul-bubble {
        background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(6px); border: 1px solid rgba(255, 255, 255, 0.15); color: #ddd; display: flex; align-items: center; justify-content: center;
        text-align: center; font-family: 'Noto Serif JP', serif; cursor: pointer; user-select: none; padding: 10px; box-sizing: border-box;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3), inset 0 0 10px rgba(255,255,255,0.05); animation: wobble 4s ease-in-out infinite alternate; transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), filter 0.2s ease;
    }
    .soul-bubble.lg { width: clamp(80px, 13vw, 100px); height: clamp(80px, 13vw, 100px); font-size: clamp(13px, 1.8vw, 15px); }
    .soul-bubble.sm { width: clamp(60px, 10vw, 80px); height: clamp(60px, 10vw, 80px); font-size: clamp(11px, 1.4vw, 13px); }
    .soul-bubble:hover { filter: brightness(1.3); transform: scale(1.05); }
    .soul-bubble:active { transform: scale(0.9); }
    
    @keyframes floatBubble { 0% { transform: translateY(0) translateX(0); } 100% { transform: translateY(-30px) translateX(15px); } }
    @keyframes wobble { 0% { border-radius: 40% 60% 50% 50% / 50% 50% 60% 40%; } 50% { border-radius: 60% 40% 50% 50% / 50% 50% 40% 60%; } 100% { border-radius: 50% 50% 60% 40% / 60% 40% 50% 50%; } }
    
    .bubble-burst { position: absolute; border-radius: 50%; pointer-events: none; transform: translate(-50%, -50%); background: radial-gradient(circle, var(--burst-color) 0%, transparent 60%); animation: burstGlow 0.6s ease-out forwards; }
    @keyframes burstGlow { 0% { width: 10px; height: 10px; opacity: 0.8; } 100% { width: var(--burst-size); height: var(--burst-size); opacity: 0; } }
    .floating-luck-text { position: absolute; pointer-events: none; z-index: 200; color: #fff; font-size: clamp(16px, 2.5vw, 18px); font-family: 'Noto Serif JP', serif; font-weight: bold; text-shadow: 0 2px 5px rgba(0,0,0,0.8); animation: floatUpFadeOut 1.5s ease-out forwards; }
    @keyframes floatUpFadeOut { 0% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -400%); } }

    /* 勵志短句容器 (下移避免卡字卡) */
    #quote-container {
        position: fixed; bottom: clamp(20px, 8vh, 60px); left: 50%; transform: translateX(-50%); width: 85vw; max-width: 600px;
        text-align: center; color: rgba(255,255,255,0.7); font-size: clamp(14px, 3.5vw, 16px); font-family: 'Noto Serif JP', serif;
        letter-spacing: 1.5px; line-height: 1.8; opacity: 0; visibility: hidden; transition: opacity 1s ease, visibility 1s;
        z-index: 40; text-shadow: 0 2px 10px rgba(0,0,0,0.8); pointer-events: none;
    }
    #quote-container.show { opacity: 1; visibility: visible; }

    /* ===== 抽屜 UI ===== */
    .drawer { 
        position: fixed; top: 0; width: 320px; height: 100vh; height: 100dvh; background-color: rgba(15, 15, 15, 0.85); backdrop-filter: blur(15px); z-index: 1000; 
        transition: left 0.4s cubic-bezier(0.16, 1, 0.3, 1), right 0.4s cubic-bezier(0.16, 1, 0.3, 1); 
        font-family: 'Noto Serif JP', serif; color: #dcdcdc; display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
    }
    .drawer.left-drawer { left: -350px; border-right: 1px solid rgba(255, 255, 255, 0.05); }
    .drawer.left-drawer.open { left: 0; }
    
    .drawer.right-drawer { right: -350px; border-left: 1px solid rgba(255, 255, 255, 0.05); }
    .drawer.right-drawer.open { right: 0; }
    
    /* 置中標題設定 */
    .header-row { position: relative; display: flex; justify-content: center; align-items: center; margin-top: -10px; margin-bottom: 15px; min-height: 32px; }
    .drawer h3 { margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 2px; color: #8B7355; text-align: center; }
    /* 左側欄底部的三個分頁 */
    .drawer-nav { display: flex; flex: 0 0 auto; padding: 6px 12px calc(6px + env(safe-area-inset-bottom)); border-top: 1px solid rgba(255,255,255,0.07); background: rgba(12,12,12,0.6); }
    .drawer-nav button { -webkit-appearance: none; appearance: none; position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 0; background: none; border: none; border-radius: 10px; color: #777; font-family: inherit; font-size: 12px; letter-spacing: 1px; cursor: pointer; transition: color 0.2s, background 0.2s; }
    .drawer-nav button:hover { color: #bbb; }
    .drawer-nav button.active { color: #d9c3a0; background: rgba(139,115,85,0.22); }
    .drawer-nav svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .drawer-nav b { position: absolute; top: 4px; left: calc(50% + 9px); min-width: 16px; height: 16px; padding: 0 4px; box-sizing: border-box; border-radius: 8px; background: #8B7355; color: #fff; font: 700 10px/16px 'Oswald', sans-serif; letter-spacing: 0; }
    .drawer-nav b:empty { display: none; }
    .drawer.no-slide .drawer-view { transition: none; }

    /* 新手導覽 */
    #tour { position: fixed; inset: 0; z-index: 1300; display: none; font-family: 'Noto Serif JP', serif; touch-action: none; }
    #tour.show { display: block; }
    #tour-spot { position: absolute; border-radius: 14px; border: 1px solid rgba(217,195,160,0.8); box-shadow: 0 0 0 9999px rgba(0,0,0,0.72); transition: left 0.3s ease, top 0.3s ease, width 0.3s ease, height 0.3s ease; }
    #tour-spot.none { border-color: transparent; }
    #tour-card { position: absolute; width: min(320px, calc(100vw - 32px)); box-sizing: border-box; padding: 18px 18px 14px; border-radius: 14px; background: #171411; border: 1px solid rgba(139,115,85,0.6); box-shadow: 0 12px 40px rgba(0,0,0,0.8); color: #c9c4bb; font-size: 14px; line-height: 1.75; transition: left 0.3s ease, top 0.3s ease; }
    #tour-card h4 { margin: 0 0 6px; color: #d9c3a0; font-size: 17px; letter-spacing: 1px; }
    #tour-card p { margin: 0; }
    .tour-sky { display: grid; grid-template-columns: repeat(5, 1fr); margin: 10px 0; text-align: center; font-size: 11px; line-height: 1.5; color: #a8a298; }
    .tour-sky i { display: block; font-style: normal; font-size: 20px; }
    .tour-sky b { display: block; font: 700 14px 'Oswald', sans-serif; color: #fff; }
    .tour-foot { display: flex; align-items: center; gap: 8px; margin-top: 14px; }
    .tour-foot span { flex: 1; font: 400 12px 'Oswald', sans-serif; color: #857d70; letter-spacing: 1px; }
    .tour-foot button { -webkit-appearance: none; appearance: none; min-height: 38px; padding: 0 14px; border-radius: 19px; border: 1px solid rgba(255,255,255,0.12); background: none; color: #a8a298; font-family: inherit; font-size: 13px; cursor: pointer; }
    .tour-foot button.main { background: rgba(139,115,85,0.7); border-color: #8B7355; color: #fff; }

    .drawer-view-container { position: relative; flex: 1; }
    /* 左右間距微調，騰出空間給不換行文字 */
    .drawer-view { position: absolute; top: 0; left: 0; width: 100%; height: 100%; padding: 40px 20px; box-sizing: border-box; display: flex; flex-direction: column; transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s, visibility 0.3s; overflow-y: auto; overflow-x: hidden; }
    .drawer-view::-webkit-scrollbar { width: 4px; }
    .drawer-view::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }

    #view-records { transform: translateX(0); opacity: 1; visibility: visible; }
    #view-records.hidden { transform: translateX(-120%); opacity: 0; visibility: hidden; }
    #view-settings { transform: translateX(120%); opacity: 0; visibility: hidden; }
    #view-settings.active { transform: translateX(0); opacity: 1; visibility: visible; }
    
    .drawer-summary { background: rgba(255, 255, 255, 0.04); padding: 12px 15px; border-radius: 8px; margin-bottom: 10px; font-size: 15px; color: #666666; border: 1px solid rgba(255,255,255,0.08); letter-spacing: 1px; line-height: 1.6; }
    .drawer-summary.last { margin-bottom: 20px; }
    .drawer-summary .summary-date { font-family: 'Playfair Display SC', serif; font-size: 12px; color: #888; margin-bottom: 5px; letter-spacing: 1px; text-transform: uppercase;}
    .playfair-num { font-family: 'Playfair Display SC', serif; font-weight: 700; color: #ffffff; }
    .sub-time-unit { font-family: 'Playfair Display SC', serif; font-weight: 400; color: #666666; font-size: 13px; margin: 0 2px; text-transform: lowercase;}
    .sub-time-cn { font-family: 'Noto Serif JP', serif; font-size: 12px; font-weight: 400; color: #666666;}
    
    .subject-list { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
    .subject-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 15px; border-radius: 8px; background: rgba(255, 255, 255, 0.03); cursor: grab; transition: background 0.2s, transform 0.1s; border: 1px solid transparent; user-select: none; }
    .subject-item:active { cursor: grabbing; }
    .subject-item:hover { background: rgba(255, 255, 255, 0.08); }
    .subject-item.active { background: rgba(139, 115, 85, 0.15); border-color: rgba(139, 115, 85, 0.5); }
    .subject-item.dragging { opacity: 0.5; background: rgba(255,255,255,0.1); }
    .subject-item.over { border-top: 2px solid #8B7355; }
    
    .sub-info { display: flex; flex-direction: column; gap: 6px; pointer-events: none; }
    .sub-name { font-size: 16px; letter-spacing: 1px; font-weight: 700; color: #b5b5b5; display: flex; align-items: center;}
    .zen-dot { display: inline-block; font-size: 12px; margin-right: 8px; line-height: 1; text-shadow: 0 0 6px currentColor; }
    .running-tag { font-size: 12px; opacity: 0.75; font-weight: 400; color: #b5b5b5; margin-left: 6px;}
    
    .sub-actions { display: flex; gap: 8px; align-items: center; }
    .sub-action-btn { background: none; border: none; color: #666; font-size: 18px; cursor: pointer; transition: color 0.2s; padding: 0; outline: none; }
    .sub-action-btn.edit { font-size: 16px; }
    .sub-action-btn.edit:hover { color: #b5b5b5; }
    .sub-action-btn.delete:hover { color: #e74c3c; }
    .sub-action-btn.confirm-delete { color: #e74c3c; font-size: 12px; font-weight: bold; background: rgba(231,76,60,0.15); border-radius: 4px; padding: 4px 8px; letter-spacing: 1px; }

    .add-subject { display: flex; gap: 10px; margin-top: auto;}
    .add-subject input { flex: 1; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; padding: 10px; color: #fff; font-family: 'Noto Serif JP', serif; outline: none; }
    .add-subject input::placeholder { color: #555; }
    .add-subject button { background: rgba(139, 115, 85, 0.3); border: 1px solid rgba(139, 115, 85, 0.5); color: #fff; border-radius: 6px; padding: 0 15px; cursor: pointer; font-size: 18px; transition: background 0.2s; }
    .add-subject button:hover { background: rgba(139, 115, 85, 0.6); }

    .switch { position: relative; display: inline-block; width: 44px; height: 24px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; cursor: pointer; inset: 0; background-color: #333; transition: .4s; border-radius: 34px; }
    .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: #666; transition: .4s; border-radius: 50%; }
    input:checked + .slider { background-color: #8B7355; }
    input:checked + .slider:before { transform: translateX(20px); background-color: #fff; }

    .unlock-badge { position: absolute; top: 50%; right: 5px; width: 8px; height: 8px; background-color: #e74c3c; border-radius: 50%; box-shadow: 0 0 10px #e74c3c; }
    .mobile-badge { top: 6px; right: 6px; width: 8px; height: 8px; }

    .action-btn-group { display: flex; gap: 10px; margin-top: 5px; }
    .action-btn { flex: 1; background: rgba(139, 115, 85, 0.2); border: 1px solid rgba(139, 115, 85, 0.4); color: #b5b5b5; padding: 10px 0; border-radius: 8px; cursor: pointer; font-family: 'Noto Serif JP', serif; font-size: 14px; transition: all 0.2s; font-weight: 700; letter-spacing: 1px; }
    .action-btn:hover { background: rgba(139, 115, 85, 0.4); color: #fff; }
    .action-btn.active { background: rgba(139, 115, 85, 0.7); color: #fff; border-color: #8B7355; }

</style>
</head>
<body>
    <svg width="0" height="0" style="position: absolute;">
        <defs>
            <clipPath id="flask-mask" clipPathUnits="objectBoundingBox">
                <path d="M 0.3 0 C 0.4 0.02, 0.6 0.02, 0.7 0 C 0.65 0.08, 0.58 0.12, 0.55 0.15 C 0.9 0.3, 0.95 0.6, 0.65 1.0 L 0.35 1.0 C 0.05 0.6, 0.1 0.3, 0.45 0.15 C 0.42 0.12, 0.35 0.08, 0.3 0 Z"></path>
            </clipPath>
        </defs>
    </svg>

    <div class="menu-btn left-menu-btn" onclick="toggleDrawer('left')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
    </div>
    <div class="menu-btn right-menu-btn" id="mobile-right-btn" onclick="toggleDrawer('right')" style="display: none;">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
        <div class="unlock-badge mobile-badge" id="mobile-unlock-badge" style="display: none;"></div>
    </div>

    <div id="universe-layer">
        <div id="stars-container"><div id="stars-layer"></div></div><div id="stars-lite"></div><div id="weave-lite"></div><div id="constellations"></div><div id="hidden-layer"></div>
        <div id="fireflies-layer"></div><div id="north-star"></div><div id="whale-layer"></div><div id="shooting-stars-layer"></div>
    </div>

    <div class="backlight" id="backlight"></div>
    <div id="bubbles-container"></div>
    <div id="quote-container"></div>

    <div class="drawer left-drawer" id="drawer">
        <div class="drawer-view-container">
            <div class="drawer-view" id="view-records">
                <div class="header-row">
                    <h3>今日專注</h3>
                </div>
                <div class="today-hero">
                    <div id="summary-date" class="summary-date"></div>
                    <div id="total-time"></div>
                    <div class="hero-sub">專注 <span id="total-sessions">0</span> 次</div>
                </div>

                <div class="reward-card">
                    <div class="reward-head"><span>🌠 今日星象</span><button id="meteor-streak-badge" onclick="event.stopPropagation(); showStreak()" title="看連勝動畫"></button></div>
                    <div class="reward-track">
                        <div id="reward-fill"></div>
                        <div class="reward-stop" data-at="1800" title="30 分鐘：流螢"><span>✨</span></div>
                        <div class="reward-stop" data-at="5400" title="90 分鐘：星空"><span>🌌</span></div>
                        <div class="reward-stop" data-at="9300" title="155 分鐘：流星雨"><span>🌠</span></div>
                        <div class="reward-stop" data-at="14400" title="240 分鐘：星鯨"><span>🐋</span></div>
                    </div>
                    <div id="meteor-forecast-text"></div>
                    <div class="reward-stats">
                        <div title="今日流星雨的密度，連續達標會增加"><span id="meteor-rate" class="playfair-num">750</span>顆 / 小時<small>今日流星雨</small></div>
                        <div title="由昨天的幸運值加成"><span class="playfair-num"><span id="rare-chance">7.5</span>%</span>稀有機率<small>昨日幸運 <span id="yesterday-luck-val">0</span> 點<br>加成 +<span id="yesterday-luck-bonus">0.0</span>%</small></div>
                        <div title="點泡泡累積，會加成明天的稀有機率"><span id="luck-value" class="playfair-num">0</span>今日幸運值<small>明日加成<br>+<span id="today-luck-bonus">0.0</span>%</small></div>
                    </div>
                </div>

                <div class="subject-list" id="subject-list"></div>
                <div class="add-subject">
                    <input type="text" id="new-sub-input" placeholder="新增科目 (例如: IC 設計)">
                    <button onclick="addSubject()">+</button>
                </div>
            </div>

            <div class="drawer-view" id="view-rewards">
                <div class="header-row">
                    <h3>獎勵</h3>
                </div>
                <div id="rewards-body"></div>
            </div>

            <div class="drawer-view" id="view-settings">
                <div class="header-row">
                    <h3>設定</h3>
                </div>
                
                <button class="reward-entry" style="margin: 0 0 18px;" onclick="startTour()"><span>🧭 重看導覽</span><span>一分鐘 ›</span></button>

                <div class="set-label" style="margin-top: 0;">畫面</div>
                <div class="set-chips">
                    <label class="set-chip"><input type="checkbox" id="chk-fullscreen" onchange="toggleFullScreen()"><span><b>⛶</b>全螢幕</span></label>
                    <label class="set-chip"><input type="checkbox" id="chk-24hr" onchange="toggle24Hr()"><span><b>24H</b>24 小時制</span></label>
                    <label class="set-chip"><input type="checkbox" id="chk-show-seconds" onchange="toggleShowSeconds()"><span><b>:00</b>顯示秒數</span></label>
                    <label class="set-chip" title="手機會卡時打開：星星固定不動、一樣會閃爍"><input type="checkbox" id="chk-lite-sky" onchange="toggleLiteSky()"><span><b>✦</b>簡化星空</span></label>
                </div>

                <div class="set-label">每日連勝提醒</div>
                <div class="set-row remind-row">
                    <button class="ctl-switch" id="remind-switch">關</button>
                    <input type="time" id="remind-time" aria-label="提醒時間">
                    <button class="panel-btn" id="remind-calendar">＋ 手機日曆</button>
                </div>
                <p class="env-note" id="remind-note" style="margin-top:8px;"></p>

                <div class="set-label">雲端備份（用自己的 Google 帳號）</div>
                <div class="set-row" id="cloud-row">
                    <button class="panel-btn" onclick="backupToGoogleDrive()">↑ 備份到雲端</button>
                    <button class="panel-btn" onclick="restoreFromGoogleDrive()">↓ 從雲端還原</button>
                </div>
                <p class="env-note" id="sync-note" style="margin-top:8px;"></p>

                <div class="set-label">禮包碼</div>
                <div class="set-row">
                    <input type="text" id="redeem-input" placeholder="輸入兌換碼">
                    <button class="panel-btn" style="flex: 0 0 70px;" onclick="redeemCode()">兌換</button>
                </div>

                <details class="set-guide">
                    <summary>操作指南與生態時刻表</summary>
                    <div>
                    <!-- 基礎操作與系統說明 (使用短句條列，避免換行尷尬) -->
                    <ul style="padding-left: 18px; margin: 0 0 18px 0; display: flex; flex-direction: column; gap: 6px; color: #a0a0a0;">
                        <li><strong>計時操作：</strong>空白鍵暫停 / 繼續，暫停後可按右下角「重置」，已專注的時數會保留。</li>
                        <li><strong>模式切換：</strong>右下角圖示可選時鐘、正計時、倒數。</li>
                        <li><strong>切換不中斷：</strong>切到別頁時計時照跑；正計時與倒數一次只能跑一個，要先暫停才能開始另一個。</li>
                        <li><strong>倒數選時間：</strong>電腦用滾輪或上下鍵切換四個預設時間，也可以點分鐘數直接輸入，點畫面開始。</li>
                        <li><strong>手機會卡：</strong>在上方「畫面」打開簡化星空，星星不再旋轉，但仍會閃爍。</li>
                        <li><strong>全螢幕：</strong>按右下角按鈕旁的方框，或鍵盤 F。</li>
                        <li><strong>超時：</strong>倒數結束後會有小小的指針聲，按重置可把超出的時間加入總時數。</li>
                        <li><strong>聲音：</strong>在右下角面板選音樂，正計時與倒數各記各的；音量與特效在右側控制台。成長曲依今天的總時長解鎖，讀書情境隨時可選。</li>
                        <li><strong>獎勵：</strong>左側欄的「獎勵」用專注時收集到的螢火蟲、流星與星鯨來換，分成現實生活與 App 內兩種。</li>
                        <li><strong>隱藏圖鑑：</strong>有 8 種隱藏款只在專注計時中出現，在獎勵頁的「隱藏」看線索。</li>
                        <li><strong>節日：</strong>台灣的節日前兩天到當天，讀滿 1 小時會有螢火蟲排成節日圖案，連勝火焰也會應景。</li>
                        <li><strong>連勝：</strong>每天專注滿 1 小時就算 1 天，早上 6 點換日。點左側的天數可重看火焰動畫。</li>
                        <li><strong>任務管理：</strong>左側可新增專注科目，長按即可拖曳排序。</li>
                        <li><strong>系統防護：</strong>重整不漏秒，圖鑑與時數皆可備份至雲端。</li>
                    </ul>
                    
                    <!-- 垂直時間軸 (Timeline) -->
                    <div style="margin: 10px 0 15px 10px; border-left: 2px solid rgba(139, 115, 85, 0.3); padding-left: 15px; position: relative; display: flex; flex-direction: column; gap: 16px;">
                        
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #8B7355; border-radius: 50%; box-sizing: border-box;"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">25 <span style="font-size:10px; color:#888;">MIN</span> <span style="font-size:11px; color:#8B7355; font-family:'Noto Serif JP', serif; font-weight:normal;">(專注循環)</span></strong><br>
                            <span style="color:#a0a0a0;">燒瓶滿水觸發進化，變換專屬背光 (種子➔群山)</span>
                        </div>
                        
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #aaff64; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 6px rgba(170, 255, 100, 0.3);"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">30 <span style="font-size:10px; color:#888;">MIN</span></strong><br>
                            <span style="color:#a0a0a0;">喚醒森林的流螢點點 ✨</span>
                        </div>
                        
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #80d8ff; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 8px rgba(0, 176, 255, 0.5);"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">60 <span style="font-size:10px; color:#888;">MIN</span></strong><br>
                            <span style="color:#a0a0a0;">邂逅「星藍 / 晨金」稀有螢火蟲</span>
                        </div>
                        
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #e8e8e8; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 8px rgba(255, 255, 255, 0.35);"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">90 <span style="font-size:10px; color:#888;">MIN</span></strong><br>
                            <span style="color:#a0a0a0;">滿天星空，每 10 分鐘織成一個星座，織到 150 分</span>
                        </div>
                        
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #ff9800; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 8px rgba(255, 152, 0, 0.5);"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">155 <span style="font-size:10px; color:#888;">MIN</span></strong><br>
                            <span style="color:#a0a0a0;">星空降下流星雨，特殊流星會有小音效 🌠</span>
                        </div>
                        
                        <!-- 修正：把 background 改成 #1a1a1a，讓它中間變黑色的空心圓 -->
                        <div style="position: relative;">
                            <div style="position: absolute; left: -22px; top: 3px; width: 12px; height: 12px; background: #1a1a1a; border: 2px solid #8B7355; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 10px rgba(184, 166, 255, 0.4);"></div>
                            <strong style="color:#fff; font-family:'Oswald', sans-serif; font-size:13px; letter-spacing: 0.5px;">240 <span style="font-size:10px; color:#888;">MIN</span></strong><br>
                            <span style="color:#a0a0a0;">星鯨游過夜空，並解鎖環境自訂 🐋</span>
                        </div>
                        
                    </div>

                    <!-- 修正：加上 <ul> 與 <li>，讓它前面出現點點，並且維持在最下方 -->
                    <ul style="padding-left: 18px; margin: 0; display: flex; flex-direction: column; color: #a0a0a0;">
                        <li><strong>星塵傳承：</strong>點擊泡泡累積幸運值，會提升明日遇見稀有流星的機率。</li>
                    </ul>
                    </div>
                </details>
            </div>
        </div>
        <div class="drawer-nav" id="drawer-nav">
            <button data-view="records"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>任務</button>
            <button data-view="rewards"><svg viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.5S9.5 2.5 12 7M12 7c3 0 5-1 5-2.5S14.5 2.5 12 7"/></svg>獎勵<b id="reward-entry-note"></b></button>
            <button data-view="settings"><svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/></svg>設定</button>
        </div>
    </div>

    <div class="drawer right-drawer" id="theme-drawer" style="display: none;">
        <div class="drawer-view-container">
            <div class="drawer-view">
                <div class="header-row">
                    <h3>控制台</h3>
                </div>

                <div class="ctl-card">
                    <div class="ctl-head">聲音</div>
                    <div class="ctl-line first"><span>背景音樂</span><button class="ctl-switch" id="music-switch">關</button></div>
                    <label class="ctl-volume" id="music-volume-row"><span>音樂音量</span><input type="range" class="volume-music" min="0" max="100"></label>
                    <div class="ctl-line"><span>特效音</span><button class="ctl-switch" data-sfx-toggle="">開</button></div>
                    <div id="sfx-controls">
                        <label class="ctl-volume"><span>特效音量</span><input type="range" id="sfx-volume" min="0" max="100"></label>
                        <div class="panel-row">
                            <button class="panel-btn" data-sfx-test="超亮">試聽 流星</button>
                            <button class="panel-btn" data-sfx-test="火流星">火流星</button>
                            <button class="panel-btn" data-sfx-test="晨金螢火蟲">金粉</button>
                        </div>
                    </div>
                </div>

                <div class="ctl-card">
                    <div class="ctl-head">夜空與背光</div>
                    <p class="env-note" id="env-note"></p>
                    <div class="env-grid env-lock">
                        <label class="set-chip"><input type="checkbox" id="chk-fireflies"><span><b>✨</b>流螢</span></label>
                        <label class="set-chip"><input type="checkbox" id="chk-stars"><span><b>🌌</b>星空</span></label>
                        <label class="set-chip"><input type="checkbox" id="chk-shooting"><span><b>🌠</b>流星雨</span></label>
                        <label class="set-chip"><input type="checkbox" id="chk-whale"><span><b>🐋</b>星鯨</span></label>
                    </div>
                    <div class="glow-row env-lock" id="emoji-selector">
                        <button class="stage-emoji-btn auto" onclick="selectGlowStage(-1)" title="隨專注階段變化">自動</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(0)" title="純淨白光">⚪</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(1)" title="沉睡種子">🌰</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(2)" title="萌發新芽">🌱</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(3)" title="舒展枝葉">🌿</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(4)" title="堅韌花朵">🌸</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(5)" title="甜美果實">🍅</button>
                        <button class="stage-emoji-btn" onclick="selectGlowStage(6)" title="繁盛群山">🗻</button>
                    </div>
                    <div class="set-row" style="margin-top:10px;">
                        <button id="btn-hide-clock" class="action-btn" onclick="toggleHideClock()">隱藏時鐘</button>
                        <button id="btn-view-mode" class="action-btn" onclick="enterViewMode()">觀賞模式</button>
                    </div>
                </div>

                <div class="ctl-card">
                    <div class="ctl-head">我的收藏<button class="ctl-switch" onclick="openRewards()">兌換獎勵</button></div>
                    <div id="meteor-collection-list"></div>
                    <button class="reward-entry" onclick="rewardTab = 'hidden'; openRewards()"><span>❔ 隱藏圖鑑</span><span id="hidden-note"></span></button>
                </div>
            </div>
        </div>
    </div>

    <div class="toast" id="toast">
        <span id="toast-text"></span>
    </div>

    <div class="clock-container" id="clock-area" title="左鍵/空白鍵：暫停或繼續&#10;右鍵雙擊，或暫停後按「重置」：重置計時">
        
        <div class="main-cards">
            <!-- 包裹小時卡片與 AM/PM 的容器 -->
            <div class="card-wrapper">
                <div class="flip-unit" id="hours"></div>
                <div class="ampm" id="ampm">PM</div>
            </div>

            <div class="flip-unit" id="minutes"></div>
        </div>
        
        <div class="flip-unit tiny" id="seconds">
            <div class="tiny-sec-text" id="sec-text">00</div>
            <div class="water-container" id="water-container">
                <div class="water-layer-1" id="water-wave-1"></div>
                <div class="water-layer-2" id="water-wave-2"></div>
            </div>
        </div>
    </div>

    <div id="mini-clock" aria-hidden="true"></div>
    <button class="fs-btn" id="btn-fullscreen" title="全螢幕（F）" aria-label="全螢幕"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path id="fs-path" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
    <div class="mode-toggle" id="toggle-btn" title="模式與聲音">⚪</div>
    <button class="reset-btn" id="reset-btn">↺ 重置</button>

    <div id="peek-note"><span id="peek-text"></span><b id="peek-time"></b><button id="peek-stop"></button></div>

    <div id="tour" role="dialog" aria-modal="true" aria-label="新手導覽"><div id="tour-spot"></div><div id="tour-card"></div></div>

    <div id="streak-overlay" role="dialog" aria-modal="true" aria-label="連勝天數">
        <button id="streak-close" aria-label="關閉">×</button>
        <div id="streak-fest"></div>
        <div class="streak-flame" id="streak-flame">
        </div>
        <div id="streak-number"></div>
        <div id="streak-label">天連勝</div>
        <div id="streak-week"></div>
        <div id="streak-note"></div>
        <button id="streak-gift"></button>
    </div>

    <div class="claim-overlay" id="claim-overlay">
        <div class="claim-box" role="dialog" aria-modal="true" aria-labelledby="claim-title">
            <div class="claim-title" id="claim-title">這一輪超出了</div>
            <div id="claim-time"></div>
            <div id="claim-text"></div>
            <div class="panel-row">
                <button class="panel-btn" id="claim-no">不加入</button>
                <button class="panel-btn" id="claim-yes">加入</button>
            </div>
            <button class="panel-btn" id="claim-cancel">取消，先不重置</button>
        </div>
    </div>

    <div class="mode-panel" id="mode-panel">
        <div class="panel-col">
        <div id="stage-status"></div>
        <div class="panel-row">
            <button class="panel-btn" data-mode="clock">時鐘</button>
            <button class="panel-btn" data-mode="timer">正計時</button>
            <button class="panel-btn" data-mode="countdown">倒數</button>
        </div>

        <div id="cd-settings">
            <div class="panel-row">
                <button class="panel-btn preset-btn" data-min="15">15<small>卡關題</small></button>
                <button class="panel-btn preset-btn" data-min="30">30<small>低能量</small></button>
                <button class="panel-btn preset-btn" data-min="60">60<small>一單元</small></button>
                <button class="panel-btn preset-btn" data-min="100">100<small>模擬考</small></button>
            </div>
            <div class="panel-row cd-stepper">
                <button class="panel-btn" data-step="-5" aria-label="減少 5 分鐘">−</button>
                <label class="cd-field" title="點一下直接輸入"><input type="number" id="cd-minutes" inputmode="numeric" min="1" max="600" aria-label="倒數分鐘數">分鐘<i>✎</i></label>
                <button class="panel-btn" data-step="5" aria-label="增加 5 分鐘">+</button>
            </div>
            <button class="panel-btn" id="cd-start">開始</button>
        </div>
        <div class="panel-row panel-foot">
            <button class="panel-btn" data-check="chk-fullscreen">全螢幕</button>
            <button class="panel-btn" data-check="chk-24hr">24 小時制</button>
            <button class="panel-btn" data-check="chk-show-seconds">秒數</button>
        </div>

        </div>
        <div class="panel-col">
        <div class="panel-label" id="panel-sound-label">背景音樂</div>
        <div class="sound-block" data-for="panel"></div>
        <input type="range" class="volume-music" min="0" max="100" aria-label="背景音樂音量">
        <div class="panel-row" style="margin-top:12px;"><button class="panel-btn" data-sfx-toggle="特效音：">特效音</button></div>
        <label class="notif-row" id="notif-row"><span>通知列迷你時鐘<small>有開聲音時才顯示，會暫停其他 App 的音樂</small></span><input type="checkbox" id="chk-notif"></label>
        </div>
    </div>

    <script>
        // 第一次使用：還沒有任何紀錄的裝置，載入後自動播導覽（看完或跳過就不再出現）
        const isFirstVisit = !localStorage.getItem('zenRestore') && (localStorage.getItem('zenTour') === 'new' || !['zenLastDate', 'zenSubjects', 'zenInstallDate'].some(key => localStorage.getItem(key)));
        if (localStorage.getItem('zenRestore')) localStorage.setItem('zenTour', 'done'); // 會還原備份的人已經用過了
        else if (isFirstVisit) localStorage.setItem('zenTour', 'new');
        // 雲端還原：在讀取任何資料之前，把備份換上去
        const restoredFromCloud = (() => {
            let data; try { data = JSON.parse(localStorage.getItem('zenRestore')); } catch (e) {}
            localStorage.removeItem('zenRestore'); if (!data) return false;
            const keepLocal = ['zenLiteSky', 'zenReminder', 'zenNotif', 'zenTour'].filter(key => localStorage.getItem(key) !== null); // 和裝置有關的設定，這台設過就保留
            let next = data.storage;
            if (next) Object.keys(localStorage).filter(key => key.startsWith('zen') && !keepLocal.includes(key)).forEach(key => localStorage.removeItem(key));
            else { // 舊版備份只有部分欄位：有的換上，沒有的保留這台原本的
                next = {};
                if (data.subjects) next.zenSubjects = JSON.stringify(data.subjects);
                if (data.meteorCollection) next.zenMeteorCollection = JSON.stringify(data.meteorCollection);
                if (data.rewards) next.zenRewards = JSON.stringify(data.rewards);
                if (typeof data.luckValue === 'number') next.zenLuckValue = data.luckValue;
                for (const key of ['zenInstallDate', 'zenZen666Date', 'zenZen666Count', 'zenMeteorStreak', 'zenMeteorRate', 'zenIsTimerMode', 'zenTimerSeconds']) if (data[key] !== undefined && data[key] !== null) next[key] = data[key];
                const dayOf = (time) => new Date(time - 6 * 3600 * 1000).toDateString();
                if (next.zenMeteorStreak !== undefined) next.zenLastDate = dayOf(data.timestamp || Date.now()); // 時數屬於備份那天，不能算成今天的
                else if (data.subjects && dayOf(data.timestamp || 0) !== dayOf(Date.now())) next.zenSubjects = JSON.stringify(data.subjects.map(sub => ({ ...sub, totalSeconds: 0, sessions: 0 }))); // 最早期的備份沒有連勝資料，別動到這台的連勝
            }
            for (const key in next) if (key.startsWith('zen') && !keepLocal.includes(key)) localStorage.setItem(key, next[key]);
            localStorage.setItem('zenSync', data.timestamp || 0);
            return true;
        })();

        let isTimerMode = false;
        let isPaused = false; 
        let timerSeconds = parseInt(localStorage.getItem('zenTimerSeconds')) || 0;
                // 💡 檢查是否有先前重新整理前保存的計時狀態
let savedTimerMode = localStorage.getItem('zenIsTimerMode') === 'true';
if (savedTimerMode) {
    isTimerMode = true;
    isPaused = true; // 強制設定為暫停狀態
    timerSeconds = parseInt(localStorage.getItem('zenTimerSeconds')) || 0;
}
        // ⏳ 倒數模式：isTimerMode 同樣為 true，timerSeconds 一律代表「已專注秒數」，
        //    只有畫面顯示改成 countdownTotal - timerSeconds，所以階段、特效、科目累計都沿用原本邏輯
        let countdownTotal = parseInt(localStorage.getItem('zenCountdownTotal')) || 1800;
        let isCountdown = savedTimerMode && localStorage.getItem('zenIsCountdown') === 'true';
        if (isCountdown) timerSeconds = Math.min(parseInt(localStorage.getItem('zenCountdownElapsed')) || 0, countdownTotal);
        // 切回某個模式時是否要接著跑（正計時第一次點進去就開始，倒數要先設定時間）
        const shouldRun = { timer: !savedTimerMode, countdown: false };
        isPaused = true; // 看時鐘時計時器可以在背後繼續跑，所以「是否在跑」只看 isPaused
        let lastTickTime = Date.now(); // 以實際時間推算秒數，背景休眠也不會漏秒或重複計算

        // 目前畫面：clock / timer / countdown。真正在跑的是 isCountdown 指的那一個，
        // 它在跑的時候切到另一頁只是「看」，要先暫停才能開始另一個。
        let viewMode = !savedTimerMode ? 'clock' : (isCountdown ? 'countdown' : 'timer');
        function isPeeking() { return viewMode !== 'clock' && (viewMode === 'countdown') !== isCountdown; }
        function saveTimerSeconds() { localStorage.setItem(isCountdown ? 'zenCountdownElapsed' : 'zenTimerSeconds', timerSeconds); }
        // 目前階段：正計時看這次的秒數；倒數每輪都從 0 開始，所以接續今日總時數往上長
        function getCurrentCycle() { return Math.floor((isCountdown ? totalDailySecondsGlobal : timerSeconds) / SECONDS_PER_CYCLE); }
        let overtimeSeconds = parseInt(localStorage.getItem('zenOvertime')) || 0; // 倒數結束後多做的秒數，重置時才決定要不要計入
        function isCountdownDone() { return isCountdown && timerSeconds >= countdownTotal; }
        let clockInterval, timerInterval;
        let effectTimeout; 
        let resetPending = false; 
        let resetTimeout;         
        let currentSessionSubjectId = null; 
        let isClockHidden = false;
        let isViewingMode = false;
        let deletePendingId = null; 
        
        let is24HourMode = localStorage.getItem('zen24Hour') === 'true';
        let isShowSecondsMode = localStorage.getItem('zenShowSeconds') !== 'false';
        
        document.getElementById('chk-24hr').checked = is24HourMode;
        document.getElementById('chk-show-seconds').checked = isShowSecondsMode;
        document.getElementById('sec-text').style.opacity = isShowSecondsMode ? 1 : 0;

        let meteorCollection = {};
        try {
            let storedMeteor = localStorage.getItem('zenMeteorCollection');
            if (storedMeteor) meteorCollection = JSON.parse(storedMeteor) || {};
        } catch (e) {
            meteorCollection = {};
        }

        let subjects = [ { id: Date.now(), name: '預設任務', totalSeconds: 0, sessions: 0 } ];
        try {
            let storedSubs = localStorage.getItem('zenSubjects');
            if (storedSubs) {
                let parsedSubs = JSON.parse(storedSubs);
                if (Array.isArray(parsedSubs) && parsedSubs.length > 0) {
                    subjects = parsedSubs;
                }
            }
        } catch (e) {}

        const SECONDS_PER_CYCLE = 1500;     
        const THRESHOLD_FIREFLIES = 1800;   
        const THRESHOLD_STARS = 5400;       
        const THRESHOLD_SHOOTING = 9300;    // 比背光換色（每 25 分）晚 5 分，兩件事不會擠在一起
        const STREAK_GOAL = 3600; // 每天滿 1 小時就算連勝
        const THRESHOLD_WHALE = 14400;     
        const UNLOCK_CUSTOM_THRESHOLD = 14400;

        const baseStageIcon = '⚪';
        const storyLines = [
            { name: '沉睡種子', icon: '🌰', color: '#8B7355', glow: 'rgba(180, 140, 100, 0.85)' }, 
            { name: '萌發新芽', icon: '🌱', color: '#4F6B56', glow: 'rgba(100, 150, 110, 0.85)' }, 
            { name: '舒展枝葉', icon: '🌿', color: '#415945', glow: 'rgba(80, 120, 85, 0.85)' }, 
            { name: '堅韌花朵', icon: '🌸', color: '#7A4B56', glow: 'rgba(160, 90, 100, 0.85)' }, 
            { name: '甜美果實', icon: '🍅', color: '#82453A', glow: 'rgba(180, 80, 60, 0.85)' }, 
            { name: '繁盛群山', icon: '🗻', color: '#2C3E50', glow: 'rgba(60, 100, 150, 0.85)' }  
        ];

        let highestStageIndex = 0;
        // ⭐ 新增：自訂背光的變數
        let isCustomGlowLocked = localStorage.getItem('zenCustomGlowLocked') === 'true';
        let customGlowIndex = parseInt(localStorage.getItem('zenCustomGlowIndex')) || 0;

        // 初始化 UI 狀態
        renderEmojiSelector();

        // 背光顏色：-1 = 自動（隨階段），0～6 = 固定某一階段
        function selectGlowStage(index) {
            isCustomGlowLocked = index >= 0;
            if (index >= 0) customGlowIndex = index;
            localStorage.setItem('zenCustomGlowLocked', isCustomGlowLocked);
            localStorage.setItem('zenCustomGlowIndex', customGlowIndex);
            renderEmojiSelector(); followSoundStage();
            updateBacklightAndNorthStar(getCurrentCycle(), isTimerMode, isPaused);
        }

        function renderEmojiSelector() {
            document.querySelectorAll('.stage-emoji-btn').forEach((btn, idx) => btn.classList.toggle('active', idx - 1 === (isCustomGlowLocked ? customGlowIndex : -1)));
        }

        let luckValue = parseInt(localStorage.getItem('zenLuckValue')) || 0;
        let yesterdayLuck = parseInt(localStorage.getItem('zenYesterdayLuck')) || 0;
        const LUCK_CAP = 40; 
        
        let totalDailySecondsGlobal = 0;

        let bubbleCooldowns = [0, 0, 0];
        const BUBBLE_COOLDOWN_MS = 10 * 60 * 1000;
        const baseBubbleTasks = [ '喝一杯溫水', '望向遠方發呆', '站起來伸展肩頸', '閉眼深呼吸三次', '轉動手腕放鬆', '舒展背部肌肉' ];

        const motivationalQuotes = [
            "把多巴胺留給目標達成的那一刻。現在的枯燥，正在為未來的自由買單。",
            "就像肌肉需要承受阻力才能撕裂與生長，此刻的克制，正在鍛鍊你的心智。",
            "當下逃避的痛苦，未來會加倍奉還。選擇現在吃苦，把真正的享受留給到達理想目標的自己。",
            "此刻，只有你跟眼前的挑戰。",
            "焦慮是因為試圖控制未來。收回思緒，你唯一能掌控的，就是按下計時器的這一秒。",
            "環境再糟，也剝奪不了你的選擇權。把煩惱暫停，專注力在哪裡，你的世界就在哪裡。",
            "當大腦瘋狂發送放棄的訊號時，記住，你其實只發揮了 40% 的潛力。再多撐五分鐘就好。",
            "痛苦是短暫的，但撐過去之後刻在腦裡的知識是永遠的。勇敢迎戰。",
            "讀不懂的挫折感，代表你正在跨越舒適圈的邊界。感到痛苦，就代表你正在升級。",
            "允許自己短暫失落，但不要允許自己停下腳步。"
        ];
        
        // 🔑 你的 Google API Client ID
        const CLIENT_ID = '410377047861-quaoeeams1i8oqr1dfsikn8u0hb8tvvp.apps.googleusercontent.com';
        const SCOPES = 'https://www.googleapis.com/auth/drive.file';

        const BACKUP_SKIP = ['zenRestore', 'zenSync']; // 只跟這台裝置有關，不進備份
        function backupSummary() { return `連勝 ${getStreak()} 天、今天 ${Math.floor(totalDailySecondsGlobal / 60)} 分鐘、收藏 ${Object.values(meteorCollection).reduce((sum, n) => sum + n, 0)} 個`; }
        function shortTime(stamp) { const d = new Date(stamp); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
        // 記住這台裝置最後一次和雲端一致是哪一份，才看得出另一台是不是更新過
        function lastSync() { return parseInt(localStorage.getItem('zenSync')) || 0; }
        function markSync(stamp) { localStorage.setItem('zenSync', stamp); showSyncNote(); }
        function showSyncNote() { document.getElementById('sync-note').innerText = lastSync() ? `這台上次與雲端同步：${shortTime(lastSync())}` : '時數、收藏、獎勵與設定，都存進你自己的雲端硬碟'; }

        // 雲端備份主函式
        function backupToGoogleDrive() {
            // 這個程式存的資料名稱都以 zen 開頭，整包帶走，以後新增的項目也不會漏
            saveSubjects(); saveRewards();
            const storage = {};
            for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key.startsWith('zen') && !BACKUP_SKIP.includes(key)) storage[key] = localStorage.getItem(key); }
            const backupData = { version: 2, timestamp: Date.now(), storage, summary: backupSummary() };

            const fileContent = JSON.stringify(backupData, null, 2);
            const file = new Blob([fileContent], { type: 'application/json' });

            // 呼叫 Google Token 授權視窗
            const tokenClient = google.accounts.oauth2.initTokenClient({
                client_id: CLIENT_ID,
                scope: SCOPES,
                callback: async (response) => {
                    if (response.error !== undefined) {
                        showTextToast("❌ 授權失敗", 2500);
                        return;
                    }
                    showTextToast("☁️ 正在備份至 Google 雲端...", 2000);
                    try {
                        const cloud = await downloadFileFromDrive(response.access_token);
                        if (cloud && cloud.timestamp !== lastSync() && !confirm(`雲端有一份這台裝置還沒同步過的備份。\n\n雲端（${shortTime(cloud.timestamp)}）：${cloud.summary || '舊版備份'}\n這台：${backupData.summary}\n\n按「確定」會用這台的資料蓋掉雲端。\n如果雲端那份比較新，請按「取消」，改按「從雲端還原」。`)) { showTextToast('已取消，雲端資料沒有變動', 3000); return; }
                        await uploadFileToDrive(response.access_token, file);
                        markSync(backupData.timestamp);
                        showTextToast("✨ 雲端備份成功！", 3000);
                    } catch (err) {
                        console.error(err);
                        showTextToast("❌ 備份上傳失敗", 2500);
                    }
                },
            });
            tokenClient.requestAccessToken({ prompt: '' });
        }

        // 上傳檔案至 Google 雲端硬碟
        async function uploadFileToDrive(accessToken, file) {
            const metadata = {
                name: 'zen_timer_backup.json',
                mimeType: 'application/json',
            };

            // 檢查雲端是否已經有舊的備份檔，有的話先刪除或覆蓋
            const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=name='zen_timer_backup.json' and trashed=false&orderBy=modifiedTime desc`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const searchData = await searchRes.json();
            
            let fileId = null;
            if (searchData.files && searchData.files.length > 0) {
                fileId = searchData.files[0].id;
            }

            const form = new FormData();
            form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            form.append('file', file);

            let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
            let method = 'POST';

            if (fileId) {
                url = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`;
                method = 'PATCH';
            }

            const res = await fetch(url, {
                method: method,
                headers: { Authorization: `Bearer ${accessToken}` },
                body: form,
            });
            if (!res.ok) throw new Error('Upload failed');
        }

        // 雲端還原主函式
        function restoreFromGoogleDrive() {
            const tokenClient = google.accounts.oauth2.initTokenClient({
                client_id: CLIENT_ID,
                scope: SCOPES,
                callback: async (response) => {
                    if (response.error !== undefined) {
                        showTextToast("❌ 授權失敗", 2500);
                        return;
                    }
                    showTextToast("🔍 正在尋找雲端備份...", 2000);
                    try {
                        const data = await downloadFileFromDrive(response.access_token);
                        if (!data) {
                            showTextToast("⚠️ 找不到雲端備份檔案", 3000);
                            return;
                        }

                        if (!confirm(`要用雲端的備份取代這台裝置的資料嗎？\n\n雲端（${shortTime(data.timestamp)}）：${data.summary || '舊版備份'}\n這台：${backupSummary()}`)) { showTextToast('已取消，這台的資料沒有變動', 3000); return; }
                        // 先放在一旁，重新整理時在程式啟動前一次換上，才不會被正在跑的計時蓋掉
                        localStorage.setItem('zenRestore', JSON.stringify(data)); location.reload();
                    } catch (err) {
                        console.error(err);
                        showTextToast("❌ 還原失敗", 2500);
                    }
                },
            });
            tokenClient.requestAccessToken({ prompt: '' });
        }

        // 從 Google 雲端硬碟下載備份檔
        async function downloadFileFromDrive(accessToken) {
            const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=name='zen_timer_backup.json' and trashed=false&orderBy=modifiedTime desc`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const searchData = await searchRes.json();
            
            if (!searchData.files || searchData.files.length === 0) {
                return null;
            }

            const fileId = searchData.files[0].id;
            const fileRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            
            if (!fileRes.ok) throw new Error('Download failed');
            return await fileRes.json();
        }

        // 🎁 兌換碼處理邏輯（含 ZEN666 每日限領 3 次限制）
        function redeemCode() {
            const input = document.getElementById('redeem-input');
            const code = input.value.trim().toUpperCase(); // 自動轉大寫
            
            if (!code) {
                showTextToast("請先輸入兌換碼", 2000);
                return;
            }

            let message = "";

            if (code === 'ZEN666') {
                // 檢查今日已領取次數
                const todayStr = new Date().toDateString();
                let lastClaimDate = localStorage.getItem('zenZen666Date') || "";
                let claimCount = parseInt(localStorage.getItem('zenZen666Count')) || 0;

                // 如果換了一天，重置次數
                if (lastClaimDate !== todayStr) {
                    lastClaimDate = todayStr;
                    claimCount = 0;
                }

                if (claimCount >= 3) {
                    showTextToast("⏳ ZEN666 今日領取額度已滿（每日限 3 次）", 3500);
                    input.value = '';
                    return;
                }

                // 增加次數並記錄
                claimCount++;
                localStorage.setItem('zenZen666Date', lastClaimDate);
                localStorage.setItem('zenZen666Count', claimCount);

                luckValue += 6; // 每次 +6 點幸運值
                localStorage.setItem('zenLuckValue', luckValue);
                renderDrawer();
                message = `🎉 兌換成功！幸運值 +6 (今日已領 ${claimCount}/3 次)`;
            } 
            else if (code === 'LUCKYDAY') {
                luckValue += 10;
                localStorage.setItem('zenLuckValue', luckValue);
                renderDrawer();
                message = "✨ 兌換成功！幸運值 +10";
            } 
            else if (code === 'COSMIC') {
                luckValue += 3;
                localStorage.setItem('zenLuckValue', luckValue);
                renderDrawer();
                message = "🌌 宇宙共鳴！幸運值 +3";
            } 
            else if (code === 'METEOR') {
                meteorCollection['火流星'] = (meteorCollection['火流星'] || 0) + 2;
                meteorCollection['人造衛星'] = (meteorCollection['人造衛星'] || 0) + 1;
                localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
                renderMeteorCollection();
                message = "🌠 獲得禮包：火流星 x2、人造衛星 x1！";
            }
            else if (code === 'TK888') {
                // 設定 5 分鐘後的時間戳記
                const expireTime = Date.now() + 5 * 60 * 1000;
                localStorage.setItem('zenTK888Expire', expireTime);
                
                // 加入一個帶有 300 分鐘 (18000秒) 的暫時任務
                subjects.push({ id: Date.now(), name: '體驗卡任務 (5分鐘後消失)', totalSeconds: 18000, sessions: 1 });
                saveSubjects();
                renderDrawer();
                message = "🎁 TK888 兌換成功！已獲得 5 分鐘體驗任務！";
                
                // 設定 5 分鐘後自動刪除該任務
                setTimeout(() => {
                    subjects = subjects.filter(s => !s.name.includes('體驗卡任務'));
                    localStorage.removeItem('zenTK888Expire');
                    if (!subjects.find(s => s.id == activeSubjectId)) activeSubjectId = subjects[0].id; // 如果刪到當前科目則切換回預設
                    saveSubjects();
                    renderDrawer();
                    showTextToast("⏳ 體驗卡任務已到期消失，控制台重新鎖定", 4500);
                }, 5 * 60 * 1000);
            }
            else if (code === 'TEST300') {
                subjects.push({ id: Date.now(), name: '兌換碼增加 300 分鐘', totalSeconds: 18000, sessions: 1 });
                saveSubjects(); 
                renderDrawer(); 
                message = "🚀 已加入 300 分鐘記錄並解鎖右側欄";
            } 
            else if (code === 'TESTCLEAR') {
                subjects = subjects.filter(s => !s.name.includes('300 分鐘'));
                if (subjects.length === 0) {
                    subjects = [ { id: Date.now(), name: '預設任務', totalSeconds: 0, sessions: 0 } ];
                }
                if (!subjects.find(s => s.id == activeSubjectId)) {
                    activeSubjectId = subjects[0].id;
                }
                saveSubjects();
                renderDrawer();
                message = "🧹 已清除所有 300 分鐘測試記錄";
            } 
            else {
                showTextToast("❌ 無效的兌換碼", 3000);
                input.value = '';
                return;
            }

            showTextToast(message, 3500);
            input.value = ''; // 清空輸入框
        }

        function toggleDrawer(side) {
            if (side === 'left') {
                if (!document.getElementById('drawer').classList.contains('open')) resetDrawer();
                document.getElementById('drawer').classList.toggle('open');
                document.getElementById('theme-drawer').classList.remove('open');
            } else {
                document.getElementById('theme-drawer').classList.toggle('open');
                document.getElementById('drawer').classList.remove('open');
                clearBadge();
            }
        }

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.drawer') && !e.target.closest('.menu-btn') && !e.target.closest('.toast')) {
                document.getElementById('drawer').classList.remove('open');
                document.getElementById('theme-drawer').classList.remove('open');
            }
        });

        function toggle24Hr() {
            is24HourMode = document.getElementById('chk-24hr').checked;
            localStorage.setItem('zen24Hour', is24HourMode);
            if (!isTimerMode) runClock();
            updateMiniClock(); syncModeUI();
        }

        function toggleShowSeconds() {
            isShowSecondsMode = document.getElementById('chk-show-seconds').checked;
            localStorage.setItem('zenShowSeconds', isShowSecondsMode);
            syncModeUI();
        }

        // 簡化版星空：給手機用，星星數量與亮度比照原本，但不旋轉、只畫螢幕看得到的範圍
        let isLiteSky = localStorage.getItem('zenLiteSky') === 'true', starsHideTimer, starsShown = '', liteSkySize = '';
        function drawLiteStars() {
            const size = `${innerWidth}x${innerHeight}`; if (!isLiteSky || size === liteSkySize) return;
            liteSkySize = size;
            const box = document.getElementById('stars-lite'), scale = Math.min(devicePixelRatio || 1, 2); box.innerHTML = '';
            for (let j = 0; j < 3; j++) {
                const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
                canvas.width = innerWidth * scale; canvas.height = innerHeight * scale; ctx.scale(scale, scale);
                for (let i = 0; i < 53; i++) { // 3 張共約 160 顆，和原本一個螢幕內的數量相同
                    const x = Math.random() * innerWidth, y = Math.random() * innerHeight, r = (Math.random() * 1.5 + 0.8) / 2, alpha = Math.random() * 0.6 + 0.4;
                    ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.22).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, r + 0.6, 0, 7); ctx.fill();
                    ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.75).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
                }
                box.appendChild(canvas);
            }
        }
        // 沒在顯示的星空整個收起來，才不會看不見卻還在耗效能
        function showStars(on) {
            const full = document.getElementById('stars-container'), lite = document.getElementById('stars-lite');
            const active = isLiteSky ? lite : full, other = isLiteSky ? full : lite;
            other.style.display = 'none'; other.style.opacity = 0;
            const key = `${on}${isLiteSky}`; if (key === starsShown) return; // 這裡每秒會被呼叫好幾次，狀態沒變就不用動
            starsShown = key; clearTimeout(starsHideTimer);
            if (on) {
                if (active.style.display === 'none') { active.style.display = ''; void active.offsetWidth; } // 先放回來，淡入才會有過程
                active.style.opacity = 1;
            } else { active.style.opacity = 0; starsHideTimer = setTimeout(() => { active.style.display = 'none'; }, 2100); }
        }
        function applyLiteSky() {
            document.body.classList.toggle('lite-sky', isLiteSky); document.getElementById('chk-lite-sky').checked = isLiteSky;
            if (isLiteSky) { document.getElementById('stars-layer').innerHTML = ''; drawLiteStars(); }
            else { document.getElementById('stars-lite').innerHTML = ''; liteSkySize = ''; if (!document.getElementById('stars-layer').childElementCount) initStars(); }
        }
        function toggleLiteSky() {
            isLiteSky = document.getElementById('chk-lite-sky').checked; localStorage.setItem('zenLiteSky', isLiteSky);
            clearWeave(); applyLiteSky(); updateUniverseBackground(); showTextToast(isLiteSky ? '已換成簡化星空，較省效能' : '已換回完整星空', 2500);
        }
        let liteResizeTimer; window.addEventListener('resize', () => { clearTimeout(liteResizeTimer); liteResizeTimer = setTimeout(() => { drawLiteStars(); clearWeave(); }, 300); });

        function initStars() {
            const container = document.getElementById('stars-layer');
            container.innerHTML = ''; 

            // 圖層維持 12 層，但每層星星增加到 120 顆（總數 1440 顆，效能依舊順暢）
            const numLayers = 12; 
            for (let j = 0; j < numLayers; j++) {
                let layer = document.createElement('div');
                layer.className = 'star-layer';
                
                let size = (Math.random() * 1.5 + 0.8).toFixed(1); 
                layer.style.width = size + 'px';
                layer.style.height = size + 'px';
                
                let duration = (Math.random() * 4 + 3).toFixed(1); 
                let delay = -(Math.random() * 10).toFixed(1); 
                
                layer.style.animation = `twinkleLayer ${duration}s infinite alternate ease-in-out ${delay}s`;

                let boxShadows = [];
                for(let i = 0; i < 120; i++) {
                    let x = (Math.random() * 300).toFixed(1);
                    let y = (Math.random() * 300).toFixed(1);
                    
                    // 💡 修正：基礎亮度拉高至 0.4 到 1.0 之間，消滅過暗的星星！
                    let opacity = (Math.random() * 0.6 + 0.4).toFixed(2); 
                    boxShadows.push(`${x}vw ${y}vh 1px rgba(255, 255, 255, ${opacity})`);
                }
                
                layer.style.boxShadow = boxShadows.join(', ');
                container.appendChild(layer);
            }
        }
        applyLiteSky();

        function renderMeteorCollection() {
            const list = document.getElementById('meteor-collection-list');
            const items = [['火流星', '🔥'], ['綠色', '🟢', '綠色流星'], ['超長', '☄️', '超長流星'], ['超亮', '💫', '超亮流星'], ['人造衛星', '🛰️'], ['星座', '✦', '收集星座'], ['星藍螢火蟲', '🔵'], ['晨金螢火蟲', '🟡'], ['星鯨', '🐋']];
            list.innerHTML = items.filter(([key]) => meteorCollection[key] > 0).map(([key, icon, name]) =>
                `<div class="collect-item"><b>${icon}</b>${name || key}<span class="playfair-num">${meteorCollection[key]}</span></div>`
            ).join('') || '<div style="grid-column: 1 / -1; opacity:0.5; font-size:13px; text-align:center; padding:10px;">尚未遇見幸運事件</div>';
        }
        renderMeteorCollection();

        function getMeteorRate() {
            return parseFloat(localStorage.getItem('zenMeteorRate')) || 750;
        }

        function meteorLoop() {
    // ⭐ 改為 isEffectActive
    const isAllowed = isEffectActive('shooting');
    if (isAllowed && !(isTimerMode && isPaused && !isViewingMode)) {
        spawnMeteorInstance();
    }
    let currentRate = getMeteorRate();
    let baseAvgDelay = 3600000 / currentRate;
    let luckReduction = Math.min(luckValue, LUCK_CAP) * 20; 
    let finalAvgDelay = Math.max(1000, baseAvgDelay - luckReduction);
    
    let minDelay = finalAvgDelay * 0.7;
    let maxDelay = finalAvgDelay * 1.3;
    setTimeout(meteorLoop, Math.random() * (maxDelay - minDelay) + minDelay);
}
        setTimeout(meteorLoop, 2000);

        function fireflyLoop() {
    // ⭐ 改為 isEffectActive
    const isAllowed = isEffectActive('fireflies');
    if (isAllowed && !(isTimerMode && isPaused && !isViewingMode)) {
        if (document.querySelectorAll('.firefly').length < 45) {
            spawnFireflyInstance();
        }
    }
    setTimeout(fireflyLoop, Math.random() * 800 + 600);
}
        setTimeout(fireflyLoop, 1000);

        function spawnSatellite() {
            const isStars = isEffectActive('stars');
            if (isStars && !(isTimerMode && isPaused && !isViewingMode)) {
                const container = document.getElementById('universe-layer');
                let sat = document.createElement('div');
                sat.className = 'satellite';
                
                let edge = Math.floor(Math.random() * 4);
                let startX, startY, endX, endY;
                if (edge === 0) { startX = Math.random()*100; startY = -5; endX = Math.random()*100; endY = 105; }
                else if (edge === 1) { startX = 105; startY = Math.random()*100; endX = -5; endY = Math.random()*100; }
                else if (edge === 2) { startX = Math.random()*100; startY = 105; endX = Math.random()*100; endY = -5; }
                else { startX = -5; startY = Math.random()*100; endX = 105; endY = Math.random()*100; }
                
                sat.style.top = startY + '%';
                sat.style.left = startX + '%';
                container.appendChild(sat);
                
                meteorCollection['人造衛星'] = (meteorCollection['人造衛星'] || 0) + 1;
                localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
                renderMeteorCollection();

                let duration = Math.random() * 20000 + 20000; 
                sat.animate([
                    { opacity: 0, left: startX + '%', top: startY + '%' },
                    { opacity: 0.8, left: (startX + (endX-startX)*0.1) + '%', top: (startY + (endY-startY)*0.1) + '%', offset: 0.1 },
                    { opacity: 0.8, left: (startX + (endX-startX)*0.9) + '%', top: (startY + (endY-startY)*0.9) + '%', offset: 0.9 },
                    { opacity: 0, left: endX + '%', top: endY + '%' }
                ], { duration: duration, easing: 'linear', fill: 'forwards' });

                setTimeout(() => { if (sat.parentNode) sat.remove(); }, duration + 200);
            }
            
            let nextDelay = Math.random() * 600000 + 300000; 
            setTimeout(spawnSatellite, nextDelay);
        }
        let initialSatelliteSpawned = false;

        document.getElementById('chk-fireflies').addEventListener('change', (e) => {
            if (e.target.checked && document.querySelectorAll('.firefly').length === 0) spawnFireflyInstance();
            updateUniverseBackground();
        });
        document.getElementById('chk-shooting').addEventListener('change', (e) => {
            if (e.target.checked) spawnMeteorInstance();
            updateUniverseBackground();
        });
        document.getElementById('chk-stars').addEventListener('change', (e) => {
            updateUniverseBackground();
            if (e.target.checked && !initialSatelliteSpawned) {
                initialSatelliteSpawned = true;
                setTimeout(spawnSatellite, 5000); 
            }
        });
        document.getElementById('chk-whale').addEventListener('change', (e) => { updateUniverseBackground(); if (e.target.checked) spawnWhale(); });
        // 解鎖後的開關要記住，重新整理才不會全部消失
        const ENV_IDS = ['chk-fireflies', 'chk-stars', 'chk-shooting', 'chk-whale'];
        ENV_IDS.forEach(id => {
            document.getElementById(id).checked = localStorage.getItem('zenEnv-' + id) !== 'false';
            document.getElementById(id).addEventListener('change', (e) => localStorage.setItem('zenEnv-' + id, e.target.checked));
        });

        function spawnMeteorInstance() {
            const container = document.getElementById('shooting-stars-layer');
            let star = document.createElement('div');
            star.className = 'shooting-star';
            
            star.style.left = Math.random() * 100 + 'vw'; 
            star.style.top = Math.random() * 100 + 'vh';
            let angle = Math.random() * 360;

            let yesterdayLuckPoints = parseInt(localStorage.getItem('zenYesterdayLuck')) || 0;
            let baseChance = 7.5; 
            let bonusChance = yesterdayLuckPoints * 0.07;
            let totalChance = baseChance + bonusChance;
            
            let isSpecial = Math.random() < (totalChance / 100);
            
            let length = Math.random() * 70 + 30; 
            let duration = Math.random() * 2500 + 1500; 
            let typeClass = 'normal';
            
            if (isSpecial) {
                let rnd = Math.random() * 60; 
                let type;
                if (rnd < 5) type = '綠色';         
                else if (rnd < 20) type = '火流星'; 
                else if (rnd < 40) type = '超長';   
                else type = '超亮';                 
                
                meteorCollection[type] = (meteorCollection[type] || 0) + 1;
                localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
                renderMeteorCollection();
                playMeteorSfx(type);

                if (type === '火流星') {
                    typeClass = 'fire-orange'; duration = Math.random() * 2000 + 3500; length = Math.random() * 60 + 80; 
                } else if (type === '綠色') {
                    typeClass = 'fire-green'; duration = Math.random() * 1500 + 2500; length = Math.random() * 40 + 40; 
                } else if (type === '超長') {
                    typeClass = 'normal'; duration = Math.random() * 1000 + 1200; length = Math.random() * 80 + 120; 
                } else if (type === '超亮') {
                    typeClass = 'fire-bright'; duration = Math.random() * 1500 + 2000; length = Math.random() * 15 + 20; 
                }
            } else {
                typeClass = 'normal'; duration = Math.random() * 1000 + 1000; length = Math.random() * 30 + 20;
            }
            
            star.classList.add(typeClass);
            star.style.width = length + 'px'; 
            
            let travelMultiplier = Math.random() * 2 + 4; 
            let travelDist = length * travelMultiplier;
            if (travelDist < 200) travelDist = 200; 

            container.appendChild(star);

            star.animate([
                { opacity: 0, transform: `rotate(${angle}deg) translateX(0px)` },
                { opacity: 1, transform: `rotate(${angle}deg) translateX(${travelDist * 0.1}px)`, offset: 0.1 },
                { opacity: 1, transform: `rotate(${angle}deg) translateX(${travelDist * 0.8}px)`, offset: 0.8 },
                { opacity: 0, transform: `rotate(${angle}deg) translateX(${travelDist}px)` }
            ], { duration: duration, easing: 'ease-out', fill: 'forwards' });

            setTimeout(() => { if (star.parentNode) star.remove(); }, duration + 200); 
        }

        // ===== 星鯨：由星座連線組成的鯨魚，每隔幾分鐘慢慢游過夜空 =====
        const WHALE_BODY = 'M376 98 C366 76 338 58 296 48 C262 40 226 42 198 50 C186 44 176 36 164 34 C168 44 168 52 166 58 C142 64 122 70 104 76 L104 90 C126 104 160 122 202 134 C246 145 300 144 338 132 C360 125 378 112 376 98 Z';
        const WHALE_TAIL = 'M104 76 C84 78 66 80 52 78 C38 64 24 52 4 48 C10 64 20 78 36 86 C24 94 12 108 8 124 C28 122 46 110 58 94 C76 94 92 92 104 90 Z';
        const WHALE_FIN = 'M274 124 C262 142 244 164 214 176 C214 158 226 136 244 122 Z';
        const WHALE_STARS = [[376,98],[338,62],[296,48],[246,42],[198,50],[164,34],[166,58],[140,112],[202,134],[256,142],[310,140],[352,124],[214,176],[262,122]];
        const WHALE_LINES = 'M376 98 L338 62 L296 48 L246 42 L198 50 L164 34 L166 58 L105 78 M105 90 L140 112 L202 134 L256 142 L310 140 L352 124 L376 98 M262 122 L214 176 L244 122 M198 50 L262 122 L338 62 M166 58 L202 134';
        const WHALE_TAIL_LINES = 'M105 82 L52 82 L4 48 M52 82 L8 124';

        function spawnWhale() {
            const layer = document.getElementById('whale-layer');
            if (!isEffectActive('whale') || layer.childElementCount || document.hidden || (isTimerMode && isPaused && !isViewingMode)) return;
            const dot = (x, y, r) => `<circle class="whale-star" cx="${x}" cy="${y}" r="${r}" fill="#eaf5ff" style="animation-delay:${-Math.random() * 3}s"/>`;
            let dust = '';
            for (let i = 0; i < 46; i++) dust += `<circle cx="${110 + Math.random() * 255}" cy="${50 + Math.random() * 90}" r="${(Math.random() * 0.9 + 0.3).toFixed(1)}" fill="#cfe6ff" opacity="${(Math.random() * 0.6 + 0.2).toFixed(2)}"/>`;
            const whale = document.createElement('div'); whale.className = 'whale';
            whale.innerHTML = `<svg viewBox="0 0 380 180">
                <defs>
                    <linearGradient id="whale-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa8dc" stop-opacity="0.42"/><stop offset="0.6" stop-color="#3b5f9a" stop-opacity="0.22"/><stop offset="1" stop-color="#a9d4ff" stop-opacity="0.12"/></linearGradient>
                    <clipPath id="whale-clip"><path d="${WHALE_BODY}"/></clipPath>
                </defs>
                <g class="whale-tail"><path d="${WHALE_TAIL}" fill="url(#whale-skin)"/><path d="${WHALE_TAIL_LINES}" fill="none" stroke="#bfe0ff" stroke-width="0.7" opacity="0.5"/>${dot(4, 48, 2.2)}${dot(8, 124, 2)}${dot(52, 82, 1.6)}</g>
                <path d="${WHALE_BODY}" fill="url(#whale-skin)"/>
                <g clip-path="url(#whale-clip)">${dust}<path d="M372 108 C340 122 300 126 262 120 M366 116 C338 129 300 133 258 128 M356 124 C330 135 296 139 256 136" fill="none" stroke="#cfe6ff" stroke-width="0.6" opacity="0.4"/></g>
                <path d="${WHALE_LINES}" fill="none" stroke="#bfe0ff" stroke-width="0.7" opacity="0.38"/>
                <g class="whale-fin"><path d="${WHALE_FIN}" fill="url(#whale-skin)"/></g>
                ${WHALE_STARS.map(([x, y], i) => dot(x, y, i % 3 ? 1.7 : 2.5)).join('')}
                <circle cx="336" cy="98" r="2.6" fill="#fff"/>
            </svg>`;
            // 從時鐘上方或下方經過，不會被卡片整隻擋住
            const toRight = Math.random() < 0.5, top = Math.random() < 0.5 ? Math.random() * 3 - 3 : 73 + Math.random() * 3;
            whale.style.top = top + '%'; whale.style.left = '0';
            layer.appendChild(whale); decorateWhale(whale, toRight, top < 50);
            const flip = toRight ? '' : ' scaleX(-1)', w = whale.offsetWidth, from = toRight ? -w : innerWidth, to = toRight ? innerWidth : -w;
            const drift = Math.random() * 24 - 12;
            whale.animate([{ transform: `translate(${from}px, 0)${flip}` }, { transform: `translate(${(from + to) / 2}px, ${drift}px)${flip}`, offset: 0.5 }, { transform: `translate(${to}px, 0)${flip}` }], { duration: 75000, easing: 'linear' }).onfinish = () => whale.remove();

            meteorCollection['星鯨'] = (meteorCollection['星鯨'] || 0) + 1;
            localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection)); renderMeteorCollection();
            setTimeout(playWhaleSfx, 14000);
        }
        (function whaleLoop() { setTimeout(() => { spawnWhale(); whaleLoop(); }, (Math.random() * 120 + 180) * 1000); })();
        setTimeout(() => spawnWhale(), 6000);

        function spawnFireflyInstance() {
            const container = document.getElementById('fireflies-layer');
    let ff = document.createElement('div');
    ff.className = 'firefly';
    let x = Math.random() * 100; let y = Math.random() * 55 + 40; 
    ff.style.left = x + '%'; ff.style.top = y + '%';

    // 🎯 專注時間超過 60 分鐘 (3600 秒)
    if (totalDailySecondsGlobal >= 3600) {
        // 觸發特殊螢火蟲的機率為 5% (0.05)
        if (Math.random() < 0.05) {
            // 5% 裡面的 80% (0.8) 是新藍螢火蟲，20% 是沉金螢火蟲
            let isBlue = Math.random() < 0.8;
            let rareType = isBlue ? '星藍螢火蟲' : '晨金螢火蟲';

            if (isBlue) {
                ff.classList.add('rare-blue');
            } else {
                ff.classList.add('rare-gold');
            }

            let currentCount = meteorCollection[rareType] || 0;
// 檢查是不是第一次獲得（原本數量是 0）
let isFirstTime = (currentCount === 0);

meteorCollection[rareType] = currentCount + 1;
localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
renderMeteorCollection();

// 只有第一次才跳出提示
if (isFirstTime) {
    showTextToast(`✨ 發現特殊螢火蟲：【${rareType}】！`, 3500);
}
        } else if (Math.random() < 0.1) {
            meteorCollection['螢火蟲'] = (meteorCollection['螢火蟲'] || 0) + 1;
            localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
            renderMeteorCollection();
        }
    } else if (totalDailySecondsGlobal >= 1800) {
        // 30分鐘到60分鐘之間，一般螢火蟲收集
        if (Math.random() < 0.08) {
            meteorCollection['螢火蟲'] = (meteorCollection['螢火蟲'] || 0) + 1;
            localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection));
            renderMeteorCollection();
        }
    }

    container.appendChild(ff);

            // 判斷這隻是不是特殊（稀有）螢火蟲
let isRare = ff.classList.contains('rare-blue') || ff.classList.contains('rare-gold');

// 如果是稀有品種，停留時間變為 1.5 倍 (13500毫秒)，步數也稍微增加讓它多飛一下
let removeTime = isRare ? 13500 : 9000; 
let maxSteps = isRare ? (6 + Math.floor(Math.random() * 4)) : (4 + Math.floor(Math.random() * 4));

let steps = 0;
        (function wander() {
            if (!ff.parentNode || steps >= maxSteps) return;
            steps++;
            x = Math.min(98, Math.max(2, x + (Math.random() * 24 - 12)));
            y = Math.min(96, Math.max(38, y + (Math.random() * 16 - 8)));
            ff.style.transition = 'left 1.8s ease-in-out, top 1.8s ease-in-out';
            ff.style.left = x + '%'; ff.style.top = y + '%';
            setTimeout(wander, 1800);
        })();

        // 🌟 魔法核心：如果它是沉金螢火蟲，沿路掉落金粉尾焰！
        let trailInterval = null;
        if (ff.classList.contains('rare-gold')) {
            playGoldDustSfx();
            trailInterval = setInterval(() => {
                if (!ff.parentNode) { clearInterval(trailInterval); return; }
                
                let trail = document.createElement('div');
                trail.className = 'gold-trail';
                
                // 抓取沉金螢火蟲「當下瞬間」的實際座標，這樣尾焰才會完美跟隨曲線
                let rect = ff.getBoundingClientRect();
                trail.style.left = (rect.left + rect.width / 2) + 'px';
                trail.style.top = (rect.top + rect.height / 2) + 'px';
                
                container.appendChild(trail);
                
                // 金粉燃燒完畢後自動清理
                setTimeout(() => { if (trail.parentNode) trail.remove(); }, 1200);
            }, 120); // 每 0.12 秒掉落一顆金粉，形成綿密軌跡
        }

        setTimeout(() => { 
            if (trailInterval) clearInterval(trailInterval); // 清除掉落計時器
            if (ff.parentNode) ff.remove(); 
        }, removeTime);
        }

        function addTestRecord() {
            const isChecked = document.getElementById('chk-test-300').checked;
            if (isChecked) {
                subjects.push({ id: Date.now(), name: '測試用 300 分鐘任務', totalSeconds: 18000, sessions: 1 });
                saveSubjects(); renderDrawer(); showTextToast('已加入 300 分鐘測試記錄，解鎖控制台', 3000);
            }
        }

        // 左側欄的三個分頁：records 任務、rewards 獎勵、settings 設定
        function showDrawerView(name) {
            document.getElementById('view-records').classList.toggle('hidden', name !== 'records');
            for (const view of ['rewards', 'settings']) document.getElementById('view-' + view).classList.toggle('active', name === view);
            document.querySelectorAll('#drawer-nav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
            document.getElementById('view-' + name).scrollTop = 0; if (name === 'rewards') renderRewards();
        }
        function toggleSettingsView(show) { showDrawerView(show ? 'settings' : 'records'); }
        // 每次打開都從任務開始，不停在上次離開的地方
        function resetDrawer() {
            const drawer = document.getElementById('drawer'); drawer.classList.add('no-slide');
            rewardTab = 'real'; document.querySelector('.set-guide').open = false; showDrawerView('records');
            void drawer.offsetWidth; drawer.classList.remove('no-slide');
        }

        function toggleFullScreen() {
            if (!document.fullscreenElement) { document.documentElement.requestFullscreen().catch(err => { console.log(err.message); }); } 
            else { if (document.exitFullscreen) document.exitFullscreen(); }
        }
        document.addEventListener('fullscreenchange', () => { const full = !!document.fullscreenElement; document.getElementById('chk-fullscreen').checked = full; document.getElementById('fs-path').setAttribute('d', full ? 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'); document.getElementById('btn-fullscreen').title = full ? '離開全螢幕（F）' : '全螢幕（F）'; syncModeUI(); });

        function toggleHideClock() {
            isClockHidden = !isClockHidden;
            document.getElementById('btn-hide-clock').classList.toggle('active', isClockHidden);
            applyClockVisibility();
        }

        function enterViewMode() {
            if (isViewingMode) {
                isViewingMode = false;
                document.getElementById('btn-view-mode').classList.remove('active');
                applyClockVisibility();
                return;
            }
            if (isTimerMode && !isPaused) { showTextToast("請先暫停計時，才能進入觀賞模式", 3500); return; }
            isViewingMode = true; document.getElementById('btn-view-mode').classList.add('active');
            applyClockVisibility(); showTextToast("進入純淨觀賞模式，按空白鍵可退出", 3000);
        }

        function applyClockVisibility() {
            const clock = document.getElementById('clock-area');
            if (isClockHidden || isViewingMode) { clock.style.opacity = 0; clock.style.pointerEvents = 'none'; } 
            else { clock.style.opacity = 1; clock.style.pointerEvents = 'auto'; }
            
            const currentCycle = getCurrentCycle();
            updateBacklightAndNorthStar(currentCycle, isTimerMode, isPaused);
            updateUniverseBackground(); syncModeUI();
        }

        function showTextToast(text, duration = 4000) {
            const toast = document.getElementById('toast');
            document.getElementById('toast-text').innerText = text;
            toast.classList.add('show');
            if (effectTimeout) clearTimeout(effectTimeout);
            effectTimeout = setTimeout(() => { toast.classList.remove('show'); }, duration);
        }

        function showFloatingText(vw, vh, text) {
            const el = document.createElement('div'); el.className = 'floating-luck-text'; el.innerText = text;
            el.style.left = `${vw}vw`; el.style.top = `${vh}vh`;
            document.getElementById('bubbles-container').appendChild(el);
            setTimeout(() => { if(el.parentNode) el.remove(); }, 1500);
        }

        function updateEmojiBtn(cycleIndex = 0) {
            const btn = document.getElementById('toggle-btn');
            if (!btn) return;
            if (cycleIndex === 0) { btn.innerText = baseStageIcon; } 
            else { const idx = Math.max(0, Math.min(cycleIndex - 1, storyLines.length - 1)); btn.innerText = storyLines[idx].icon; }
        }

        // 目前階段與背景特效：顯示在右下角按鈕的面板最上方
        function updateEnvIndicator() {
            const el = document.getElementById('stage-status');
            const cycle = isTimerMode || !isPaused ? getCurrentCycle() : 0;
            const stage = cycle > 0 ? storyLines[Math.min(cycle, storyLines.length) - 1] : { icon: baseStageIcon, name: '純淨白光' };
            const effect = isEffectActive('whale') ? '星鯨' : isEffectActive('shooting') ? '流星劃過' : isEffectActive('stars') ? '滿天星空' : isEffectActive('fireflies') ? '流螢點點' : '';
            el.innerText = `${stage.icon} ${stage.name}${effect ? '　·　' + effect : ''}`;
        }

        // 判斷是否為第一天使用
        function isFirstDay() {
            const today = new Date().toDateString();
            let installDate = localStorage.getItem('zenInstallDate');
            if (!installDate) {
                localStorage.setItem('zenInstallDate', today);
                return true;
            }
            return installDate === today;
        }

        // 判斷今天右側環境自訂是否已解鎖
        function isRightDrawerUnlockedToday() {
    return totalDailySecondsGlobal >= UNLOCK_CUSTOM_THRESHOLD; 
}

        // 判斷今天右側環境自訂是否已解鎖（僅依據當天總專注時長）
        function isRightDrawerUnlockedToday() {
            return totalDailySecondsGlobal >= UNLOCK_CUSTOM_THRESHOLD; // 14400秒 (240分鐘)
        }

        function checkAndUnlockDrawer(totalSec) {
            totalDailySecondsGlobal = totalSec;
            
            // 1. 右側欄按鈕與抽屜維持「長駐顯示」
            document.getElementById('theme-drawer').style.display = 'flex';
            document.getElementById('mobile-right-btn').style.display = 'flex';

            // 2. 檢查當天時長是否達標，更新環境開關的互動狀態
            const unlocked = isRightDrawerUnlockedToday();
            document.querySelectorAll('.env-lock').forEach(el => el.classList.toggle('locked', !unlocked));
            document.querySelectorAll('.env-grid input').forEach(chk => { chk.disabled = !unlocked; });
            document.getElementById('env-note').innerText = unlocked ? '今日已解鎖，可以自由搭配' : `再專注 ${Math.ceil((UNLOCK_CUSTOM_THRESHOLD - totalSec) / 60)} 分鐘解鎖自訂\n特效達標時仍會自動出現`;
        }
        // 💡 用於追蹤 5 分鐘體驗的計時器
let trialTimeout;

        // 攔截未解鎖時點擊環境開關的提示
        document.querySelectorAll('.env-lock').forEach(area => {
            area.addEventListener('click', (e) => {
                if (isRightDrawerUnlockedToday()) return;
                e.preventDefault(); e.stopPropagation();
                showTextToast(`還需專注 ${Math.max(1, Math.ceil((UNLOCK_CUSTOM_THRESHOLD - totalDailySecondsGlobal) / 60))} 分鐘`, 2500);
            }, true);
        });

        function clearBadge() {
            document.getElementById('mobile-unlock-badge').style.display = 'none';
            localStorage.setItem('zenDrawerViewed', 'true');
        }
        // ⭐ 新增：判斷特效應該「自動觸發」還是「依據面板開關」
function isEffectActive(effectName) {
    const isUnlocked = isRightDrawerUnlockedToday(); // 檢查是否達到 240 分鐘解鎖條件

    if (effectName === 'fireflies') {
        return isUnlocked ? document.getElementById('chk-fireflies').checked : (totalDailySecondsGlobal >= THRESHOLD_FIREFLIES);
    }
    if (effectName === 'stars') {
        return isUnlocked ? document.getElementById('chk-stars').checked : (totalDailySecondsGlobal >= THRESHOLD_STARS);
    }
    if (effectName === 'shooting') {
        return isUnlocked ? document.getElementById('chk-shooting').checked : (totalDailySecondsGlobal >= THRESHOLD_SHOOTING);
    }
    if (effectName === 'whale') {
        return isUnlocked ? document.getElementById('chk-whale').checked : (totalDailySecondsGlobal >= THRESHOLD_WHALE);
    }
    return false;
}
        function updateUniverseBackground() {
    const uLayer = document.getElementById('universe-layer');
    if (isTimerMode && isPaused && !isViewingMode) { uLayer.style.opacity = 0; return; }
    uLayer.style.opacity = 1;

    // ⭐ 改用 isEffectActive 自動判定，不用再被鎖定的 checkbox 限制
    const ff = isEffectActive('fireflies');
    const st = isEffectActive('stars');
    const sh = isEffectActive('shooting');
    const ga = isEffectActive('whale');

    document.getElementById('fireflies-layer').style.opacity = ff ? 1 : 0;
    showStars(st);
    document.getElementById('constellations').style.opacity = st ? 1 : 0;
    document.getElementById('weave-lite').style.opacity = st && isLiteSky ? 1 : 0;
    renderWeave();
    document.getElementById('north-star').style.opacity = st ? 1 : 0;
    document.getElementById('shooting-stars-layer').style.opacity = sh ? 1 : 0;
    document.getElementById('whale-layer').style.opacity = ga ? 1 : 0;

    updateEnvIndicator();
}

        function updateMeteorForecast() {
            const total = totalDailySecondsGlobal;
            const rewards = [[THRESHOLD_FIREFLIES, '流螢點點'], [THRESHOLD_STARS, '滿天星空'], [THRESHOLD_SHOOTING, '流星雨'], [THRESHOLD_WHALE, '星鯨']];
            const next = rewards.find(([at]) => total < at);
            const remainingMin = Math.ceil((THRESHOLD_SHOOTING - total) / 60);
            const meteorLine = remainingMin > 0
                ? `再專注 <span class="playfair-num">${remainingMin}</span> <span class="sub-time-unit">min</span> 即可遇見流星雨！`
                : '<span style="color:#ffea00; font-weight:bold; letter-spacing: 1px;">✨ 流星雨已降臨星空！</span>';
            const nextLine = next && next[0] !== THRESHOLD_SHOOTING ? `<br>再 <span class="playfair-num">${Math.ceil((next[0] - total) / 60)}</span> <span class="sub-time-unit">min</span> ${next[1]}` : '';
            document.getElementById('meteor-forecast-text').innerHTML = meteorLine + nextLine;
            document.getElementById('reward-fill').style.width = `${Math.min(100, total / THRESHOLD_WHALE * 100)}%`;
            document.querySelectorAll('.reward-stop').forEach(el => { el.style.left = `${el.dataset.at / THRESHOLD_WHALE * 100}%`; el.classList.toggle('reached', total >= +el.dataset.at); });

            const streak = getStreak(), streakBadge = document.getElementById('meteor-streak-badge');
            streakBadge.classList.toggle('done', total >= STREAK_GOAL); streakBadge.innerText = `🔥 ${streak} 天連勝 ›`;
            document.getElementById('meteor-rate').innerText = Math.round(getMeteorRate());
            const percent = (v) => (v % 1 === 0 ? v : v.toFixed(1));
            document.getElementById('yesterday-luck-val').innerText = yesterdayLuck;
            document.getElementById('yesterday-luck-bonus').innerText = percent(yesterdayLuck * 0.07);
            document.getElementById('today-luck-bonus').innerText = percent(luckValue * 0.07);
            document.getElementById('rare-chance').innerText = +(7.5 + yesterdayLuck * 0.07).toFixed(1); // 與 spawnMeteorInstance 的機率一致
        }

        function checkDailyReset() {
            const now = new Date();
            const adjustedDate = new Date(now.getTime() - 6 * 3600 * 1000).toDateString();
            const lastDate = localStorage.getItem('zenLastDate');
            
            if (lastDate !== adjustedDate) {
                let oldTotal = subjects.reduce((sum, s) => sum + s.totalSeconds, 0);
                let oldLuck = luckValue;

                if (lastDate) {
                    let yesterdayFocusValue = (oldTotal / 60);
                    let streak = parseInt(localStorage.getItem('zenMeteorStreak')) || 0;
                    let prevRate = parseFloat(localStorage.getItem('zenMeteorRate')) || 750;

                    // 連勝：每天專注滿 1 小時。中間整天沒開啟也算沒達標；守護星每顆可以補 1 天
                    const reached = oldTotal >= STREAK_GOAL;
                    const skippedDays = localStorage.getItem('zenStreakReady') ? Math.max(0, Math.round((new Date(adjustedDate) - new Date(lastDate)) / 86400000) - 1) : 0; // 剛換成新規則時不追溯，既有天數照算
                    const missed = (reached ? 0 : 1) + skippedDays;
                    if (reached) streak++;
                    if (missed === 0 || (streak > 0 && useGuardStar(missed))) {
                        // 流星密度的加成沿用原本的公式：讀越久加越多，150 分以上和以前一樣
                        const jump = reached ? 64.28 * yesterdayFocusValue / 150 : 0;
                        localStorage.setItem('zenMeteorRate', Math.min(1200, prevRate + jump));
                    } else { streak = 0; localStorage.setItem('zenMeteorRate', 750); }
                    localStorage.setItem('zenMeteorStreak', streak);
                } else { localStorage.setItem('zenMeteorStreak', 0); localStorage.setItem('zenMeteorRate', 750); }

                highestStageIndex = 0; localStorage.setItem('zenHighestStage', 0); 
                
                localStorage.setItem('zenYesterdayLuck', oldLuck);
                yesterdayLuck = oldLuck; luckValue = 0; localStorage.setItem('zenLuckValue', 0);
                
                localStorage.setItem('zenDrawerViewed', 'false'); 
                subjects.forEach(s => { s.totalSeconds = 0; s.sessions = 0; });
                saveSubjects(); localStorage.setItem('zenLastDate', adjustedDate);
                
            } else { highestStageIndex = parseInt(localStorage.getItem('zenHighestStage')) || 0; }
            updateEmojiBtn(0); updateEnvIndicator();
            
            const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
            document.getElementById('summary-date').innerText = `${monthNames[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
            
            updateMeteorForecast();
        }

        let activeSubjectId = localStorage.getItem('zenActiveSub') || subjects[0].id;
        if (!subjects.find(s => s.id == activeSubjectId)) activeSubjectId = subjects[0].id;

        function saveSubjects() { localStorage.setItem('zenSubjects', JSON.stringify(subjects)); localStorage.setItem('zenActiveSub', activeSubjectId); }

        function formatTimeLog(sec) {
            const h = Math.floor(sec / 3600) || 0; const m = Math.floor((sec % 3600) / 60) || 0;
            if (h > 0) return `<span class="playfair-num">${h}</span> <span class="sub-time-unit">hr</span> <span class="playfair-num">${m}</span> <span class="sub-time-unit">min</span>`;
            return `<span class="playfair-num">${m}</span> <span class="sub-time-unit">min</span>`;
        }

        function renderDrawer() {
            const list = document.getElementById('subject-list'); list.innerHTML = '';
            let totalDailySessions = 0; let totalDailySeconds = 0;

            subjects.forEach(sub => {
                sub.sessions = sub.sessions || 0; totalDailySessions += sub.sessions; totalDailySeconds += sub.totalSeconds;
                const isRunning = (!isPaused && sub.id == activeSubjectId);
                const runningTag = isRunning ? `<span class="running-tag">(進行中)</span>` : '';
                const stageIndex = Math.floor(sub.totalSeconds / SECONDS_PER_CYCLE);
                let dotColor = 'rgba(181, 181, 181, 0.8)'; 
                if (stageIndex > 0) dotColor = storyLines[Math.min(stageIndex - 1, storyLines.length - 1)].color; 

                const div = document.createElement('div');
                div.className = `subject-item ${sub.id == activeSubjectId ? 'active' : ''}`;
                div.draggable = true; div.dataset.id = sub.id; 

                div.addEventListener('dragstart', handleDragStart); div.addEventListener('dragover', handleDragOver);
                div.addEventListener('dragenter', handleDragEnter); div.addEventListener('dragleave', handleDragLeave);
                div.addEventListener('drop', handleDrop);

                div.onclick = function(e) { if(!e.target.closest('.sub-action-btn')) selectSubject(sub.id); };

                const isDeletePending = (deletePendingId === sub.id);
                const deleteBtnHtml = isDeletePending ? `<button class="sub-action-btn confirm-delete" onclick="executeDelete(${sub.id}, event)">確定刪除</button>` : `<button class="sub-action-btn delete" onclick="requestDelete(${sub.id}, event)">×</button>`;

                div.innerHTML = `
                    <div class="sub-info">
                        <span class="sub-name"><span class="zen-dot" style="color: ${dotColor};">●</span>${sub.name}${runningTag}</span>
                        <span class="sub-time"><span class="sub-time-cn">累計</span> <span class="playfair-num" style="font-size:15px; margin:0 3px;">${sub.sessions}</span> <span class="sub-time-cn">次</span> / ${formatTimeLog(sub.totalSeconds)}</span>
                    </div>
                    <div class="sub-actions">${isDeletePending ? '' : `<button class="sub-action-btn edit" onclick="renameSubject(${sub.id}, event)">✎</button>`}${deleteBtnHtml}</div>
                `;
                list.appendChild(div);
            });

            document.getElementById('total-sessions').innerText = totalDailySessions;
            document.getElementById('total-time').innerHTML = formatTimeLog(totalDailySeconds);
            document.getElementById('luck-value').innerText = luckValue;
            
            totalDailySecondsGlobal = totalDailySeconds;
            checkAndUnlockDrawer(totalDailySeconds); updateUniverseBackground();updateMeteorForecast(); renderRewards();
        }

        function renameSubject(id, e) { e.stopPropagation(); const sub = subjects.find(s => s.id == id); if (!sub) return; const newName = prompt("重新命名任務：", sub.name); if (newName !== null && newName.trim() !== '') { sub.name = newName.trim(); saveSubjects(); renderDrawer(); } }
        function requestDelete(id, e) { 
    e.stopPropagation(); 
    if (subjects.length <= 1) { showTextToast("至少需要保留一個任務！", 3000); return; } 

    // 💡 新增：防止刪除正在計時（秒數大於0）的當前任務
    if (id == activeSubjectId && timerSeconds > 0) { 
        showTextToast("⚠️ 無法刪除當前任務！請先暫停並重置計時器", 3500); 
        return; 
    }

    deletePendingId = id; renderDrawer(); 
    setTimeout(() => { if (deletePendingId === id) { deletePendingId = null; renderDrawer(); } }, 3000); 
}
        function executeDelete(id, e) { e.stopPropagation(); subjects = subjects.filter(s => s.id !== id); if (activeSubjectId == id) activeSubjectId = subjects[0].id; deletePendingId = null; saveSubjects(); renderDrawer(); showTextToast("任務已刪除", 2000); }

        let draggedItemId = null;
        function handleDragStart(e) { draggedItemId = this.dataset.id; e.dataTransfer.effectAllowed = 'move'; this.classList.add('dragging'); }
        function handleDragOver(e) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; return false; }
        function handleDragEnter(e) { this.classList.add('over'); }
        function handleDragLeave(e) { this.classList.remove('over'); }
        function handleDrop(e) {
            e.stopPropagation(); this.classList.remove('over');
            document.querySelectorAll('.subject-item').forEach(el => el.classList.remove('dragging', 'over'));
            const targetId = this.dataset.id;
            if (draggedItemId && draggedItemId !== targetId) {
                const draggedIndex = subjects.findIndex(s => s.id == draggedItemId);
                const targetIndex = subjects.findIndex(s => s.id == targetId);
                const [draggedItem] = subjects.splice(draggedIndex, 1);
                subjects.splice(targetIndex, 0, draggedItem);
                saveSubjects(); renderDrawer();
            }
            return false;
        }

        function selectSubject(id) { if (!isPaused && id !== activeSubjectId) { showTextToast('⚠️ 切換任務前，請先點擊時鐘暫停計時', 3000); return; } activeSubjectId = id; saveSubjects(); renderDrawer(); }
        function addSubject() { const input = document.getElementById('new-sub-input'); const name = input.value.trim(); if (!name) return; subjects.push({ id: Date.now(), name: name, totalSeconds: 0, sessions: 0 }); activeSubjectId = subjects[subjects.length-1].id; input.value = ''; saveSubjects(); renderDrawer(); }
        document.getElementById('new-sub-input').addEventListener('keypress', function(e) { if (e.key === 'Enter') addSubject(); });

        function updateBacklightAndNorthStar(cycleIndex, isActive, isPausedLocal) {
            const backlight = document.getElementById('backlight'); const root = document.documentElement;
            if (!isActive || isClockHidden || isViewingMode) { backlight.style.visibility = 'hidden'; backlight.style.animationPlayState = 'paused'; return; }
            backlight.style.visibility = 'visible';

            // ⭐ 修改：判斷是否達成了 240分鐘解鎖條件，且開啟了「強制鎖定背光」
            const isUnlocked = isRightDrawerUnlockedToday();
            let activeCycle = cycleIndex;
            if (isUnlocked && isCustomGlowLocked) {
                activeCycle = customGlowIndex; // 替換為強制選擇的階段
            }

            let stageColor; let glowColor;
            if (activeCycle === 0) { stageColor = '#ffffff'; glowColor = 'rgba(255, 255, 255, 0.7)'; } 
            else { const stage = storyLines[Math.min(activeCycle - 1, storyLines.length - 1)]; stageColor = stage.color; glowColor = stage.glow; }
            
            // 星鯨出現的日子，北極星改成淡藍色（背光沒有手動鎖定時）
            if (isEffectActive('whale') && !(isUnlocked && isCustomGlowLocked)) {
                stageColor = '#9fd0ff'; 
            }

            root.style.setProperty('--current-stage-color', stageColor); backlight.style.setProperty('--backlight-color', glowColor); backlight.style.opacity = 0.8;
            if (isPausedLocal) backlight.style.animationPlayState = 'paused'; else backlight.style.animationPlayState = 'running';
        }

        function updateUnit(id, newValue) {
            const unit = document.getElementById(id); const currentValue = unit.dataset.value;
            if (currentValue === newValue) return; unit.dataset.value = newValue;
            if (!currentValue || currentValue === "") { unit.innerHTML = `<div class="card top"><span>${newValue}</span></div><div class="card bottom"><span>${newValue}</span></div>`; return; }

            const staticTop = unit.querySelector('.card.top:not(.flip-top)'); if (staticTop) staticTop.innerHTML = `<span>${newValue}</span>`;
            const flipTop = document.createElement('div'); flipTop.className = `card top flip-top`; flipTop.innerHTML = `<span>${currentValue}</span>`;
            const flipBottom = document.createElement('div'); flipBottom.className = `card bottom flip-bottom`; flipBottom.innerHTML = `<span>${newValue}</span>`;
            unit.appendChild(flipTop); unit.appendChild(flipBottom);
            setTimeout(() => {
                const staticBottom = unit.querySelector('.card.bottom:not(.flip-bottom)'); if (staticBottom) staticBottom.innerHTML = `<span>${newValue}</span>`;
                if (flipTop.parentNode) flipTop.remove(); if (flipBottom.parentNode) flipBottom.remove();
            }, 800);
        }

        function updateWater(secText, progress, isTimerActive) {
            document.getElementById('sec-text').innerText = secText;
            const container = document.getElementById('water-container');
            const wave1 = document.getElementById('water-wave-1'); const wave2 = document.getElementById('water-wave-2');
            
            if (!isTimerActive) { 
                container.style.opacity = 0; 
            } else {
                container.style.opacity = 1; 
            }
            
            const topValue = 105 - (progress * 93); // 滿的時候到瓶頸（12%），歸零時連浪花都在瓶底以下
            wave1.style.transition = 'top 1s linear'; wave2.style.transition = 'top 1s linear'; wave1.style.top = `${topValue}%`; wave2.style.top = `${topValue}%`;
        }

        function spawnBubbles() {
            const container = document.getElementById('bubbles-container'); 
            container.innerHTML = ''; 
            hideQuote(); 

            let activeSlots = [];
            let now = Date.now();
            for (let i = 0; i < 3; i++) {
                if (now > bubbleCooldowns[i]) activeSlots.push(i);
            }

            if (activeSlots.length === 0) {
                showQuote();
                return;
            }

            let shuffled = [...baseBubbleTasks].sort(() => 0.5 - Math.random()); 
            
            activeSlots.forEach((slotIndex, i) => {
                let taskText = shuffled[i];
                let overlap = true; let posX, posY; let attempts = 0;
                while(overlap && attempts < 50) { 
                    posX = Math.random() * 80 + 5; posY = Math.random() * 80 + 5; 
                    if (!(posX > 20 && posX < 80 && posY > 20 && posY < 80)) overlap = false; 
                    attempts++;
                }

                const isLarge = Math.random() > 0.5; const sizeClass = isLarge ? 'lg' : 'sm';
                const wrapper = document.createElement('div'); wrapper.className = 'bubble-wrapper'; wrapper.style.left = `${posX}vw`; wrapper.style.top = `${posY}vh`; wrapper.style.animationDelay = `${Math.random() * 2}s`;
                const bubble = document.createElement('div'); bubble.className = `soul-bubble ${sizeClass}`; bubble.innerText = taskText; bubble.dataset.clicks = 0;
                bubble.dataset.slot = slotIndex;

                bubble.onclick = function() {
                    let clicks = parseInt(this.dataset.clicks) + 1; this.dataset.clicks = clicks; this.style.transform = `scale(${1 - clicks * 0.1})`; 
                    if (clicks >= 3) {
                        wrapper.classList.remove('show'); setTimeout(() => wrapper.remove(), 500);
                        
                        bubbleCooldowns[slotIndex] = Date.now() + BUBBLE_COOLDOWN_MS;

                        const currentCycle = getCurrentCycle();
                        const burstColor = currentCycle > 0 ? storyLines[Math.min(currentCycle - 1, storyLines.length - 1)].color : '#ffffff';
                        createBubbleBurst(posX, posY, burstColor, isLarge);
                        let r = Math.random(); let addedLuck = (r < 0.65) ? 1 : (r < 0.95 ? 2 : 3); luckValue += addedLuck; localStorage.setItem('zenLuckValue', luckValue); renderDrawer();
                        showFloatingText(posX, posY, `+${addedLuck} 幸運值`);
                    }
                };
                wrapper.appendChild(bubble); container.appendChild(wrapper); setTimeout(() => wrapper.classList.add('show'), 50 * (i+1));
            });
        }

        function createBubbleBurst(vw, vh, color, isLarge) {
            const burst = document.createElement('div'); burst.className = `bubble-burst`; burst.style.left = `${vw + (isLarge ? 6 : 5)}vw`; burst.style.top = `${vh + (isLarge ? 6 : 5)}vh`;
            burst.style.setProperty('--burst-color', color); burst.style.setProperty('--burst-size', isLarge ? '200px' : '130px');
            document.getElementById('bubbles-container').appendChild(burst); setTimeout(() => { if (burst.parentNode) burst.remove(); }, 600);
        }

        function clearBubbles() { 
            const wrappers = document.querySelectorAll('.bubble-wrapper'); 
            wrappers.forEach(w => w.classList.remove('show')); 
            setTimeout(() => document.getElementById('bubbles-container').innerHTML = '', 800); 
        }

        function showQuote() {
            const container = document.getElementById('quote-container');
            const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
            container.innerText = randomQuote;
            container.classList.add('show');
        }

        function hideQuote() {
            const container = document.getElementById('quote-container');
            container.classList.remove('show');
        }

        function runClock() {
            const now = new Date();
            let h = now.getHours(); const m = now.getMinutes(); const s = now.getSeconds();
            const ampm = h >= 12 ? 'PM' : 'AM'; 
            
            if (!is24HourMode) {
                h = h % 12; h = h ? h : 12;
            }

            updateUnit('hours', h.toString().padStart(2, '0')); 
            updateUnit('minutes', m.toString().padStart(2, '0'));
            
            const ampmEl = document.getElementById('ampm');
            ampmEl.innerText = ampm; 
            
            if(is24HourMode) {
                ampmEl.style.opacity = 0;
            } else {
                ampmEl.style.opacity = 1; 
            }
            
            updateWater(s.toString().padStart(2, '0'), 0, false); 
        }

        // 把目前秒數畫到翻牌與燒瓶（倒數時顯示剩餘時間，水位隨剩餘時間下降）
        function renderTime() {
            // 正在「看」另一頁時，顯示那一頁停住的時間
            const cd = viewMode === 'countdown';
            const sec = !isPeeking() ? timerSeconds : cd ? Math.min(parseInt(localStorage.getItem('zenCountdownElapsed')) || 0, countdownTotal) : parseInt(localStorage.getItem('zenTimerSeconds')) || 0;
            const overtime = cd && sec >= countdownTotal;
            const shown = overtime ? overtimeSeconds : cd ? countdownTotal - sec : sec;
            const ampm = document.getElementById('ampm'); ampm.classList.toggle('overtime', overtime); if (overtime) ampm.innerText = 'OVERTIME';
            const h = Math.floor(shown / 3600); const m = Math.floor((shown % 3600) / 60); const s = shown % 60;
            const progress = cd ? (countdownTotal - sec) / countdownTotal : (sec % SECONDS_PER_CYCLE) / SECONDS_PER_CYCLE;
            updateUnit('hours', h.toString().padStart(2, '0')); updateUnit('minutes', m.toString().padStart(2, '0'));
            updateWater(s.toString().padStart(2, '0'), progress, true);
        }

        let lastCycle = null; // 用來偵測剛好進到下一個階段
        function runTimer() {
            if (isPaused) return;
            let delta = Math.floor((Date.now() - lastTickTime) / 1000);
            if (delta < 1) return;
            lastTickTime += delta * 1000;
            let extra = 0;
            if (isCountdown) { const room = countdownTotal - timerSeconds; extra = Math.max(0, delta - room); delta = Math.min(delta, room); }
            if (delta === 0) { addOvertime(extra); return; }

            if (currentSessionSubjectId !== activeSubjectId) {
                const activeSub = subjects.find(s => s.id == activeSubjectId);
                if (activeSub) activeSub.sessions = (activeSub.sessions || 0) + 1;
                currentSessionSubjectId = activeSubjectId; saveSubjects(); renderDrawer();
            }

            const prevSeconds = timerSeconds;
            timerSeconds += delta;
            saveTimerSeconds(); localStorage.setItem('zenIsTimerMode', isTimerMode);
            const unlocked = addFocusSeconds(delta);
            rollHidden(totalDailySecondsGlobal - delta, totalDailySecondsGlobal);
            if (document.hidden || delta > 3) earnUnseen(totalDailySecondsGlobal - delta, totalDailySecondsGlobal); // 螢幕關著、看不到動畫的時間
            const minuteChanged = Math.floor(prevSeconds / 60) !== Math.floor(timerSeconds / 60);
            if (!unlocked && minuteChanged) renderDrawer();

            const currentCycle = getCurrentCycle();
            if (lastCycle !== null && currentCycle === lastCycle + 1) playStageSfx();
            lastCycle = currentCycle;
            if (currentCycle > highestStageIndex) { highestStageIndex = Math.min(currentCycle, storyLines.length); localStorage.setItem('zenHighestStage', highestStageIndex); }

            updateEmojiBtn(currentCycle); updatePeekNote();
            if (isTimerMode) { if (!isPeeking()) renderTime(); updateBacklightAndNorthStar(currentCycle, true, false); }
            if (isCountdownDone()) { finishCountdown(); addOvertime(extra); }
            else { followSoundStage(); if (minuteChanged) updateMediaNotification(); }
        }

        // 把專注秒數加進目前科目與今日總時數，並觸發跨過的門檻；回傳是否剛好解鎖控制台
        function addFocusSeconds(seconds) {
            const activeSub = subjects.find(s => s.id == activeSubjectId);
            if (activeSub) activeSub.totalSeconds += seconds;
            saveSubjects();

            const currentTotal = subjects.reduce((sum, s) => sum + s.totalSeconds, 0);
            const prevTotal = currentTotal - seconds;
            totalDailySecondsGlobal = currentTotal;
            logFocus(seconds); growWeave(prevTotal, currentTotal); checkFestival(prevTotal, currentTotal);
            if (!document.hidden && !(isTimerMode && isPaused)) renderWeave();
            const crossed = (threshold) => prevTotal < threshold && currentTotal >= threshold;

            const unlocked = crossed(UNLOCK_CUSTOM_THRESHOLD);
            if (unlocked) renderDrawer();
            // 跨過獎勵門檻：立刻更新背景，並用提示與一小段上行琴音慶祝
            const reward = [[THRESHOLD_WHALE, '🐋 星鯨現身！右側的環境自訂也解鎖了'], [THRESHOLD_SHOOTING, '🌠 流星雨降臨'], [THRESHOLD_STARS, '🌌 星空亮起來了，開始織第一個星座'], [THRESHOLD_FIREFLIES, '✨ 流螢點點，喚醒了夜晚']].find(([at]) => crossed(at));
            if (reward) { updateUniverseBackground(); showTextToast(reward[1], 5000); playRewardSfx(); if (unlocked) setTimeout(spawnWhale, 2500); }
            return unlocked;
        }

        // 倒數歸零：輕輕一聲提示，然後繼續記超時，背景聲音不中斷
        function finishCountdown() {
            overtimeSeconds = 0; localStorage.setItem('zenOvertime', 0);
            if (!roundBroken && countdownTotal >= 3600) rollEvent('round');
            if (viewMode !== 'countdown') setMode('countdown'); // 正在看別頁的話，切回來顯示結果
            playChime();
            if (navigator.vibrate) navigator.vibrate(200);
            showTextToast(`⏳ 時間到！已計入 ${Math.round(countdownTotal / 60)} 分鐘，接下來記錄超時`, 6000);
            renderTime(); renderDrawer(); syncModeUI();
        }

        function addOvertime(seconds) {
            if (seconds < 1) return;
            const prev = overtimeSeconds;
            overtimeSeconds += seconds; localStorage.setItem('zenOvertime', overtimeSeconds);
            playTick(overtimeSeconds); updatePeekNote(); if (isTimerMode && !isPeeking()) renderTime();
            if (Math.floor(prev / 60) !== Math.floor(overtimeSeconds / 60)) updateMediaNotification();
        }

        // ===== 超時結算 =====
        let overtimeWasRunning = false;
        function isClaimOpen() { return document.getElementById('claim-overlay').classList.contains('show'); }
        function formatDuration(sec) { const m = Math.floor(sec / 60), r = sec % 60; return (m ? `${m} 分 ` : '') + `${r} 秒`; }

        function openClaim() {
            overtimeWasRunning = !isPaused; isPaused = true;
            const sub = subjects.find(s => s.id == activeSubjectId);
            document.getElementById('claim-time').innerText = `${Math.floor(overtimeSeconds / 60)}:${String(overtimeSeconds % 60).padStart(2, '0')}`;
            document.getElementById('claim-text').innerText = `倒數的 ${Math.round(countdownTotal / 60)} 分鐘已經計入。\n超出的時間也要加入「${sub ? sub.name : ''}」的今日總時數嗎？`;
            toggleModePanel(false); document.getElementById('claim-overlay').classList.add('show');
            if (document.activeElement) document.activeElement.blur();
        }
        function closeClaim() { document.getElementById('claim-overlay').classList.remove('show'); if (document.activeElement) document.activeElement.blur(); }
        function cancelClaim() { closeClaim(); if (overtimeWasRunning) { isPaused = false; lastTickTime = Date.now(); } syncModeUI(); }
        function settleOvertime(accept) {
            if (!isClaimOpen()) return;
            const seconds = overtimeSeconds; closeClaim();
            const prevTotal = totalDailySecondsGlobal;
            if (accept) addFocusSeconds(seconds);
            rearmCountdown();
            const gotReward = accept && [THRESHOLD_FIREFLIES, THRESHOLD_STARS, THRESHOLD_SHOOTING, THRESHOLD_WHALE].some(t => prevTotal < t && totalDailySecondsGlobal >= t);
            if (!gotReward) showTextToast(accept ? `已加入 ${formatDuration(seconds)}，點擊時鐘開始下一輪` : '超時沒有計入，點擊時鐘開始下一輪', 3500);
        }

        // 倒數回到設定的時間，等待開始
        function rearmCountdown() {
            isPaused = true; shouldRun.countdown = false; stopNoise();
            overtimeSeconds = 0; localStorage.setItem('zenOvertime', 0);
            timerSeconds = 0; saveTimerSeconds(); currentSessionSubjectId = null;
            const cycle = getCurrentCycle();
            if (isTimerMode) renderTime(); updateEmojiBtn(cycle); updateBacklightAndNorthStar(cycle, isTimerMode, true);
            clearBubbles(); hideQuote(); renderDrawer(); syncModeUI(); celebrateStreak();
        }

        function setCountdownMinutes(min) {
            if (!isCountdown || timerSeconds > 0) return;
            min = Math.min(600, Math.max(1, Math.round(min) || 30));
            countdownTotal = min * 60; localStorage.setItem('zenCountdownTotal', countdownTotal);
            renderTime(); syncModeUI(); followSoundStage();
        }

        function getMode() { return viewMode; }
        const MODE_NAMES = { timer: '正計時', countdown: '倒數' };
        function runningName() { return MODE_NAMES[isCountdown ? 'countdown' : 'timer']; }
        function peekToast() { showTextToast(`${runningName()}進行中，要先暫停才能開始${MODE_NAMES[viewMode]}`, 3500); }

        function loadEngine(toCountdown, autoStart) {
            if (toCountdown !== isCountdown) {
                saveTimerSeconds(); currentSessionSubjectId = null; lastCycle = null; isCountdown = toCountdown;
                timerSeconds = parseInt(localStorage.getItem(isCountdown ? 'zenCountdownElapsed' : 'zenTimerSeconds')) || 0;
                if (isCountdown) timerSeconds = Math.min(timerSeconds, countdownTotal);
            }
            if (autoStart || !isNoiseOn || soundMode !== engineMode()) applySoundPrefs();
            if (autoStart) { isPaused = false; lastTickTime = Date.now(); ensureAudio(); startNoise(); } else stopNoise();
        }

        // 「看」另一頁時按下「暫停倒數 / 暫停正計時」：停掉在跑的，換成這一頁待命
        function releasePeek() {
            if (!isPeeking()) return;
            const name = runningName();
            runTimer(); if (!isPeeking()) return; // 剛好在這一刻倒數結束，畫面已經切回去
            isPaused = true; shouldRun.timer = shouldRun.countdown = false; saveTimerSeconds();
            loadEngine(viewMode === 'countdown', false);
            const cycle = getCurrentCycle(); renderTime(); renderDrawer(); updateEmojiBtn(cycle); updateBacklightAndNorthStar(cycle, true, true); updateUniverseBackground(); applyClockVisibility(); syncModeUI();
            showTextToast(`${name}已暫停，點一下時鐘開始${MODE_NAMES[viewMode]}`, 3500);
        }

        function setMode(mode) {
            if (mode === getMode()) return;
            cancelReset(); clearInterval(clockInterval);
            viewMode = mode; isTimerMode = mode !== 'clock';
            document.getElementById('seconds').classList.toggle('flask-shape', isTimerMode);

            if (isTimerMode) {
                document.getElementById('ampm').style.opacity = 0;
                if (isPaused) loadEngine(mode === 'countdown', shouldRun[mode]); // 沒有東西在跑，才換成這一頁的計時器
                renderTime();
                if (isPeeking()) peekToast();
            } else { // 看時鐘只是換畫面，計時照跑
                isClockHidden = false; isViewingMode = false;
                document.getElementById('btn-hide-clock').classList.remove('active'); document.getElementById('btn-view-mode').classList.remove('active');
                runClock(); clockInterval = setInterval(runClock, 1000);
            }
            updateEmojiBtn(isTimerMode || !isPaused ? getCurrentCycle() : 0);
            localStorage.setItem('zenIsTimerMode', isTimerMode); localStorage.setItem('zenIsCountdown', mode === 'countdown');
            saveSubjects(); renderDrawer(); applyClockVisibility(); clearBubbles(); hideQuote(); followSoundStage(); syncNoiseUI();
        }

        // 看另一頁時，下方小小顯示正在跑的那一個，並可直接暫停
        function updatePeekNote() {
            const peeking = isPeeking();
            document.getElementById('peek-note').classList.toggle('show', peeking);
            if (!peeking) return;
            const over = isCountdownDone(), sec = over ? overtimeSeconds : isCountdown ? countdownTotal - timerSeconds : timerSeconds;
            const h = Math.floor(sec / 3600), text = `${h ? h + ':' : ''}${String(Math.floor(sec % 3600 / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
            document.getElementById('peek-text').innerText = `${runningName()}${over ? '超時' : '進行中'}`; document.getElementById('peek-time').innerText = text;
            document.getElementById('peek-stop').innerText = `暫停${runningName()}`;
        }

        // ===== 隱藏款：和原本的流星、螢火蟲完全分開，另外抽 =====
        // after：今日總時長滿幾秒才會出現；every：在那之後，平均每專注幾秒遇到一次
        // chance：每天第一次讀到星鯨時抽一次的機率；pity：最多連續幾次沒抽到就保證出現
        const JELLY_BODY = 'M30 100 C28 42 66 14 100 14 C134 14 172 42 170 100 C158 112 148 98 136 109 C124 118 112 101 100 111 C88 101 76 118 64 109 C52 98 42 112 30 100 Z';
        const JELLY_ARMS = 'M52 108 C40 140 66 160 50 198 C44 214 54 226 48 244 M78 113 C70 146 94 168 78 206 C72 224 82 236 76 254 M100 112 C108 150 88 176 102 214 C106 230 96 242 102 258 M122 113 C130 146 106 168 122 206 C128 224 118 236 124 254 M148 108 C160 140 134 160 150 198 C156 214 146 226 152 244';
        const JELLY_STARS = [[100,14],[58,32],[142,32],[30,100],[170,100],[64,109],[136,109],[100,60],[48,244],[102,258],[152,244],[78,206],[122,206]];
        const PHOENIX_BODY = 'M150 44 C160 46 165 55 161 66 C176 84 180 116 164 144 C157 156 143 156 136 144 C120 116 124 84 139 66 C135 55 140 46 150 44 Z M130 88 C104 52 62 36 10 26 C24 58 46 80 70 92 C52 96 40 96 26 92 C48 118 88 130 130 124 Z M170 88 C196 52 238 36 290 26 C276 58 254 80 230 92 C248 96 260 96 274 92 C252 118 212 130 170 124 Z';
        const PHOENIX_TAIL = 'M142 150 C130 184 112 204 82 222 M146 152 C140 190 132 214 118 240 M150 153 L150 252 M154 152 C160 190 168 214 182 240 M158 150 C170 184 188 204 218 222 M146 44 C142 32 134 26 126 24 M150 43 L150 20 M154 44 C158 32 166 26 174 24';
        const PHOENIX_STARS = [[150,44],[10,26],[290,26],[70,92],[230,92],[26,92],[274,92],[82,222],[118,240],[150,252],[182,240],[218,222],[130,88],[170,88],[150,110]];
        const FOX_BODY = 'M98 92 C126 72 176 70 208 82 C220 74 228 64 234 52 L236 26 L250 44 L264 44 L276 28 L278 54 C288 64 300 74 314 80 C304 92 288 98 270 98 C262 112 250 122 236 126 L262 158 L250 162 L218 130 C190 138 162 136 142 130 L104 158 L94 152 L118 122 C106 114 98 104 98 92 Z M104 96 C82 72 48 62 8 76 C30 82 38 94 30 112 C56 118 86 114 108 108 Z';
        const FOX_LINES = 'M8 76 L62 90 L104 96 L160 84 L208 82 L250 70 L314 80 M160 84 L142 130 M208 82 L236 126 M236 26 L250 70 L276 28';
        const FOX_STARS = [[8,76],[30,112],[62,90],[104,96],[160,84],[208,82],[236,26],[276,28],[314,80],[236,126],[142,130],[94,152],[262,158]];
        const foxSvg = (id) => beastSvg(id, '0 0 320 180', FOX_BODY, FOX_LINES, FOX_STARS, ['#ffd9a8', '#ff8f5a', '#ffe9cf']);
        const pairIcon = () => '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="30" rx="24" ry="13" transform="rotate(-28 30 30)" fill="none" stroke="#9fd8c8" stroke-width="1.5" opacity="0.6"/><circle cx="11" cy="40" r="9" fill="#35e6c0" opacity="0.45"/><circle cx="11" cy="40" r="4.5" fill="#d8fff6"/><circle cx="49" cy="20" r="9" fill="#ffb02e" opacity="0.45"/><circle cx="49" cy="20" r="4.5" fill="#fff0d0"/></svg>';
        const flyIcon = (core, glow, ring) => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="20" fill="${glow}" opacity="0.3"/><circle cx="30" cy="30" r="12" fill="${glow}" opacity="0.5"/>${ring ? `<circle cx="30" cy="30" r="25" fill="none" stroke="${glow}" stroke-width="1.5"/>` : ''}<circle cx="30" cy="30" r="6" fill="${core}"/></svg>`;
        const meteorIcon = (id, stops, wide) => `<svg viewBox="0 0 60 60"><defs><linearGradient id="${id}" x1="1" y1="1" x2="0" y2="0">${stops.map((c, i) => `<stop offset="${i / stops.length}" stop-color="${c}"/>`).join('')}<stop offset="1" stop-color="${stops[stops.length - 1]}" stop-opacity="0.1"/></linearGradient></defs><path d="M${50 - wide} ${50 + wide} L6 6 L${50 + wide} ${50 - wide} Z" fill="url(#${id})"/><circle cx="50" cy="50" r="${wide + 1.5}" fill="#fff"/></svg>`;
        const beastSvg = (id, box, body, lines, stars, [top, bottom, line]) => `<svg viewBox="${box}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}" stop-opacity="0.6"/><stop offset="1" stop-color="${bottom}" stop-opacity="0.25"/></linearGradient></defs><path d="${body}" fill="url(#${id})" stroke="${line}" stroke-width="0.9" stroke-opacity="0.55"/><path d="${lines}" fill="none" stroke="${line}" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>${stars.map(([x, y], i) => `<circle class="whale-star" cx="${x}" cy="${y}" r="${i % 3 ? 1.8 : 2.8}" fill="#fff" style="animation-delay:${-i * 0.37}s"/>`).join('')}</svg>`;
        const jellySvg = (id) => beastSvg(id, '0 0 200 270', JELLY_BODY, JELLY_ARMS, JELLY_STARS, ['#b79bff', '#5fd6e8', '#d9ceff']);
        const phoenixSvg = (id) => beastSvg(id, '0 0 300 260', PHOENIX_BODY, PHOENIX_TAIL, PHOENIX_STARS, ['#ffd970', '#ff5a3c', '#ffe2a6']);
        const HIDDEN = [
            { id: 'crimson', name: '緋紅螢火蟲', after: 3600, every: 3 * 3600, clue: '讀滿 1 小時以後的草叢裡，有不一樣的顏色', icon: () => flyIcon('#ffd0d5', '#ff3b55'), show: () => spawnHiddenFly('crimson') },
            { id: 'moon', name: '月白螢火蟲', after: THRESHOLD_STARS, every: 10 * 3600, clue: '星空亮起之後，偶爾有一小塊月光掉下來', icon: () => flyIcon('#fff', '#cddcff', true), show: () => spawnHiddenFly('moon') },
            { id: 'violet', name: '紫焰流星', after: THRESHOLD_SHOOTING, every: 4 * 3600, clue: '流星雨裡，有一顆燒得特別不一樣', icon: () => meteorIcon('ic-violet', ['#e0b3ff', '#8a4dff'], 4), show: () => spawnHiddenMeteor('violet') },
            { id: 'rainbow', name: '彩虹流星', after: THRESHOLD_SHOOTING, every: 12 * 3600, clue: '流星雨下得夠久，天空會破例一次', icon: () => meteorIcon('ic-rainbow', ['#ff8a8a', '#ffd27a', '#a8ff9e', '#7fd6ff', '#b482ff'], 6), show: () => spawnHiddenMeteor('rainbow') },
            { id: 'jelly', name: '星水母', chance: 0.2, pity: 7, clue: '讀到星鯨的那一晚，有時不只牠一個', icon: () => jellySvg('ic-jelly'), show: () => spawnHiddenBeast('jelly') },
            { id: 'phoenix', name: '星鳳凰', chance: 0.1, pity: 14, clue: '火焰連續燒滿 7 天，再讀到星鯨的那一晚', streak: 7, icon: () => phoenixSvg('ic-phoenix'), show: () => spawnHiddenBeast('phoenix') },
            { id: 'pair', name: '雙生螢火蟲', on: 'round', chance: 0.25, pity: 6, clue: '倒數 60 分鐘以上，中途一次都不暫停', icon: pairIcon, show: () => spawnHiddenPair() },
            { id: 'fox', name: '星狐', on: 'comeback', chance: 0.35, pity: 3, clue: '牠只等離開過、又回來讀滿 1 小時的人', icon: () => foxSvg('ic-fox'), show: () => spawnHiddenBeast('fox') }
        ];
        function hiddenState() { const state = rewardState(); return state.hidden || (state.hidden = { count: {}, miss: {} }); }
        function hiddenFound() { return HIDDEN.filter(h => hiddenState().count[h.id]).length; }
        function hiddenCard(h) {
            const count = hiddenState().count[h.id] || 0;
            return `<button class="hid-card ${count ? 'met' : ''}" data-rw="clue" data-id="${h.id}">${h.icon()}<span>${count ? h.name : '？？？'}</span>${count ? `<b>×${count}</b>` : ''}</button>`;
        }
        // 每次專注時間前進就抽一次；from、to 是今日總時長（秒）
        function rollHidden(from, to) {
            HIDDEN.filter(h => h.every).forEach(h => {
                const span = to - Math.max(from, h.after);
                if (span > 0 && Math.random() < 1 - Math.exp(-span / h.every)) meetHidden(h);
            });
        }
        // 達成特定條件時抽一次。whale：每天第一次讀滿 240 分；round：完成一輪不暫停的長倒數；comeback：隔了幾天再回來讀滿 1 小時
        function rollEvent(event, delay = 2000) {
            HIDDEN.filter(h => h.chance && (h.on || 'whale') === event && (!h.streak || getStreak() >= h.streak)).forEach((h, i) => {
                const miss = hiddenState().miss;
                if (Math.random() < h.chance || (miss[h.id] || 0) >= h.pity - 1) { miss[h.id] = 0; meetHidden(h, delay + i * 50000); } else { miss[h.id] = (miss[h.id] || 0) + 1; saveRewards(); }
            });
        }
        let roundBroken = true; // 這一輪倒數有沒有暫停過；重新整理也算中斷
        const missedHidden = []; // 螢幕關著時遇到的，等回來再演一次給他看
        function meetHidden(h, delay = 0) {
            const count = hiddenState().count; count[h.id] = (count[h.id] || 0) + 1; saveRewards();
            if (document.hidden) missedHidden.push(h); else setTimeout(() => presentHidden(h), delay);
        }
        function presentHidden(h) {
            if (document.hidden) { missedHidden.push(h); return; }
            h.show(); showTextToast(`❔ 隱藏款出現：${h.name}！`, 5000);
            if (canPlaySfx('hidden', 10)) ping(880, 0, 1.1, 0.03);
        }
        document.addEventListener('visibilitychange', () => { if (!document.hidden) missedHidden.splice(0).forEach((h, i) => setTimeout(() => presentHidden(h), 2500 + i * 6000)); });

        // 掉屑：延伸晨金螢火蟲沿路掉金粉的做法，可以指定顏色、飄落方向與停留時間
        function dropDust(x, y, color, { size = 2.5, dx = 0, dy = 0, life = 1400 } = {}) {
            if (isLiteSky && Math.random() < 0.5) return; // 簡化模式：光屑減半、不加光暈
            const dust = document.createElement('div'); dust.className = 'hid-dust';
            dust.style.cssText = `left:${x}px; top:${y}px; width:${size}px; height:${size}px; background:${color}; ${isLiteSky ? '' : `box-shadow:0 0 ${size * 2.5}px ${color};`}`;
            document.getElementById('hidden-layer').appendChild(dust);
            dust.animate([{ opacity: 0.95, transform: 'translate(-50%, -50%)' }, { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.3)` }], { duration: life, easing: 'ease-out', fill: 'forwards' }).onfinish = () => dust.remove();
        }
        // 隨機挑下一個落點（百分比），避開時鐘後面，難得遇到才不會看不見
        function clearSpot(next) {
            const card = document.querySelector('.main-cards').getBoundingClientRect(); let spot;
            for (let i = 0; i < 25; i++) {
                spot = next(); const px = spot[0] / 100 * innerWidth, py = spot[1] / 100 * innerHeight;
                if (px < card.left - 14 || px > card.right + 14 || py < card.top - 14 || py > card.bottom + 14) break;
            }
            return spot;
        }
        const spread = (n) => (Math.random() - 0.5) * n;
        function trailFrom(el, gap, drop) { // 每隔一小段時間，在它當下的位置掉一次
            const timer = setInterval(() => {
                if (!el.isConnected) { clearInterval(timer); return; }
                const r = el.getBoundingClientRect(); drop(r.left + r.width / 2, r.top + r.height / 2);
            }, gap);
            return timer;
        }

        function spawnHiddenFly(kind) {
            const layer = document.getElementById('hidden-layer'), fly = document.createElement('div'); fly.className = 'hid-fly ' + kind;
            let [x, y] = clearSpot(() => [Math.random() * 90 + 5, Math.random() * 50 + 42]), steps = 0; fly.style.left = x + '%'; fly.style.top = y + '%'; layer.appendChild(fly);
            fly.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: 26000, fill: 'forwards' });
            (function wander() {
                if (!fly.parentNode || steps++ > 13) return;
                [x, y] = clearSpot(() => [Math.min(97, Math.max(3, x + Math.random() * 24 - 12)), Math.min(95, Math.max(30, y + Math.random() * 18 - 9))]);
                fly.style.transition = 'left 1.8s ease-in-out, top 1.8s ease-in-out'; fly.style.left = x + '%'; fly.style.top = y + '%'; setTimeout(wander, 1800);
            })();
            let timers;
            if (kind === 'crimson') timers = [ // 餘燼：一邊飛一邊往下掉火星，每隔幾秒爆開一小圈
                trailFrom(fly, 110, (px, py) => dropDust(px + spread(4), py, ['#ff3b55', '#ff7a4d', '#ffc06b'][Math.floor(Math.random() * 3)], { dx: spread(16), dy: 26 + Math.random() * 30, life: 1700 })),
                trailFrom(fly, 4200, (px, py) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; dropDust(px, py, '#ff5a68', { dx: Math.cos(a) * 34, dy: Math.sin(a) * 34, life: 1300 }); } })
            ];
            else timers = [ // 月光：拖著銀粉，並一圈一圈盪開月暈
                trailFrom(fly, 90, (px, py) => dropDust(px + spread(6), py + spread(6), '#dfe8ff', { size: 1.8, dx: spread(10), dy: spread(10), life: 2600 })),
                trailFrom(fly, 2400, (px, py) => {
                    const ring = document.createElement('div'); ring.className = 'hid-ring'; ring.style.left = px + 'px'; ring.style.top = py + 'px'; layer.appendChild(ring);
                    ring.animate([{ opacity: 0.7, transform: 'translate(-50%, -50%) scale(0.1)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }], { duration: 3000, easing: 'ease-out', fill: 'forwards' }).onfinish = () => ring.remove();
                })
            ];
            setTimeout(() => { timers.forEach(clearInterval); fly.remove(); }, 26200);
        }
        // 雙生螢火蟲：一青一金互相繞著飛，各自拖著光屑
        function spawnHiddenPair() {
            const layer = document.getElementById('hidden-layer'), pair = document.createElement('div'); pair.className = 'hid-pair'; pair.innerHTML = '<i></i><i></i>';
            let [x, y] = clearSpot(() => [Math.random() * 88 + 6, Math.random() * 44 + 48]), steps = 0; pair.style.left = x + '%'; pair.style.top = y + '%'; layer.appendChild(pair);
            pair.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: 28000, fill: 'forwards' });
            (function wander() {
                if (!pair.parentNode || steps++ > 12) return;
                [x, y] = clearSpot(() => [Math.min(94, Math.max(6, x + Math.random() * 26 - 13)), Math.min(93, Math.max(32, y + Math.random() * 18 - 9))]);
                pair.style.transition = 'left 2.2s ease-in-out, top 2.2s ease-in-out'; pair.style.left = x + '%'; pair.style.top = y + '%'; setTimeout(wander, 2200);
            })();
            [['#46e8c6', 0], ['#ffbe55', 1]].forEach(([color, i]) => trailFrom(pair.children[i], 80, (px, py) => dropDust(px, py, color, { size: 2, dy: 6, life: 1500 })));
            setTimeout(() => pair.remove(), 28200);
        }
        const RAINBOW = ['#ff7b7b', '#ffc56b', '#fff27a', '#8dff9a', '#74cfff', '#b98bff'];
        function spawnHiddenMeteor(kind) {
            const layer = document.getElementById('hidden-layer'), star = document.createElement('div'), head = document.createElement('i'), rainbow = kind === 'rainbow';
            const length = rainbow ? 170 : 120, travel = Math.min(Math.max(innerWidth, innerHeight), 900) * 0.75, time = rainbow ? 5200 : 4000;
            // 方向隨機，但從幾十條路線裡挑一條不會被時鐘擋住的，難得遇到要看得見
            const card = document.querySelector('.main-cards').getBoundingClientRect(); let best = { score: -1 };
            for (let i = 0; i < 60; i++) {
                const angle = Math.random() * 360, rad = angle * Math.PI / 180, x = Math.random() * innerWidth, y = Math.random() * innerHeight; let score = Math.random() * 0.5;
                for (let d = -0.4; d <= 0.4; d += 0.05) {
                    const px = x + Math.cos(rad) * travel * d, py = y + Math.sin(rad) * travel * d;
                    if (px > 0 && px < innerWidth && py > 0 && py < innerHeight && !(px > card.left - 8 && px < card.right + 8 && py > card.top - 8 && py < card.bottom + 8)) score++;
                }
                if (score > best.score) best = { score, angle, rad, x, y };
            }
            const { angle, rad } = best;
            star.className = 'shooting-star ' + kind; head.className = 'hid-head'; star.appendChild(head);
            star.style.cssText = `width:${length}px; left:${best.x - length}px; top:${best.y}px;`;
            layer.appendChild(star);
            const at = (d) => `rotate(${angle}deg) translateX(${d}px)`; // 從畫面中段穿過，不會整顆飛在外面
            star.animate([{ opacity: 0, transform: at(-travel / 2) }, { opacity: 1, transform: at(-travel * 0.4), offset: 0.1 }, { opacity: 1, transform: at(travel * 0.4), offset: 0.88 }, { opacity: 0, transform: at(travel / 2) }], { duration: time, easing: 'ease-out', fill: 'forwards' });
            const timer = trailFrom(head, rainbow ? 34 : 45, (px, py) => {
                if (rainbow) RAINBOW.forEach((color, i) => { const off = (i - 2.5) * 4; dropDust(px - Math.sin(rad) * off, py + Math.cos(rad) * off, color, { size: 2.2, dy: 10 + Math.random() * 14, life: 3000 }); }); // 六色光帶，慢慢散成彩色的屑
                else dropDust(px + spread(5), py + spread(5), ['#d9a6ff', '#9a5cff', '#ff8ad8'][Math.floor(Math.random() * 3)], { size: 2 + Math.random() * 1.6, dx: -Math.cos(rad) * 18 + spread(18), dy: -Math.sin(rad) * 18 + spread(18), life: 1300 }); // 紫色火焰一路剝落
            });
            if (!rainbow) setTimeout(() => { // 尾聲裂成三顆小流星
                if (!head.isConnected) return;
                const r = head.getBoundingClientRect();
                [-24, 0, 24].forEach(turn => {
                    const bit = document.createElement('div'); bit.className = 'shooting-star violet'; bit.style.cssText = `width:46px; left:${r.left - 46}px; top:${r.top}px;`; layer.appendChild(bit);
                    bit.animate([{ opacity: 1, transform: `rotate(${angle + turn}deg) translateX(0)` }, { opacity: 0, transform: `rotate(${angle + turn}deg) translateX(150px)` }], { duration: 1300, easing: 'ease-out', fill: 'forwards' }).onfinish = () => bit.remove();
                });
            }, time * 0.6);
            setTimeout(() => { clearInterval(timer); star.remove(); }, time + 100);
            if (canPlaySfx('hidden-meteor', 10)) whoosh(2200, 600, 0.6, 0.12);
        }
        function spawnHiddenBeast(kind) {
            const layer = document.getElementById('hidden-layer'), beast = document.createElement('div'); beast.className = 'hid-beast ' + kind; beast.innerHTML = { jelly: jellySvg, phoenix: phoenixSvg, fox: foxSvg }[kind]('live-' + kind);
            layer.appendChild(beast);
            const w = beast.offsetWidth, h = beast.offsetHeight, side = Math.random() < 0.5, near = side ? innerWidth * 0.02 : innerWidth * 0.98 - w, far = side ? innerWidth + 10 : -w - 10, turn = side ? 1 : -1;
            const go = (x, y, tilt, offset) => ({ transform: `translate(${x}px, ${y}px) rotate(${tilt}deg)`, offset });
            // 星水母從時鐘旁邊緩緩上浮；星鳳凰從旁邊飛起，再橫越時鐘上方
            const ground = innerHeight - h * 1.12, flip = side ? 1 : -1; // 星狐沿著畫面下緣跑過去，中間停下來回頭看一眼
            const run = (x, dir, offset) => ({ transform: `translate(${x}px, ${ground}px) scaleX(${dir})`, offset });
            const mid = innerWidth * (side ? 0.62 : 0.38) - w / 2, start = side ? -w - 10 : innerWidth + 10;
            const path = kind === 'fox' ? [run(start, flip, 0), run(mid, flip, 0.45), run(mid, -flip, 0.455), run(mid, -flip, 0.6), run(mid, flip, 0.605), run(far, flip, 1)]
                : kind === 'jelly' ? [go(near, innerHeight, 0, 0), go(near, -h * 1.1, 0, 1)]
                : [go(near, innerHeight, 0, 0), go(near, innerHeight * 0.3, 6 * turn, 0.42), go(near + (innerWidth - w) * 0.25 * turn, -h * 0.12, 40 * turn, 0.62), go(far, -h * 0.25, 70 * turn, 1)];
            beast.animate(path, { duration: { jelly: 60000, phoenix: 36000, fox: 24000 }[kind], easing: 'linear', fill: 'forwards' }).onfinish = () => beast.remove();
            trailFrom(beast, kind === 'jelly' ? 420 : 130, (px, py) => kind === 'fox'
                ? dropDust(px + spread(w * 0.7), py + h * 0.35, ['#ffd9a8', '#ffb27a'][Math.floor(Math.random() * 2)], { size: 2, dx: spread(14), dy: -14, life: 1600 })
                : kind === 'jelly'
                ? dropDust(px + spread(w * 0.8), py + h * 0.3 + spread(h * 0.3), ['#b79bff', '#7fe3f0'][Math.floor(Math.random() * 2)], { size: 2, dy: -20, life: 3200 })
                : dropDust(px + spread(w * 0.5), py + h * 0.25, ['#ffd970', '#ff8a4d', '#ff5a3c'][Math.floor(Math.random() * 3)], { dx: spread(20), dy: 40 + Math.random() * 40, life: 2200 }));
        }

        // ===== 連勝 =====
        // zenMeteorStreak 存到昨天為止的天數，今天讀滿 1 小時就先加上
        function getStreak() { return (parseInt(localStorage.getItem('zenMeteorStreak')) || 0) + (totalDailySecondsGlobal >= STREAK_GOAL ? 1 : 0); }
        // 每 10 天一種火焰，越後面細節越多：sides 兩側多兩道小火，stars 火裡有星星，whale 有鯨魚繞著游
        const FLAMES = [
            { name: '初焰', c: ['#ffb02e', '#ff5a1f', '#fff0a8', '#ffb830'], glow: '255,120,30' },
            { id: 't10', name: '藍焰', c: ['#7fd6ff', '#1f6bff', '#eafaff', '#86d9ff'], glow: '60,150,255', sparks: 1 },
            { id: 't20', name: '翠焰', c: ['#b6ff8a', '#1fa85a', '#f6ffe0', '#a8f58a'], glow: '90,230,130', sparks: 1 },
            { id: 't30', name: '紫焰', c: ['#dca8ff', '#7a35e8', '#fbf0ff', '#d3a0ff'], glow: '160,90,255', sparks: 1 },
            { id: 't40', name: '櫻焰', c: ['#ffc4dc', '#ec4f8c', '#fff5fa', '#ffbdd8'], glow: '255,110,170', sparks: 2 },
            { id: 't50', name: '霜焰', c: ['#ffffff', '#8fb8d8', '#ffffff', '#d8efff'], glow: '190,225,255', sparks: 2, ring: true },
            { id: 't60', name: '金焰', c: ['#fff3b0', '#d99a1c', '#ffffff', '#ffe27a'], glow: '255,210,90', sparks: 2, ring: true },
            { id: 't70', name: '赤蓮', c: ['#ff9a7a', '#c4122f', '#ffe2c4', '#ff9a4d'], glow: '255,60,60', sparks: 2, sides: true },
            { id: 't80', name: '極光焰', c: ['#8affd2', '#5a54e8', '#eafff6', '#8fe9ff'], glow: '90,230,200', sparks: 2, sides: true, hue: true },
            { id: 't90', name: '星夜焰', c: ['#7f96ff', '#151c5c', '#c9d6ff', '#4b5fd0'], glow: '110,130,255', sparks: 2, sides: true, stars: true },
            { id: 't100', name: '星鯨之焰', c: ['#ffe9a8', '#e0559a', '#ffffff', '#8fdcff'], glow: '230,170,255', sparks: 3, sides: true, stars: true, hue: true, whale: true }
        ];
        function ownedFlames() { return FLAMES.map((f, i) => i).filter(i => !FLAMES[i].id || (rewardState().used[FLAMES[i].id] || []).length); }
        const flamePaths = ['M104 6 C112 44 150 66 166 104 C190 160 158 232 100 232 C42 232 12 170 36 112 C42 98 50 88 58 78 C60 96 66 106 78 110 C70 70 80 30 104 6 Z', 'M104 104 C110 130 138 146 138 180 C138 210 122 226 100 226 C78 226 62 208 64 182 C66 164 76 154 82 142 C86 152 90 156 97 158 C94 138 96 120 104 104 Z'];
        function flameSvg(f, id) {
            const grad = (n, a, b) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
            const side = (x, flip, cls) => `<g transform="translate(${x} 104) scale(${flip * 0.54} 0.54)"><path class="${cls}" fill="url(#${id}o)" opacity="0.85" d="${flamePaths[0]}"/></g>`;
            const stars = [[74,150],[128,132],[92,92],[146,176],[58,186],[112,64],[100,200],[132,96]];
            return `<svg viewBox="0 0 200 240"><defs>${grad('o', f.c[0], f.c[1])}${grad('i', f.c[2], f.c[3])}</defs>${f.sides ? side(-22, 1, 'flame-b') + side(222, -1, 'flame-a') : ''}<path class="flame-a" fill="url(#${id}o)" d="${flamePaths[0]}"/><path class="flame-b" fill="url(#${id}i)" ${f.stars ? 'opacity="0.75"' : ''} d="${flamePaths[1]}"/>${f.stars ? stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.8 : 2.8}" fill="#fff" opacity="0.9"/>`).join('') : ''}</svg>`;
        }
        function paintFlame() {
            const state = rewardState(), index = ownedFlames().includes(state.flame) ? state.flame : 0, f = FLAMES[index], overlay = document.getElementById('streak-overlay'), box = document.getElementById('streak-flame');
            f.c.forEach((color, i) => overlay.style.setProperty('--f' + (i + 1), color)); overlay.style.setProperty('--fg', f.glow);
            const sparks = Array.from({ length: (f.sparks || 0) * 6 }, (_, i) => `<i class="spark" style="left:${8 + Math.random() * 84}%; background:${f.c[i % 2 ? 0 : 3]}; animation-duration:${(2 + Math.random() * 2).toFixed(1)}s; animation-delay:${(-Math.random() * 4).toFixed(1)}s"></i>`).join('');
            box.className = 'streak-flame' + (f.hue ? ' hue' : '');
            box.innerHTML = (f.ring ? '<i class="flame-ring"></i>' : '') + flameSvg(f, 'live-flame-') + sparks
                + (f.whale ? `<div class="flame-whale"><svg viewBox="0 0 380 180"><path d="${WHALE_TAIL}" fill="#bfe0ff" opacity="0.75"/><path d="${WHALE_BODY}" fill="#bfe0ff" opacity="0.85"/><path d="${WHALE_FIN}" fill="#8fc4f5"/><circle cx="336" cy="98" r="4" fill="#15203a"/></svg></div>` : '');
        }
        function isStreakOpen() { return document.getElementById('streak-overlay').classList.contains('show'); }
        let streakTimer;
        function closeStreak() { clearTimeout(streakTimer); document.getElementById('streak-overlay').classList.remove('show'); if (document.activeElement) document.activeElement.blur(); }
        function showStreak() {
            const overlay = document.getElementById('streak-overlay'), number = document.getElementById('streak-number');
            const streak = getStreak(), done = totalDailySecondsGlobal >= STREAK_GOAL, state = rewardState(), today = rewardDay();
            const next = REWARDS.find(r => r.best && streakGoal(r) > Math.max(streak, state.bestStreak || 0)), gifts = REWARDS.filter(r => r.best && !rewardBlock(r)).length;
            toggleModePanel(false); paintFlame(); paintFestival(); overlay.classList.toggle('cold', streak === 0);
            // 最近 7 天，今天在最右邊
            document.getElementById('streak-week').innerHTML = [6, 5, 4, 3, 2, 1, 0].map(ago => {
                const on = ago === 0 ? done : ago < streak + (done ? 0 : 1) || (state.focus[today - ago] || 0) >= STREAK_GOAL;
                return `<span class="${on ? 'on' : ''} ${ago ? '' : 'today'}"><i></i>${'日一二三四五六'[new Date((today - ago) * 86400000).getUTCDay()]}</span>`;
            }).join('');
            const left = Math.ceil((STREAK_GOAL - totalDailySecondsGlobal) / 60);
            document.getElementById('streak-note').innerText = !done ? `今天再專注 ${left} 分鐘，就是第 ${streak + 1} 天` : next ? `再 ${streakGoal(next) - streak} 天有新獎勵` : '繼續保持';
            const gift = document.getElementById('streak-gift'); gift.classList.toggle('show', gifts > 0); gift.innerText = `🎁 有 ${gifts} 份連勝獎勵可以領`;
            // 重播：火焰彈出來，數字再從前一天跳到今天
            clearTimeout(streakTimer); overlay.classList.remove('play'); number.classList.remove('pop'); void overlay.offsetWidth;
            overlay.classList.add('show', 'play'); number.innerText = Math.max(0, streak - 1);
            streakTimer = setTimeout(() => { number.innerText = streak; number.classList.add('pop'); }, 850);
            if (isSfxOn && streak && ensureAudio() && canPlaySfx('streak', 1)) { whoosh(420, 900, 0.7, 0.12); crackle(0.35, 1, 0.14); }
        }
        // 今天讀滿 1 小時之後，第一次結束計時（重置）時跳出；暫停不算
        function celebrateStreak() {
            const state = rewardState();
            if (totalDailySecondsGlobal < STREAK_GOAL || state.streakShown === rewardDay()) return;
            state.streakShown = rewardDay(); saveRewards(); setTimeout(showStreak, 450);
        }
        document.getElementById('streak-overlay').addEventListener('click', (e) => {
            e.stopPropagation(); // 不要順便關掉側欄或開始倒數
            if (e.target.closest('#streak-gift')) { closeStreak(); rewardTab = 'streak'; openRewards(); return; }
            const flames = ownedFlames();
            if (e.target.closest('#streak-flame') && flames.length > 1) { // 有解鎖其他顏色時，點火焰換色
                rewardState().flame = flames[(flames.indexOf(rewardState().flame || 0) + 1) % flames.length]; saveRewards(); paintFlame(); document.getElementById('streak-note').innerText = `已換成「${FLAMES[rewardState().flame].name}」`; return;
            }
            closeStreak();
        });
        // 解鎖的星座畫在星空裡，跟著星空一起出現
        const CONSTELLATIONS = { dipper: ['con-dipper', '0 0 200 90', [[8,22],[52,10],[84,26],[118,40],[126,74],[176,80],[190,44]], 'M8 22 L52 10 L84 26 L118 40 L126 74 L176 80 L190 44 L118 40'], orion: ['con-orion', '0 0 120 180', [[28,24],[92,34],[60,8],[50,88],[62,84],[74,80],[36,158],[98,148]], 'M28 24 L60 8 L92 34 L74 80 L98 148 L36 158 L50 88 L28 24 M50 88 L74 80'] };
        function renderConstellations() {
            const owned = { dipper: 't30', orion: 't80' };
            document.getElementById('constellations').innerHTML = Object.entries(CONSTELLATIONS).filter(([key]) => (rewardState().used[owned[key]] || []).length).map(([, [id, box, stars, line]]) =>
                `<div class="constellation" id="${id}"><svg viewBox="${box}"><path d="${line}" fill="none" stroke="#bfe0ff" stroke-width="0.7" opacity="0.45"/>${stars.map(([x, y], i) => `<circle class="whale-star" cx="${x}" cy="${y}" r="${i % 2 ? 1.7 : 2.3}" fill="#eaf5ff" style="animation-delay:${-i * 0.4}s"/>`).join('')}</svg></div>`).join('');
        }

        // ===== 織星座：星空亮起後每 10 分鐘織成一個，織滿 6 個後留給流星雨 =====
        const WEAVE_TIME = 600, WEAVE_PER_DAY = 6, WEAVE_KEEP = 3, WEAVE_BONUS = 0.1;
        function weaveState() {
            const state = rewardState();
            if (!state.weave || state.weave.day !== rewardDay()) state.weave = { day: rewardDay(), sec: 0, n: 0, cur: null, done: [] };
            return state.weave;
        }
        // 一個星座：5～7 顆星，座標在 0～1 之間；線照順序連，偶爾最後一顆從中間分岔出去
        function newShape(small) {
            const count = small ? 4 + Math.floor(Math.random() * 2) : 5 + Math.floor(Math.random() * 3);
            const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
            for (;;) {
                const p = [[0, 0]], e = []; let heading = Math.random() * 6.28, tries = 0;
                while (p.length < count && tries++ < 60) {
                    const from = p.length === count - 1 && count > 5 && Math.random() < 0.4 ? 1 + Math.floor(Math.random() * (count - 3)) : p.length - 1;
                    const turn = heading + (Math.random() - 0.5) * 2.4, step = 0.7 + Math.random() * 0.8, next = [p[from][0] + Math.cos(turn) * step, p[from][1] + Math.sin(turn) * step];
                    if (p.some(q => Math.hypot(q[0] - next[0], q[1] - next[1]) < 0.62) || e.some(([a, b]) => cross(p[a], p[b], p[from], next))) continue;
                    e.push([from, p.length]); p.push(next); heading = turn;
                }
                if (p.length < count) continue;
                const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, span = Math.max(w, h);
                if (Math.min(w, h) < span * 0.35) continue; // 太像一條直線的重來
                return { id: Math.random().toString(36).slice(2, 9), small, e, p: p.map(q => [+(0.5 + (q[0] - x - w / 2) / span * 0.9).toFixed(3), +(0.5 + (q[1] - y - h / 2) / span * 0.9).toFixed(3)]) };
            }
        }
        // 約 10% 會同時織 2～3 個比較小的
        function newWeave() { const n = Math.random() < WEAVE_BONUS ? 2 + Math.floor(Math.random() * 2) : 1; return Array.from({ length: n }, () => newShape(n > 1)); }
        // 今日總時長從 from 秒走到 to 秒，把落在織星座時段裡的時間織進去
        function growWeave(from, to) {
            const end = THRESHOLD_STARS + WEAVE_TIME * WEAVE_PER_DAY, w = weaveState();
            let add = Math.max(0, Math.min(to, end) - Math.max(from, THRESHOLD_STARS)), changed = false;
            while (add > 0 && w.n < WEAVE_PER_DAY) {
                if (!w.cur) { w.cur = newWeave(); changed = true; }
                const step = Math.min(add, WEAVE_TIME - w.sec); w.sec += step; add -= step;
                if (w.sec < WEAVE_TIME) continue;
                const count = w.cur.length, first = !meteorCollection['星座'];
                meteorCollection['星座'] = (meteorCollection['星座'] || 0) + count; localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection)); renderMeteorCollection();
                earnItem('星座', count); w.done = [...w.done, ...w.cur].slice(-WEAVE_KEEP); w.sec = 0; w.n++; w.cur = w.n < WEAVE_PER_DAY ? newWeave() : null; changed = true;
                if (count > 1) showTextToast(`✦ 一次織成 ${count} 個星座！`, 4000); else if (first) showTextToast('✦ 第一個星座織好了，收進「我的收藏」', 4000);
            }
            if (to >= end && w.cur) { w.cur = null; changed = true; }
            if (changed || add || to < end) saveRewards();
        }

        let weaveNodes = [], weaveSecond = 0;
        function clearWeave() { weaveNodes.forEach(n => n.el.remove()); weaveNodes = []; weaveSecond = 0; }
        // 完整星空繞著畫面外左下角的軸心轉，每分鐘 1.5 度；簡化星空不動
        const SKY_SPEED = -1.5 * Math.PI / 180;
        function skyAngle() {
            if (isLiteSky) return 0;
            const spin = document.getElementById('stars-container').getAnimations().find(a => a.animationName === 'rotateSky');
            return spin ? -(spin.currentTime || 0) / 14400000 * Math.PI * 2 : 0;
        }
        function turnSky([x, y], angle) { // 螢幕上的一點，跟著星空轉 angle 之後在哪
            const cx = -0.4 * innerWidth, cy = 1.4 * innerHeight, dx = x - cx, dy = y - cy, c = Math.cos(angle), s = Math.sin(angle);
            return [cx + dx * c - dy * s, cy + dx * s + dy * c];
        }
        function weaveSpot(size, minutes, rising) {
            const card = document.querySelector('.main-cards').getBoundingClientRect(), half = size / 2, speed = isLiteSky ? 0 : SKY_SPEED;
            const taken = [...weaveNodes.map(n => [...n.now, n.size]), ...[...document.querySelectorAll('.constellation')].map(el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, Math.max(r.width, r.height)]; })];
            const over = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
            let best, bestCost = Infinity;
            for (let i = 0; i < 70; i++) {
                const spot = [Math.random() * innerWidth, Math.random() * innerHeight]; let cost = 0;
                for (let k = 0; k <= 5; k++) { // 接下來這段時間裡，有多少被時鐘擋住或跑出畫面
                    const [x, y] = turnSky(spot, speed * minutes * k / 5), box = [x - half, x + half, y - half, y + half];
                    cost += 1 - over(box[0], box[1], 8, innerWidth - 8) * over(box[2], box[3], 64, innerHeight - 56) / size ** 2;
                    cost += over(box[0], box[1], card.left, card.right) * over(box[2], box[3], card.top, card.bottom) / size ** 2;
                }
                taken.forEach(([x, y, s]) => { cost += 4 * Math.max(0, 1 - Math.hypot(x - spot[0], y - spot[1]) / ((s + size) * 0.62)); });
                if (cost < bestCost) { bestCost = cost; best = spot; }
            }
            // 從畫面外重新升起：沿著軌跡往回退，直到剛好看不見
            if (rising) for (let i = 0; i < 90 && best[0] > -half && best[0] < innerWidth + half && best[1] > -half && best[1] < innerHeight + half; i++) best = turnSky(best, 0.0175);
            return best;
        }
        function placeWeave(node, minutes, rising) {
            const angle = skyAngle(), [x, y] = weaveSpot(node.size, minutes, rising), speed = isLiteSky ? 0 : SKY_SPEED;
            node.now = [x, y]; node.from = [x, y]; node.angle = angle;
            const [lx, ly] = isLiteSky ? [x, y] : turnSky([x, y], -angle).map((v, i) => v + [innerWidth, innerHeight][i]);
            node.el.style.left = `${lx - node.size / 2}px`; node.el.style.top = `${ly - node.size / 2}px`;
            node.el.style.transform = isLiteSky ? '' : `rotate(${(-angle - speed * minutes / 2).toFixed(4)}rad)`;
        }
        function addWeaveNode(shape, minutes) {
            const size = Math.round(Math.max(120, Math.min(200, Math.min(innerWidth, innerHeight) * 0.34)) * (shape.small ? 0.7 : 1)), el = document.createElement('div');
            const at = (i) => shape.p[i].map(v => (v * size).toFixed(1));
            el.className = 'weave-shape'; el.style.width = el.style.height = size + 'px';
            el.innerHTML = `<svg viewBox="0 0 ${size} ${size}">${shape.e.map(([a]) => { const [x, y] = at(a); return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y}"/>`; }).join('')}${shape.p.map((_, i) => { const [x, y] = at(i); return `<circle cx="${x}" cy="${y}" r="${[1.7, 1.2, 1.5, 1.1][(i + shape.p.length) % 4]}"/>`; }).join('')}<circle class="weave-tip" r="1"/></svg>`;
            const node = { shape, el, size, now: [0, 0], drawn: -1 };
            placeWeave(node, minutes, false); weaveNodes.push(node); document.getElementById(isLiteSky ? 'weave-lite' : 'stars-container').appendChild(el);
            void el.offsetWidth; return node;
        }
        function drawWeave(node, progress) { // 只改正在織的那一條線，重畫的範圍很小
            if (node.drawn === progress) return;
            const { p, e } = node.shape, s = node.size, long = e.map(([a, b]) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1])), lines = node.el.querySelectorAll('line'), stars = node.el.querySelectorAll('circle:not(.weave-tip)'), tip = node.el.querySelector('.weave-tip');
            let left = long.reduce((sum, l) => sum + l, 0) * progress; stars[0].classList.add('lit');
            e.forEach(([a, b], i) => {
                const part = Math.max(0, Math.min(1, left / long[i])); left -= long[i];
                const x = (p[a][0] + (p[b][0] - p[a][0]) * part) * s, y = (p[a][1] + (p[b][1] - p[a][1]) * part) * s;
                lines[i].setAttribute('x2', x.toFixed(2)); lines[i].setAttribute('y2', y.toFixed(2)); lines[i].style.display = part ? '' : 'none';
                if (part > 0) { tip.setAttribute('cx', x.toFixed(2)); tip.setAttribute('cy', y.toFixed(2)); }
                if (part >= 0.999) stars[b].classList.add('lit');
            });
            node.drawn = progress;
        }
        function renderWeave() {
            const second = Math.floor(Date.now() / 1000); if (second === weaveSecond || !isEffectActive('stars')) return;
            weaveSecond = second;
            const w = weaveState(), cur = w.cur || [], shapes = [...w.done, ...cur];
            weaveNodes = weaveNodes.filter(n => { // 被新的蓋掉：慢慢淡出
                if (shapes.some(s => s.id === n.shape.id)) return true;
                n.el.style.opacity = 0; setTimeout(() => n.el.remove(), 3100); return false;
            });
            const angle = skyAngle();
            shapes.forEach(shape => {
                const weaving = cur.includes(shape), minutes = weaving ? Math.max(3, (WEAVE_TIME - w.sec) / 60) : 8;
                const node = weaveNodes.find(n => n.shape.id === shape.id) || addWeaveNode(shape, minutes);
                if (!isLiteSky) {
                    node.now = turnSky(node.from, angle - node.angle);
                    const out = node.size * 0.75, [x, y] = node.now;
                    if (node.seen && (x < -out || x > innerWidth + out || y < -out || y > innerHeight + out)) { node.seen = false; placeWeave(node, minutes, !weaving); } // 轉出畫面了，從另一邊再升起
                    else if (x > 0 && x < innerWidth && y > 0 && y < innerHeight) node.seen = true;
                }
                node.el.classList.toggle('done', !weaving); node.el.style.opacity = weaving ? 1 : 0.6;
                drawWeave(node, weaving ? w.sec / WEAVE_TIME : 1);
            });
        }
        // 兌換「星座之夜」：30 秒內滿天星座一起織好
        function constellationNight() {
            document.getElementById('drawer').classList.remove('open'); toggleRewardsView(false); document.body.classList.add('fest-show');
            const layer = document.getElementById('hidden-layer'), size = Math.round(Math.max(90, Math.min(150, Math.min(innerWidth, innerHeight) * 0.26))), card = document.querySelector('.main-cards').getBoundingClientRect(), spots = [];
            for (let i = 0; i < 400 && spots.length < 9; i++) {
                const x = Math.random() * (innerWidth - size), y = Math.random() * (innerHeight - size);
                if (x + size > card.left && x < card.right && y + size > card.top && y < card.bottom || spots.some(q => Math.hypot(q[0] - x, q[1] - y) < size * 1.05)) continue;
                spots.push([x, y]);
            }
            spots.forEach(([x, y], i) => {
                const shape = newShape(false), el = document.createElement('div'); el.className = 'weave-shape'; el.style.cssText = `left:${x}px; top:${y}px; width:${size}px; height:${size}px;`;
                const at = (k) => shape.p[k].map(v => (v * size).toFixed(1));
                el.innerHTML = `<svg viewBox="0 0 ${size} ${size}">${shape.e.map(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b); return `<line pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('')}${shape.p.map((_, k) => { const [cx, cy] = at(k); return `<circle class="lit" cx="${cx}" cy="${cy}" r="1.5"/>`; }).join('')}</svg>`;
                layer.appendChild(el);
                el.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.08 }, { opacity: 0.85, offset: 0.9 }, { opacity: 0 }], { duration: 29000 - i * 900, delay: i * 900, fill: 'both' }).onfinish = () => el.remove();
                el.querySelectorAll('line').forEach((line, k) => line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2400, delay: 1500 + i * 900 + k * 2300, fill: 'both', easing: 'ease-in-out' }));
            });
            setTimeout(() => document.body.classList.remove('fest-show'), 30500);
            return '抬頭看看吧';
        }

        // ===== 節日彩蛋 =====
        // 農曆與節氣的國曆日期（月日）：春節、端午、七夕、中秋、重陽、冬至。直接存表，離線也不會算錯
        const LUNAR_DAYS = {
            2026: [217,619,819,925,1018,1222], 2027: [206,609,808,915,1008,1222], 2028: [126,528,826,1003,1026,1221],
            2029: [213,616,816,922,1016,1221], 2030: [203,605,805,912,1005,1222], 2031: [123,624,824,1001,1024,1222],
            2032: [211,612,812,919,1012,1221], 2033: [131,601,801,908,1001,1221], 2034: [219,620,820,927,1020,1222],
            2035: [208,610,810,916,1009,1222], 2036: [128,530,828,1004,1027,1221], 2037: [215,618,817,924,1017,1221],
            2038: [204,607,807,913,1007,1222], 2039: [124,527,826,1002,1026,1222], 2040: [212,614,814,920,1014,1221],
            2041: [201,603,803,910,1003,1221], 2042: [122,622,822,928,1022,1222], 2043: [210,611,811,917,1011,1222],
            2044: [130,531,731,1005,1029,1221], 2045: [217,619,819,925,1018,1221]
        };
        // 復活節：春分後第一次月圓之後的星期日，用公式算，不受年份限制
        function easterDay(year) {
            const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = b - Math.floor(b / 4) - Math.floor((8 * b + 13) / 25);
            const h = (19 * a + d + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(h / 28) * Math.floor(29 / (h + 1)) * Math.floor((21 - a) / 11));
            const j = (year + Math.floor(year / 4) + i + 2 - b + Math.floor(b / 4)) % 7, l = i - j, month = 3 + Math.floor((l + 40) / 44);
            return month * 100 + l + 28 - 31 * Math.floor(month / 4);
        }
        const lunarDay = (i) => (year) => (LUNAR_DAYS[year] || [])[i];
        const ring = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
        const rays = (r1, r2, n, shift = 0) => Array.from({ length: n }, (_, i) => { const a = (i + shift) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `M${(50 + c * r1).toFixed(1)} ${(50 + s * r1).toFixed(1)} L${(50 + c * r2).toFixed(1)} ${(50 + s * r2).toFixed(1)}`; }).join(' ');
        const petals = (n, r, size) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return ring(+(50 + Math.cos(a) * r).toFixed(1), +(50 + Math.sin(a) * r).toFixed(1), size); }).join(' ');
        const GOLD = '#ffd98a', RED = '#ff8a7a', GREEN = '#b6f58a', WHITE = '#f3f1ea', PINK = '#ffb3c8', BLUE = '#a9d4ff';
        // on：那一年的日期（月日）；before、after：前後幾天也算；draw：螢火蟲排成的圖，最多三種顏色；quiet：紀念性質，不慶祝
        const FESTIVALS = [
            { id: 'newyear', name: '元旦', icon: '🎆', greet: '新年快樂', on: () => 101, before: 1, draw: [[GOLD, rays(10, 27, 10)], [PINK, rays(33, 48, 10, 0.5)]] },
            { id: 'eve', name: '除夕', icon: '🧧', greet: '除夕圍爐，平安團圓', on: lunarDay(0), shift: -1, before: 1, draw: [[GOLD, 'M10 42 C16 74 32 80 50 80 C68 80 84 74 90 42 C78 54 68 56 62 52 C62 34 38 34 38 52 C32 56 22 54 10 42 Z']] },
            { id: 'spring', name: '春節', icon: '🌸', greet: '新年快樂，萬事如意', on: lunarDay(0), before: 0, after: 4, draw: [[PINK, petals(5, 25, 15)], [GOLD, ring(50, 50, 7)]] },
            { id: 'lantern', name: '元宵節', icon: '🏮', greet: '元宵節快樂', on: lunarDay(0), shift: 14, draw: [[RED, 'M34 26 L66 26 M34 70 L66 70 M34 26 C10 34 10 62 34 70 M66 26 C90 34 90 62 66 70 M43 26 C34 40 34 56 43 70 M57 26 C66 40 66 56 57 70'], [GOLD, 'M50 10 L50 26 M42 72 L42 90 M50 72 L50 94 M58 72 L58 90']] },
            { id: 'valentine', name: '西洋情人節', icon: '💗', greet: '情人節快樂', on: () => 214, draw: [[PINK, 'M50 84 C20 60 8 44 14 28 C20 12 42 14 50 32 C58 14 80 12 86 28 C92 44 80 60 50 84 Z']] },
            { id: 'peace', name: '和平紀念日', icon: '🕯️', greet: '和平紀念日', on: () => 228, before: 0, quiet: true, draw: [[WHITE, 'M40 48 L60 48 L60 90 L40 90 Z'], [GOLD, 'M50 42 C38 30 48 22 50 10 C54 22 62 30 50 42']] },
            { id: 'women', name: '婦女節', icon: '🌷', greet: '婦女節快樂', on: () => 308, draw: [[PINK, 'M30 20 L40 32 L50 16 L60 32 L70 20 C74 44 66 54 50 54 C34 54 26 44 30 20 Z'], [GREEN, 'M50 54 L50 92 M50 82 C34 80 28 70 28 62 M50 82 C66 80 72 70 72 62']] },
            { id: 'children', name: '兒童節', icon: '🎈', greet: '兒童節快樂，偶爾也當個小孩', on: () => 404, draw: [[RED, 'M50 60 C28 52 26 12 50 12 C74 12 72 52 50 60 Z'], [WHITE, 'M50 60 C44 70 58 78 50 92']] },
            { id: 'easter', name: '復活節', icon: '✝️', greet: '復活節快樂', on: easterDay, draw: [[WHITE, 'M45 10 L55 10 L55 31 L74 31 L74 41 L55 41 L55 80 L45 80 L45 41 L26 41 L26 31 L45 31 Z'], [GOLD, 'M60.1 16.2 L65.6 4.5 M68.4 22.6 L78.3 14.2 M31.6 22.6 L21.7 14.2 M39.9 16.2 L34.4 4.5 M76.5 52.1 L87.1 57.7 M23.5 52.1 L12.9 57.7'], [GREEN, 'M8 92 C26 78 74 78 92 92']] },
            { id: 'labor', name: '勞動節', icon: '⚙️', greet: '勞動節快樂，辛苦了', on: () => 501, draw: [[GOLD, 'M79.2 39.7 L91.0 40.8 L91.0 59.2 L79.2 60.3 L78.0 63.4 L85.5 72.5 L72.5 85.5 L63.4 78.0 L60.3 79.2 L59.2 91.0 L40.8 91.0 L39.7 79.2 L36.6 78.0 L27.5 85.5 L14.5 72.5 L22.0 63.4 L20.8 60.3 L9.0 59.2 L9.0 40.8 L20.8 39.7 L22.0 36.6 L14.5 27.5 L27.5 14.5 L36.6 22.0 L39.7 20.8 L40.8 9.0 L59.2 9.0 L60.3 20.8 L63.4 22.0 L72.5 14.5 L85.5 27.5 L78.0 36.6 Z'], [WHITE, ring(50, 50, 12)]] },
            { id: 'mother', name: '母親節', icon: '💐', greet: '母親節快樂，記得打通電話', on: (year) => 500 + 14 - (new Date(year, 4, 1).getDay() + 6) % 7, draw: [[PINK, 'M50.0 13.0 A8.5 8.5 0 0 1 63.5 17.9 A8.5 8.5 0 0 1 70.7 30.4 A8.5 8.5 0 0 1 68.2 44.5 A8.5 8.5 0 0 1 57.2 53.7 A8.5 8.5 0 0 1 42.8 53.7 A8.5 8.5 0 0 1 31.8 44.5 A8.5 8.5 0 0 1 29.3 30.4 A8.5 8.5 0 0 1 36.5 17.9 A8.5 8.5 0 0 1 50.0 13.0 M50 34 C46 28 54 24 58 30 C62 40 46 46 40 36 C37 26 46 18 54 19'], [GREEN, 'M50 64 L50 96 M50 84 C38 82 32 76 30 68 M50 88 C62 86 68 80 70 72']] },
            { id: 'dragon', name: '端午節', icon: '🎋', greet: '端午安康', on: lunarDay(1), draw: [[GREEN, 'M50 16 C56 16 88 72 86 78 C84 84 16 84 14 78 C12 72 44 16 50 16 Z M50 16 L42 82'], [GOLD, 'M28 52 L74 56 M50 16 C44 6 58 2 62 8']] },
            { id: 'father', name: '父親節', icon: '👔', greet: '父親節快樂，記得打通電話', on: () => 808, draw: [[BLUE, 'M36 6 L64 6 L57 24 L43 24 Z M43 24 L30 74 L50 94 L70 74 L57 24'], [WHITE, 'M39 46 L60 36 M35 62 L64 48 M37 76 L67 62']] },
            { id: 'qixi', name: '七夕', icon: '🌉', greet: '七夕快樂', on: lunarDay(2), draw: [[WHITE, 'M72 6 C46 22 70 38 44 52 C22 64 40 80 12 94 M90 10 C66 26 88 42 60 58 C38 70 56 84 30 98'], [GOLD, 'M22.0 11.0 L26.5 21.8 L38.2 22.7 L29.3 30.4 L32.0 41.8 L22.0 35.6 L12.0 41.8 L14.7 30.4 L5.8 22.7 L17.5 21.8 Z'], [BLUE, 'M80.0 59.0 L84.5 69.8 L96.2 70.7 L87.3 78.4 L90.0 89.8 L80.0 83.7 L70.0 89.8 L72.7 78.4 L63.8 70.7 L75.5 69.8 Z']] },
            { id: 'moon', name: '中秋節', icon: '🥮', greet: '中秋節快樂，月圓人團圓', on: lunarDay(3), draw: [[GOLD, ring(50, 50, 44)], [WHITE, 'M44 45 C32 28 32 12 39 14 C46 16 50 32 49 43 M51 43 C50 32 54 16 61 14 C68 12 68 28 56 45 M44 45 C32 48 28 56 30 64 C32 76 42 80 50 80 C58 80 68 76 70 64 C72 56 68 48 56 45'], [PINK, ring(42, 61, 1.5) + ' ' + ring(58, 61, 1.5)]] },
            { id: 'teacher', name: '教師節', icon: '📖', greet: '教師節快樂', on: () => 928, draw: [[WHITE, 'M50 34 C38 24 22 24 10 28 L10 74 C22 70 38 70 50 80 C62 70 78 70 90 74 L90 28 C78 24 62 24 50 34 Z M50 34 L50 80'], [GOLD, 'M20 42 L40 46 M20 54 L40 58 M60 46 L80 42 M60 58 L80 54']] },
            { id: 'national', name: '國慶日', icon: '🎇', greet: '國慶日快樂', on: () => 1010, draw: [[WHITE, 'M14 8 L14 96'], [RED, 'M50 38 C62 42 74 44 90 38 L90 72 C66 82 42 60 14 72 M50 14 C62 18 74 20 90 14 L90 38'], [BLUE, 'M14 14 C26 9 38 10 50 14 L50 40 C38 37 26 38 14 42'], [GOLD, ring(32, 26, 6)]] },
            { id: 'retro', name: '臺灣光復節', icon: '🏝️', greet: '光復節快樂', on: () => 1025, draw: [[GREEN, 'M63.1 5.0 L68.2 8.7 L74.3 13.0 L70.2 16.9 L71.1 23.5 L68.7 30.2 L64.6 39.5 L62.1 52.7 L58.5 63.3 L53.6 72.6 L48.8 79.2 L47.1 87.2 L46.4 94.6 L42.7 93.8 L40.8 84.5 L34.2 79.2 L30.6 71.2 L26.9 63.3 L29.3 52.7 L31.8 44.8 L36.6 35.5 L41.5 26.2 L47.6 18.2 L51.2 11.6 L58.5 9.0 Z']] },
            { id: 'double9', name: '重陽節', icon: '🌼', greet: '重陽節快樂，問候家中長輩', on: lunarDay(4), draw: [[GOLD, 'M50.0 14.0 A11.5 11.5 0 0 1 71.2 20.9 A11.5 11.5 0 0 1 84.2 38.9 A11.5 11.5 0 0 1 84.2 61.1 A11.5 11.5 0 0 1 71.2 79.1 A11.5 11.5 0 0 1 50.0 86.0 A11.5 11.5 0 0 1 28.8 79.1 A11.5 11.5 0 0 1 15.8 61.1 A11.5 11.5 0 0 1 15.8 38.9 A11.5 11.5 0 0 1 28.8 20.9 A11.5 11.5 0 0 1 50.0 14.0'], ['#ffc06b', 'M50.0 30.0 A9.5 9.5 0 0 1 65.6 37.5 A9.5 9.5 0 0 1 69.5 54.5 A9.5 9.5 0 0 1 58.7 68.0 A9.5 9.5 0 0 1 41.3 68.0 A9.5 9.5 0 0 1 30.5 54.5 A9.5 9.5 0 0 1 34.4 37.5 A9.5 9.5 0 0 1 50.0 30.0'], [WHITE, ring(50, 50, 7)]] },
            { id: 'solstice', name: '冬至', icon: '🍡', greet: '冬至快樂，記得吃湯圓', on: lunarDay(5), before: 1, draw: [[WHITE, 'M10 50 L90 50 C88 74 72 86 50 86 C28 86 12 74 10 50'], [PINK, ring(34, 38, 9) + ' ' + ring(66, 38, 9)], [GOLD, ring(50, 32, 9)]] },
            { id: 'xmas', name: '聖誕節', icon: '🎄', greet: '聖誕快樂', eve: '平安夜快樂', on: () => 1225, draw: [[GREEN, 'M50 22 L31 44 L41 44 L23 64 L34 64 L12 84 L88 84 L66 64 L77 64 L59 44 L69 44 Z'], [GOLD, 'M50.0 0.0 L52.9 7.0 L60.5 7.6 L54.7 12.5 L56.5 19.9 L50.0 15.9 L43.5 19.9 L45.3 12.5 L39.5 7.6 L47.1 7.0 Z M42 41 C48 47 54 47 60 40 M33 61 C44 69 56 68 68 60'], [RED, 'M43 84 L43 96 L57 96 L57 84']] }
        ];
        function festDate(f, year) { const md = f.on(year); return md ? Math.round(Date.UTC(year, Math.floor(md / 100) - 1, md % 100) / 86400000) + (f.shift || 0) : null; }
        // 今天碰到的節日：當天優先，否則取最近的下一個。left 是還有幾天，0 是正日子
        function festivalsNow(day = rewardDay()) {
            const year = new Date(day * 86400000).getUTCFullYear(), hits = [];
            FESTIVALS.forEach(f => [year, year + 1].forEach(y => { const date = festDate(f, y); if (date === null) return; const left = date - day; if (left <= (f.before ?? 2) && left >= -(f.after || 0)) hits.push({ f, left: Math.max(0, left) }); }));
            const today = hits.filter(h => h.left === 0); return today.length ? today : hits.sort((a, b) => a.left - b.left).slice(0, 1);
        }
        function festText({ f, left }) { return left === 0 ? f.greet : left === 1 && f.eve ? f.eve : left === 1 ? `明天是${f.name}` : `再 ${left} 天就是${f.name}`; }
        let festWaiting = null;
        // 讀滿 1 小時出現一次；正日子當天之後每 30 分鐘再出現一次
        function checkFestival(from, to) {
            const now = festivalsNow(), turn = Math.floor((to - 3600) / 1800);
            if (now.length && to >= 3600 && turn > Math.floor((from - 3600) / 1800) && (now[0].left === 0 || from < 3600)) festWaiting = now[Math.max(0, turn) % now.length];
            if (!festWaiting || document.hidden || isPaused) return; // 看不到的時候先等著，回來再演
            const hit = festWaiting, state = rewardState(); festWaiting = null;
            state.fest = state.fest || {}; state.fest[hit.f.id] = (state.fest[hit.f.id] || 0) + 1; saveRewards();
            setTimeout(() => { playFestival(hit.f); showTextToast(`${hit.f.icon} ${festText(hit)}`, 6000); }, 1500);
        }
        // 螢火蟲從四周飛來，排成節日的圖案，停一會兒再散開
        function playFestival(f) {
            const layer = document.getElementById('hidden-layer'), card = document.querySelector('.main-cards').getBoundingClientRect();
            const gaps = [[0, 0, card.left, innerHeight], [card.right, 0, innerWidth - card.right, innerHeight], [0, card.bottom, innerWidth, innerHeight - card.bottom], [0, 0, innerWidth, card.top]]; // 直式手機優先放下方，不會被上面的提示蓋到
            const [gx, gy, gw, gh] = gaps.reduce((a, b) => Math.min(b[2], b[3]) > Math.min(a[2], a[3]) + 4 ? b : a), size = Math.max(96, Math.min(230, Math.min(gw, gh) * 0.72));
            const left = Math.max(12, Math.min(innerWidth - size - 12, gx + gw / 2 - size / 2)), top = Math.max(12, Math.min(innerHeight - size - 12, gy + gh * 0.5 - size / 2));
            const paths = f.draw.map(([color, d]) => { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); return { color, path, long: path.getTotalLength() }; }), sum = paths.reduce((n, p) => n + p.long, 0), total = isLiteSky ? Math.max(44, Math.min(80, sum / 5.6)) : Math.max(56, Math.min(110, sum / 4.6)); // 圖案越複雜，螢火蟲越多
            paths.forEach(({ color, path, long }) => {
                const count = Math.max(4, Math.round(total * long / sum));
                for (let i = 0; i < count; i++) {
                    const at = path.getPointAtLength(long * (i + 0.5) / count), x = left + at.x / 100 * size, y = top + at.y / 100 * size, fly = document.createElement('div');
                    const away = () => { const a = Math.random() * 6.28, r = size * (0.7 + Math.random() * 0.9); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }, [sx, sy] = away(), [ex, ey] = away(), t = (px, py) => `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`, dim = 0.45 + Math.random() * 0.25;
                    fly.className = 'fest-fly'; fly.style.background = color; fly.style.boxShadow = isLiteSky ? `0 0 5px ${color}` : `0 0 5px ${color}, 0 0 12px ${color}`; layer.appendChild(fly);
                    fly.animate([{ transform: t(sx, sy), opacity: 0, easing: 'ease-out' }, { transform: t((sx + x) / 2 + spread(50), (sy + y) / 2 + spread(50)), opacity: 0.8, offset: 0.1, easing: 'ease-in-out' }, { transform: t(x, y), opacity: 1, offset: 0.24 }, { transform: t(x + spread(3), y + spread(3)), opacity: dim, offset: 0.38 }, { transform: t(x, y), opacity: 1, offset: 0.52 }, { transform: t(x + spread(3), y + spread(3)), opacity: dim, offset: 0.66 }, { transform: t(x, y), opacity: 1, offset: 0.8, easing: 'ease-in' }, { transform: t(ex, ey), opacity: 0 }], { duration: 15000, delay: Math.random() * 900, fill: 'both' }).onfinish = () => fly.remove();
                }
            });
        }
        // 連勝畫面：火焰上方放節日圖案與祝福，飄一點同色的光點；火焰本身的顏色不變
        function paintFestival() {
            const box = document.getElementById('streak-fest'), hit = festivalsNow()[0], overlay = document.getElementById('streak-overlay'); overlay.querySelectorAll('.fest-fall').forEach(i => i.remove());
            box.classList.toggle('show', !!hit); if (!hit) return;
            box.innerHTML = `<svg viewBox="0 0 100 100">${hit.f.draw.map(([color, d]) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 6.5"/>`).join('')}</svg><span>${festText(hit)}</span>`;
            if (!hit.f.quiet) for (let i = 0; i < 12; i++) { const dot = document.createElement('i'); dot.className = 'fest-fall'; dot.style.cssText = `left:${(i + Math.random()) / 12 * 100}%; background:${hit.f.draw[i % hit.f.draw.length][0]}; animation-duration:${(6 + Math.random() * 5).toFixed(1)}s; animation-delay:${(-Math.random() * 9).toFixed(1)}s`; overlay.appendChild(dot); }
        }
        function festivalCard() {
            const met = rewardState().fest || {}, day = rewardDay(), year = new Date(day * 86400000).getUTCFullYear();
            const next = FESTIVALS.flatMap(f => [year, year + 1].map(y => ({ f, date: festDate(f, y) }))).filter(n => n.date !== null && n.date >= day).sort((a, b) => a.date - b.date)[0], when = new Date(next.date * 86400000);
            return `<div class="set-label">節日螢火蟲<span style="font-weight:400; color:#777; letter-spacing:0;">　${FESTIVALS.filter(f => met[f.id]).length} / ${FESTIVALS.length}</span></div><p class="rw-intro">節日前兩天到當天，讀滿 1 小時就會來。下一個：${next.f.name}（${when.getUTCMonth() + 1}/${when.getUTCDate()}）</p><div class="fest-row">${FESTIVALS.filter(f => met[f.id]).map(f => `<button class="fest-chip" data-rw="fest" data-id="${f.id}" title="重播">${f.icon} ${f.name}</button>`).join('')}</div>`;
        }
        function replayFestival(id) {
            document.getElementById('drawer').classList.remove('open'); toggleRewardsView(false); document.body.classList.add('fest-show');
            playFestival(FESTIVALS.find(f => f.id === id)); setTimeout(() => document.body.classList.remove('fest-show'), 16500);
        }

        // ===== 換季彩蛋：春分、夏至、秋分、冬至，只在當天出現 =====
        // 日期用台灣時間的節氣，2026～2045 逐年核對過；一天從早上 6 點算起
        const SEASONS = [
            { id: 'spring', name: '春分', icon: '🌱', note: '春分，草悄悄長出來了', on: (y) => y % 4 === 3 ? 321 : 320 },
            { id: 'summer', name: '夏至', icon: '🌿', note: '夏至，一年裡白天最長的一天', on: () => 621 },
            { id: 'autumn', name: '秋分', icon: '🍁', note: '秋分，葉子開始紅了', on: (y) => y % 4 === 0 || (y > 2040 && y % 4 === 1) ? 922 : 923 },
            { id: 'winter', name: '冬至', icon: '❄️', note: '冬至，下雪了', on: lunarDay(5) }
        ];
        const SEASON_FULL = 90 * 60; // 今天讀滿 90 分鐘，卡片上就積滿
        let seasonOn = null, seasonDrawn = '', seasonPreview = null;
        function seasonOf(day = rewardDay()) { const year = new Date(day * 86400000).getUTCFullYear(); return SEASONS.find(x => festDate(x, year) === day) || null; }
        // 固定種子的亂數：每次重畫，草和葉子都長在同一個位置
        function seeded(n) { return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
        const ease01 = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };

        // 楓葉：七個尖角，中心在 (0,0)，葉尖朝上，半徑 1
        const MAPLE = (() => {
            const tips = [[-128, 0.5], [-84, 0.8], [-41, 0.95], [0, 1.08], [41, 0.95], [84, 0.8], [128, 0.5]], at = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r], path = new Path2D();
            path.moveTo(0, 0.16);
            tips.forEach(([deg, r], i) => {
                const wide = 15, [x, y] = at(deg, r), [ax, ay] = at(deg - wide, r * 0.62), [bx, by] = at(deg + wide, r * 0.62), next = tips[i + 1], [nx, ny] = next ? at((deg + next[0]) / 2, 0.3) : [0, 0.16];
                path.quadraticCurveTo(ax, ay, x, y); path.quadraticCurveTo(bx, by, nx, ny);
            });
            path.closePath(); return { path, tips, at };
        })();
        function drawMaple(ctx, size, [light, dark]) {
            const fill = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1.05); fill.addColorStop(0, light); fill.addColorStop(1, dark);
            ctx.save(); ctx.scale(size, size); ctx.fillStyle = fill; ctx.fill(MAPLE.path); ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(255,214,160,0.28)'; ctx.lineWidth = 0.028; ctx.beginPath(); MAPLE.tips.forEach(([deg, r]) => { ctx.moveTo(0, 0); ctx.lineTo(...MAPLE.at(deg, r * 0.78)); }); ctx.stroke();
            ctx.strokeStyle = dark; ctx.lineWidth = 0.055; ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.quadraticCurveTo(0.04, 0.4, 0.16, 0.62); ctx.stroke(); ctx.restore();
        }
        const MAPLE_COLORS = [['#c8592f', '#8c2f20'], ['#d17a35', '#a3441f'], ['#d6a04a', '#a9662a'], ['#a93b2a', '#6e211c'], ['#c96a33', '#7f2c1d']];
        // 一般葉子：葉柄在 (0,0)，往上長，長度 1
        function drawLeaf(ctx, size, [light, dark], wide = 0.36) {
            const fill = ctx.createLinearGradient(-wide, 0, wide, 0); fill.addColorStop(0, light); fill.addColorStop(0.5, light); fill.addColorStop(0.52, dark); fill.addColorStop(1, dark);
            ctx.save(); ctx.scale(size, size); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-wide * 1.5, -0.12, -wide * 1.05, -0.68, 0, -1); ctx.bezierCurveTo(wide * 1.05, -0.68, wide * 1.5, -0.12, 0, 0); ctx.fill(); ctx.restore();
        }
        const VINE_COLORS = [['#7d9c5a', '#5c7d45'], ['#69884c', '#4a6a3a'], ['#8fab67', '#6b8a4e']];
        function drawPetal(ctx, size, color) { ctx.save(); ctx.scale(size, size); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-0.62, -0.3, -0.42, -0.95, -0.1, -1); ctx.lineTo(0, -0.88); ctx.lineTo(0.1, -1); ctx.bezierCurveTo(0.42, -0.95, 0.62, -0.3, 0, 0); ctx.fill(); ctx.restore(); }

        // 卡片頂端：u 是卡片寬的 1%，edge(x) 是圓角卡片上緣的高度，g 是 0～1 的累積程度
        const LEDGE = {
            spring([back, front], u, edge, g, rnd) {
                for (let i = 0; i < 110; i++) {
                    const near = i % 5 > 1, ctx = near ? front : back, x = 3 + rnd() * 94, clump = 0.55 + 0.45 * Math.sin(x * 0.17 + rnd() * 0.7) * Math.sin(x * 0.06 + 1), tall = (near ? 2.4 + rnd() * 3.4 : 3.2 + rnd() * 4.2) * (0.6 + clump * 0.6), lean = (rnd() - 0.5) * 5.5, tone = rnd(), start = rnd() * 0.55, k = ease01((g - start) / 0.45), w = (0.42 + rnd() * 0.4) * (0.6 + k * 0.4);
                    if (k <= 0) continue;
                    const y = edge(x) + 0.5, h = tall * k, tipX = x + lean * k, tipY = y - h, fill = ctx.createLinearGradient(0, y * u, 0, tipY * u);
                    fill.addColorStop(0, near ? '#35502f' : '#24381f'); fill.addColorStop(1, near ? (tone > 0.6 ? '#a3bd72' : '#83a75c') : '#56773f');
                    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo((x - w) * u, y * u); ctx.quadraticCurveTo((x - w * 0.7 + lean * 0.12) * u, (y - h * 0.6) * u, tipX * u, tipY * u); ctx.quadraticCurveTo((x + w * 0.8 + lean * 0.22) * u, (y - h * 0.5) * u, (x + w) * u, y * u); ctx.fill();
                }
                for (let i = 0; i < 4; i++) { // 小花最後才開
                    const x = 8 + (i + 0.15 + rnd() * 0.7) * 21, tall = 4.5 + rnd() * 3, lean = (rnd() - 0.5) * 3, size = 1.25 + rnd() * 0.65, pink = rnd() > 0.55, turn = rnd() * 6, start = 0.45 + rnd() * 0.35, k = ease01((g - start) / 0.2), y = edge(x), fx = x + lean, fy = y - tall * k;
                    if (k <= 0) continue;
                    front.strokeStyle = '#6d8f4e'; front.lineWidth = 0.38 * u; front.beginPath(); front.moveTo(x * u, y * u); front.quadraticCurveTo(x * u, (y - tall * k * 0.6) * u, fx * u, fy * u); front.stroke();
                    front.save(); front.translate(fx * u, fy * u); front.scale(1, 0.82); front.rotate(turn); for (let p = 0; p < 5; p++) { front.rotate(Math.PI * 0.4); drawPetal(front, size * k * u, pink ? '#dcb0b6' : '#dfdccf'); } front.fillStyle = '#cfa651'; front.beginPath(); front.arc(0, 0, size * 0.27 * k * u, 0, 7); front.fill(); front.restore();
                }
            },
            summer([back, front], u, edge, g, rnd, flip) {
                const X = (x) => (flip ? 100 - x : x) * u, sag = (x) => edge(x) - 0.4 + Math.sin(x * 0.19 + (flip ? 2 : 0)) * 0.9, reach = 2 + 96 * ease01(g / 0.7), leaves = [];
                const line = (ctx, pts, w) => { ctx.strokeStyle = '#4f6b3a'; ctx.lineWidth = w * u; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), y * u) : ctx.moveTo(X(x), y * u)); ctx.stroke(); };
                const main = []; for (let x = 2; x <= reach; x += 1.5) main.push([x, sag(x)]);
                if (g > 0.01) line(front, main, 0.62);
                for (let x = 3; x < 98; x += 2.5 + rnd() * 1.8) leaves.push({ ctx: rnd() > 0.35 ? front : back, x, y: sag(x), a: (rnd() - 0.5) * 2.6, size: 3 + rnd() * 2.2, c: VINE_COLORS[Math.floor(rnd() * 3)], at: x / 98 * 0.7 });
                [[4, 16], [16, 8], [30, 11], [66, 7], [86, 11]].forEach(([x, long], n) => { // 垂下來的細藤，兩側長、中間短，不會壓到數字
                    const born = x / 98 * 0.7, k = ease01((g - born) / 0.4), bend = (rnd() - 0.5) * 3, pts = [], swing = (t) => x + Math.sin(t * 3.4 + n) * 1.2 * t + bend * t;
                    for (let t = 0; t <= 1.001; t += 0.05) if (t <= k) pts.push([swing(t), sag(x) + long * t]);
                    if (pts.length > 1) line(front, pts, 0.36);
                    for (let t = 0.14, side = 1; t <= 1; t += 2.5 / long, side = -side) leaves.push({ ctx: front, x: swing(t), y: sag(x) + long * t, a: Math.PI - side * (0.75 + rnd() * 0.35), size: (3.9 + rnd() * 0.8) * (1.1 - t * 0.5), c: VINE_COLORS[Math.floor(rnd() * 3)], at: born + 0.4 * t });
                });
                leaves.forEach(l => { const k = ease01((g - l.at) / 0.12); if (k <= 0) return; l.ctx.save(); l.ctx.translate(X(l.x), l.y * u); l.ctx.rotate(flip ? -l.a : l.a); drawLeaf(l.ctx, l.size * k * u, l.c); l.ctx.restore(); });
                [[10, 0.5], [37, 0.4], [80, -0.4]].forEach(([x, dy], i) => { // 牽牛花
                    const size = 2.6 + rnd() * 0.8, k = ease01((g - 0.62 - i * 0.1) / 0.14); if (k <= 0) return;
                    front.save(); front.translate(X(x), (sag(x) + dy) * u); front.scale(size * k * u, size * k * u * 0.9); front.rotate(rnd() * 6);
                    const fill = front.createRadialGradient(0, 0, 0.08, 0, 0, 1); fill.addColorStop(0, '#f1ecd9'); fill.addColorStop(0.3, '#b9b6dc'); fill.addColorStop(0.75, '#7477b8'); fill.addColorStop(1, '#5d60a3');
                    front.fillStyle = fill; front.beginPath(); for (let a = 0; a <= 60; a++) { const t = a / 60 * Math.PI * 2, r = 0.95 + 0.05 * Math.cos(t * 5); front.lineTo(Math.cos(t) * r, Math.sin(t) * r); } front.fill();
                    front.strokeStyle = 'rgba(232,230,248,0.5)'; front.lineWidth = 0.09; front.lineCap = 'round'; front.beginPath(); for (let p = 0; p < 5; p++) { const t = p * Math.PI * 0.4; front.moveTo(Math.cos(t) * 0.25, Math.sin(t) * 0.25); front.lineTo(Math.cos(t) * 0.86, Math.sin(t) * 0.86); } front.stroke(); front.restore();
                });
            },
            autumn([back, front], u, edge, g, rnd) {
                const total = 18;
                for (let i = 0; i < total; i++) { // 先鋪一層，再疊第二層
                    const upper = i >= 13, x = upper ? 12 + rnd() * 76 : 5 + ((i * 5) % 13 + rnd()) * 6.9, size = 3.9 + rnd() * 2.3, turn = rnd() * 6.28, flat = 0.5 + rnd() * 0.3, tilt = (rnd() - 0.5) * 0.7, color = MAPLE_COLORS[Math.floor(rnd() * 5)], k = ease01((g - i / total * 0.94) / 0.05);
                    if (k <= 0) continue;
                    const ctx = upper || i % 3 ? front : back, y = edge(x) - size * flat * 0.5 - (upper ? 2 + rnd() * 1.6 : 0) - (1 - k) * 9;
                    ctx.save(); ctx.globalAlpha = k; ctx.translate(x * u, y * u); ctx.rotate(tilt); ctx.scale(1, flat); ctx.rotate(turn); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 1.2 * u; ctx.shadowOffsetY = 0.5 * u; drawMaple(ctx, size * u, color); ctx.restore();
                }
            },
            winter([, ctx], u, edge, g, rnd) {
                const p = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6], wave = (x) => 0.74 + 0.12 * Math.sin(x * 0.07 + p[0]) + 0.07 * Math.sin(x * 0.15 + p[1]) + 0.03 * Math.sin(x * 0.37 + p[2]), side = (x) => ease01(Math.min(x, 100 - x) / 13), thick = Math.min(1, g * 2.2);
                const deep = ease01(g * 1.05) * 4, top = (x) => edge(x) - deep * wave(x) * (0.12 + 0.88 * side(x)), low = (x) => edge(x) + thick * (0.3 + side(x) * (0.45 + 0.3 * Math.sin(x * 0.33 + p[3]) + 0.22 * Math.sin(x * 0.71 + p[1]) + 0.1 * Math.sin(x * 1.7 + p[2])));
                if (g > 0.03) {
                    const body = new Path2D(); for (let x = 0.8; x <= 99.2; x += 0.3) body.lineTo(x * u, top(x) * u); for (let x = 99.2; x >= 0.8; x -= 0.3) body.lineTo(x * u, low(x) * u); body.closePath();
                    const fill = ctx.createLinearGradient(0, -deep * 0.9 * u, 0, 1.6 * u); fill.addColorStop(0, '#d9e1ec'); fill.addColorStop(0.4, '#b4c1d3'); fill.addColorStop(0.8, '#8595ad'); fill.addColorStop(1, '#5f6e86');
                    ctx.save(); ctx.globalAlpha = Math.min(1, g * 6); ctx.fillStyle = fill; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 1.4 * u; ctx.shadowOffsetY = 0.7 * u; ctx.fill(body); ctx.shadowColor = 'rgba(205,220,240,0.55)'; ctx.shadowBlur = 0.9 * u; ctx.shadowOffsetY = 0; ctx.fill(body);
                    ctx.clip(body); // 雪的顆粒：越靠上越亮，讓表面鬆鬆的
                    for (let i = 0; i < 900; i++) { const x = 1 + rnd() * 98, d = rnd() ** 1.6, t = top(x), y = t + (low(x) - t) * d, r = 0.12 + rnd() * 0.3; ctx.fillStyle = rnd() > 0.34 ? `rgba(246,249,253,${(0.42 * (1 - d) + 0.06).toFixed(2)})` : `rgba(92,110,138,${(0.1 + d * 0.16).toFixed(2)})`; ctx.beginPath(); ctx.arc(x * u, y * u, r * u, 0, 7); ctx.fill(); }
                    ctx.restore();
                }
                for (let i = 0; i < 260; i++) { // 表面的雪粒：一開始只有零星幾顆，之後讓邊緣不會太平滑
                    const x = 1.5 + rnd() * 97, r = 0.09 + rnd() * 0.17, up = rnd() * 0.28, light = 0.35 + rnd() * 0.5; if (g < i / 260 * 0.3 + 0.004) continue;
                    ctx.fillStyle = `rgba(228,236,247,${light.toFixed(2)})`; ctx.beginPath(); ctx.arc(x * u, (top(x) - up) * u, r * u, 0, 7); ctx.fill();
                }
            }
        };
        function paintLedges(season, g) {
            const unit = document.getElementById('minutes'), wide = unit.offsetWidth; if (!wide) return;
            const key = [season.id, Math.round(g * 240), wide, innerHeight].join(); if (key === seasonDrawn) return; seasonDrawn = key;
            const u = wide / 100, scale = Math.min(2, window.devicePixelRatio || 1), radius = (parseFloat(getComputedStyle(unit).borderTopLeftRadius) || 0) / u, up = 17, down = 30, side = 8;
            const edge = (x) => { const near = Math.min(x, 100 - x); return near >= radius ? 0 : radius - Math.sqrt(Math.max(0, radius * radius - (radius - Math.max(0, near)) ** 2)); };
            [0, 1].forEach(n => {
                let box = document.getElementById('season-ledge-' + n);
                if (!box) { box = document.createElement('div'); box.id = 'season-ledge-' + n; box.className = 'season-ledge'; box.style[n ? 'right' : 'left'] = 0; box.innerHTML = '<canvas></canvas><canvas></canvas>'; document.querySelector('.main-cards').appendChild(box); }
                box.classList.toggle('sway', season.id === 'spring');
                const pens = [...box.children].map(c => { c.width = Math.round((100 + side * 2) * u * scale); c.height = Math.round((up + down) * u * scale); c.style.cssText = `left:${-side * u}px; top:${-up * u}px; width:${(100 + side * 2) * u}px; height:${(up + down) * u}px; --root:${up * u}px`; const pen = c.getContext('2d'); pen.setTransform(scale, 0, 0, scale, side * u * scale, up * u * scale); return pen; });
                LEDGE[season.id](pens, u, edge, g, seeded(n * 977 + 31), n === 1);
            });
        }
        function clearSeason() { document.querySelectorAll('.season-ledge').forEach(i => i.remove()); document.querySelectorAll('.season-air').forEach(i => { i.classList.remove('show'); setTimeout(() => i.remove(), 2600); }); seasonOn = null; seasonDrawn = ''; }
        // 只是提醒今天是什麼日子，不能搶走注意力：花瓣和葉子同時大約 2 片、雪約 10 點，busy 是每一輪裡真正在飄的時間比例
        // 飄落物只動 transform，由顯示晶片合成，不會每格重畫
        function startAir(season) {
            const layer = document.createElement('div'); layer.className = 'season-air'; document.body.appendChild(layer); requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('show')));
            const kind = season.id, count = { spring: 4, summer: 3, autumn: 4, winter: 14 }[kind], busy = kind === 'winter' ? 0.7 : 0.45, rand = (a, b) => a + Math.random() * (b - a);
            if (kind === 'summer') [[12, 15, 14], [58, 18, 17]].forEach(([left, width, sec]) => { const beam = document.createElement('div'); beam.className = 'beam'; beam.style.cssText = `left:${left}%; width:${width}vmax`; layer.appendChild(beam); beam.animate([{ opacity: 0.3 }, { opacity: 0.7 }], { duration: sec * 1000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }); });
            for (let i = 0; i < count; i++) {
                const outer = document.createElement('i'), x = ((i * 5) % count + Math.random()) / count * 104 - 2; let inner, size, sec, turn;
                if (kind === 'winter') { size = i % 6 === 0 ? rand(9, 13) : rand(3.5, 7); inner = document.createElement('span'); inner.className = 'flake'; inner.style.cssText = `width:${size}px; height:${size}px; opacity:${i % 6 === 0 ? 0.25 : rand(0.35, 0.7)}`; sec = rand(13, 24); turn = ['', '']; }
                else {
                    size = { spring: rand(8, 12), summer: rand(11, 15), autumn: rand(17, 27) }[kind]; inner = document.createElement('canvas'); inner.width = inner.height = Math.round(size * 2.4); inner.style.cssText = `width:${size}px; height:${size}px; opacity:${rand(0.5, 0.75)}`;
                    const pen = inner.getContext('2d'); pen.translate(inner.width / 2, inner.width * (kind === 'autumn' ? 0.54 : 0.98));
                    if (kind === 'spring') drawPetal(pen, inner.width * 0.94, i % 3 ? '#d9adb4' : '#e4d3cf'); else if (kind === 'summer') drawLeaf(pen, inner.width * 0.94, VINE_COLORS[i % 3], 0.3); else drawMaple(pen, inner.width * 0.45, MAPLE_COLORS[i % 5]);
                    const a = rand(0, 360), b = a + rand(90, 200) * (i % 2 ? 1 : -1), c = rand(20, 65); sec = kind === 'autumn' ? rand(13, 21) : rand(15, 25); turn = [` rotate(${a}deg) rotateX(${c}deg)`, ` rotate(${b}deg) rotateX(${-c * 0.6}deg)`];
                }
                outer.appendChild(inner); layer.appendChild(outer);
                const drift = rand(-6, 10), sway = kind === 'winter' ? rand(8, 22) : rand(22, 48);
                outer.animate([{ transform: `translate(${x}vw, -5vh)` }, { transform: `translate(${x + drift}vw, 105vh)`, offset: busy }, { transform: `translate(${x + drift}vw, 105vh)` }], { duration: sec * 1000 / busy, iterations: Infinity }).currentTime = (i + Math.random()) / count * sec * 1000 / busy; // 錯開，不會一次掉一堆
                inner.animate([{ transform: `translateX(${-sway}px)${turn[0]}` }, { transform: `translateX(${sway}px)${turn[1]}` }], { duration: rand(3200, 5600), direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }).currentTime = Math.random() * 5000;
            }
        }
        function syncSeason() {
            const season = seasonPreview ? seasonPreview.season : seasonOf();
            if (seasonOn && (!season || season.id !== seasonOn)) clearSeason();
            if (!season || document.hidden) return;
            if (!seasonOn) { seasonOn = season.id; startAir(season); }
            paintLedges(season, seasonPreview ? Math.min(1, (Date.now() - seasonPreview.from) / 11000) : Math.min(1, totalDailySecondsGlobal / SEASON_FULL));
            if (seasonPreview || isTourOpen() || isStreakOpen()) return;
            const state = rewardState(); state.season = state.season || {}; if (state.season[season.id] === rewardDay()) return;
            state.season[season.id] = rewardDay(); saveRewards(); setTimeout(() => showTextToast(`${season.icon} ${season.note}`, 6000), 2500);
        }
        function seasonCard() {
            const met = rewardState().season || {}, day = rewardDay(), year = new Date(day * 86400000).getUTCFullYear(), seen = SEASONS.filter(x => met[x.id]);
            const next = SEASONS.flatMap(x => [year, year + 1].map(y => ({ x, date: festDate(x, y) }))).filter(n => n.date !== null && n.date >= day).sort((a, b) => a.date - b.date)[0], when = new Date(next.date * 86400000);
            return `<div class="set-label">四季<span style="font-weight:400; color:#777; letter-spacing:0;">　${seen.length} / ${SEASONS.length}</span></div><p class="rw-intro">只在換季的那一天出現，讀得越久越明顯。下一個：${next.x.name}（${when.getUTCMonth() + 1}/${when.getUTCDate()}）</p><div class="fest-row">${seen.map(x => `<button class="fest-chip" data-rw="season" data-id="${x.id}" title="重播">${x.icon} ${x.name}</button>`).join('')}</div>`;
        }
        function replaySeason(id) {
            document.getElementById('drawer').classList.remove('open'); toggleRewardsView(false); if (seasonPreview) clearInterval(seasonPreview.timer); clearSeason();
            const mine = seasonPreview = { season: SEASONS.find(x => x.id === id), from: Date.now() }; mine.timer = setInterval(() => { syncSeason(); if (Date.now() - mine.from > 20000) { clearInterval(mine.timer); seasonPreview = null; syncSeason(); } }, 100);
        }

        // ===== 新手導覽 =====
        // 直接把對應的面板打開，用亮框指給人看。at：要框起來的元素；open：要先打開什麼
        const TOUR = [
            { title: '歡迎來到你的專注夜空', text: '讀得越久，夜空越熱鬧。花一分鐘認識一下？' },
            { title: '從右下角開始', open: 'panel', at: ['#mode-panel'], text: '選「正計時」就會開始；選「倒數」先挑時間，再點畫面開始。音樂也在這裡選，不開音樂就不會影響其他 App。' },
            { title: '點一下時鐘就暫停', at: ['.main-cards'], text: '再點一下繼續，電腦可以按空白鍵。暫停後右下角會出現「重置」，讀過的時間都會留著。' },
            { title: '夜空會跟著你長大', text: '<div class="tour-sky"><div><i>✨</i><b>30</b>流螢</div><div><i>🔵</i><b>60</b>稀有<br>螢火蟲</div><div><i>🌌</i><b>90</b>星空與<br>織星座</div><div><i>🌠</i><b>155</b>流星雨</div><div><i>🐋</i><b>240</b>星鯨</div></div>數字是今天累積的分鐘數，每天早上 6 點重新開始。' },
            { title: '左上角：任務', open: 'records', at: ['#subject-list > *'], text: '把時間記在不同科目上。點科目就能切換，長按可以拖曳排序，最下面可以新增。' },
            { title: '每天 1 小時，火焰不熄', open: 'records', at: ['.reward-head'], text: '當天滿 1 小時，連勝就多 1 天。點這個火焰可以重看動畫，每 10 天還有一份獎勵。' },
            { title: '讀書換獎勵', open: 'rewards', at: ['#rewards-body .rw-tabs'], text: '專注時遇見的螢火蟲和流星，可以換飲料、電影，或 App 裡的小東西。' },
            { title: '依習慣調整', open: 'settings', at: ['.set-chips', '.remind-row'], text: '手機會卡就打開「簡化星空」。怕忘記的話，可以設定每天幾點提醒你。' },
            { title: '備份到自己的帳號', open: 'settings', at: ['#cloud-row', '#sync-note'], text: '登入你自己的 Google 帳號，資料會存進你的雲端硬碟。換手機或電腦時，先備份，再到另一台還原。' },
            { title: '右上角：控制台', open: 'right', at: ['#theme-drawer .ctl-card'], text: '調整音量和特效音，看你的收藏。當天讀滿 240 分鐘，還能自己搭配夜空和背光。' },
            { title: '其他的，留給你發現', text: '有些東西只在專注時悄悄出現，圖鑑裡只留下影子。<br>節日快到的時候，記得來坐滿一小時。換季的那一天，也回來看看。<br>一口氣走到底的人，和離開後又回來的人，遇見的也不一樣。<p style="margin-top:10px; font-size:12px; color:#857d70;">想再看一次：左上角 → 設定 → 重看導覽</p>' }
        ];
        let tourStep = -1, tourTimer;
        function isTourOpen() { return tourStep >= 0; }
        function startTour() { closeStreak(); document.getElementById('tour').classList.add('show'); clearInterval(tourTimer); tourTimer = setInterval(placeTour, 120); showTourStep(0); }
        function endTour() {
            tourStep = -1; clearInterval(tourTimer); localStorage.setItem('zenTour', 'done'); document.getElementById('tour').classList.remove('show');
            toggleModePanel(false); document.getElementById('drawer').classList.remove('open'); document.getElementById('theme-drawer').classList.remove('open');
        }
        function showTourStep(index) {
            if (index >= TOUR.length) { endTour(); return; }
            tourStep = Math.max(0, index); const step = TOUR[tourStep], last = tourStep === TOUR.length - 1, left = document.getElementById('drawer'), onLeft = ['records', 'rewards', 'settings'].includes(step.open);
            toggleModePanel(step.open === 'panel'); document.getElementById('theme-drawer').classList.toggle('open', step.open === 'right');
            if (onLeft) { if (!left.classList.contains('open')) resetDrawer(); left.classList.add('no-slide'); showDrawerView(step.open); void left.offsetWidth; left.classList.remove('no-slide'); } left.classList.toggle('open', onLeft);
            document.getElementById('tour-card').innerHTML = `<h4>${step.title}</h4><div>${step.text}</div><div class="tour-foot"><span>${tourStep + 1} / ${TOUR.length}</span>${last ? '' : '<button data-tour="end">跳過</button>'}${tourStep ? '<button data-tour="back">上一步</button>' : ''}<button class="main" data-tour="next">${last ? '開始專注' : tourStep ? '下一步' : '開始導覽'}</button></div>`;
            const target = step.at && document.querySelector(step.at[0]), view = target && target.closest('.drawer-view');
            if (view) view.scrollTop += target.getBoundingClientRect().top - innerHeight * 0.3; // 只上下捲，側欄還在滑動時才不會被推歪
            placeTour();
        }
        // 面板滑出來需要一點時間，所以開著的時候持續對準
        function placeTour() {
            if (!isTourOpen()) return;
            const step = TOUR[tourStep], spot = document.getElementById('tour-spot'), card = document.getElementById('tour-card'), w = card.offsetWidth, h = card.offsetHeight, gap = 14;
            const boxes = (step.at || []).map(q => document.querySelector(q).getBoundingClientRect());
            spot.classList.toggle('none', !boxes.length);
            let x = (innerWidth - w) / 2, y = (innerHeight - h) / 2;
            if (!boxes.length) spot.style.cssText = `left:${innerWidth / 2}px; top:${innerHeight / 2}px; width:0; height:0;`;
            else {
                const l = Math.max(4, Math.min(...boxes.map(b => b.left)) - 8), t = Math.max(4, Math.min(...boxes.map(b => b.top)) - 8), r = Math.min(innerWidth - 4, Math.max(...boxes.map(b => b.right)) + 8), b = Math.min(innerHeight - 4, Math.max(...boxes.map(b => b.bottom)) + 8);
                spot.style.cssText = `left:${l}px; top:${t}px; width:${r - l}px; height:${b - t}px;`;
                const fitX = Math.max(16, Math.min(innerWidth - w - 16, (l + r - w) / 2)), fitY = Math.max(16, Math.min(innerHeight - h - 16, (t + b - h) / 2));
                if (innerHeight - b > h + gap + 10) [x, y] = [fitX, b + gap];
                else if (t > h + gap + 10) [x, y] = [fitX, t - h - gap];
                else if (innerWidth - r > w + gap + 10) [x, y] = [r + gap, fitY];
                else if (l > w + gap + 10) [x, y] = [l - w - gap, fitY];
                else [x, y] = [fitX, innerHeight - h - 16]; // 放不下就貼著底部
            }
            card.style.left = `${Math.round(x)}px`; card.style.top = `${Math.round(y)}px`;
        }
        document.getElementById('tour').addEventListener('click', (e) => {
            e.stopPropagation(); const btn = e.target.closest('[data-tour]'); if (!btn) return;
            if (btn.dataset.tour === 'end') endTour(); else showTourStep(tourStep + (btn.dataset.tour === 'back' ? -1 : 1));
        });
        window.addEventListener('keydown', (e) => { // 導覽時鍵盤只控制導覽，不會誤觸計時
            if (!isTourOpen()) return;
            e.stopImmediatePropagation();
            if (e.code === 'Escape') endTour(); else if (['ArrowRight', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) showTourStep(tourStep + 1); } else if (e.code === 'ArrowLeft') showTourStep(tourStep - 1);
        }, true);
        if (isFirstVisit) setTimeout(startTour, 900);

        // ===== 每日連勝提醒 =====
        // 網頁開著（或還留在背景）時準時跳通知；完全關掉後網頁無法自己定時，所以另外提供加到手機日曆
        const reminder = { on: false, time: '20:00', remindedDay: 0, ...JSON.parse(localStorage.getItem('zenReminder') || '{}') };
        let reminderWorker = null;
        const doneToday = () => (rewardState().focus[rewardDay()] || 0) >= STREAK_GOAL;
        const sinceSix = (h, m) => (h * 60 + m - 360 + 1440) % 1440; // 一天從早上 6 點開始算，半夜的時間排在最後
        function saveReminder() {
            localStorage.setItem('zenReminder', JSON.stringify(reminder)); if (!window.caches) return;
            caches.open('zen-reminder').then(c => c.put('./reminder-state', new Response(JSON.stringify({ ...reminder, doneDay: doneToday() ? rewardDay() : 0 })))).catch(() => {}); // 給背景程式看的副本
        }
        async function startReminderWorker() {
            if (!navigator.serviceWorker) return;
            try {
                await navigator.serviceWorker.register('reminder-sw.js'); reminderWorker = await navigator.serviceWorker.ready;
                if (reminderWorker.periodicSync) await reminderWorker.periodicSync.register('streak-reminder', { minInterval: 12 * 3600 * 1000 });
            } catch (e) {} // 背景補救只有安裝到桌面的 Chrome 才有，沒有也不影響
        }
        function notifyReminder() {
            const title = '🔥 今天還沒打卡', left = Math.ceil((STREAK_GOAL - (rewardState().focus[rewardDay()] || 0)) / 60), options = { body: `再專注 ${left} 分鐘，就是連勝第 ${getStreak() + 1} 天。`, tag: 'streak-reminder' };
            if (!document.hidden) showTextToast(`${title}，再 ${left} 分鐘就好`, 6000);
            if (reminderWorker) reminderWorker.showNotification(title, options).catch(() => {});
            else try { new Notification(title, options).onclick = () => window.focus(); } catch (e) {} // 手機一定要靠 reminder-sw.js
        }
        function checkReminder() {
            if (!reminder.on || reminder.remindedDay === rewardDay()) return;
            const now = new Date(), [h, m] = reminder.time.split(':').map(Number);
            if (sinceSix(now.getHours(), now.getMinutes()) < sinceSix(h, m)) return;
            reminder.remindedDay = rewardDay(); saveReminder();
            if (!doneToday() && isPaused) notifyReminder(); // 已達標，或正在專注，就不打擾
        }
        function syncReminderUI() {
            const btn = document.getElementById('remind-switch'); btn.innerText = reminder.on ? '開' : '關'; btn.classList.toggle('active', reminder.on);
            document.getElementById('remind-time').value = reminder.time;
            document.getElementById('remind-note').innerText = reminder.on ? '當天已滿 1 小時就不會提醒。網頁完全關掉時可能不會跳，想保險請再按「手機日曆」。' : '每天到這個時間，還沒滿 1 小時就提醒你。';
        }
        document.getElementById('remind-switch').addEventListener('click', async (e) => {
            e.currentTarget.blur();
            if (!reminder.on) {
                if (!window.Notification) { showTextToast('這個瀏覽器不支援通知，請改用「手機日曆」', 4000); return; }
                if (await Notification.requestPermission() !== 'granted') { showTextToast('通知被擋住了，請到瀏覽器的網站設定允許通知', 5000); return; }
                startReminderWorker();
            }
            reminder.on = !reminder.on; skipIfPast(); saveReminder(); syncReminderUI(); if (reminder.on) showTextToast(`每天 ${reminder.time} 提醒你`, 3000);
        });
        // 設定當下時間已經過了，就從明天開始，不要馬上跳
        function skipIfPast() { const now = new Date(), [h, m] = reminder.time.split(':').map(Number); reminder.remindedDay = sinceSix(now.getHours(), now.getMinutes()) >= sinceSix(h, m) ? rewardDay() : 0; }
        document.getElementById('remind-time').addEventListener('change', (e) => { if (!e.target.value) { syncReminderUI(); return; } reminder.time = e.target.value; skipIfPast(); saveReminder(); syncReminderUI(); });
        document.getElementById('remind-calendar').addEventListener('click', () => {
            const now = new Date(), [h, m] = reminder.time.split(':').map(Number), start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
            const stamp = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
            const query = new URLSearchParams({ action: 'TEMPLATE', text: '🔥 專注打卡：今天滿 1 小時了嗎？', dates: `${stamp(start)}/${stamp(new Date(+start + 600000))}`, recur: 'RRULE:FREQ=DAILY', details: location.href });
            window.open(`https://calendar.google.com/calendar/render?${query}`, '_blank', 'noopener');
        });
        if (reminder.on && (!window.Notification || Notification.permission !== 'granted')) reminder.on = false; // 換到還沒允許通知的裝置
        syncReminderUI(); if (reminder.on) { startReminderWorker(); saveReminder(); }
        showSyncNote(); if (restoredFromCloud) setTimeout(() => showTextToast('✨ 雲端還原成功！', 3500), 600);
        setInterval(checkReminder, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminder(); });

        // ===== 獎勵兌換 =====
        // 兌換用的數量另外記，收藏紀錄永遠不會被扣。只在專注計時中累積，而且每天每種有上限，掛著網頁不會變多。
        const REWARD_ITEMS = { '螢火蟲': '✨', '星藍螢火蟲': '🔵', '晨金螢火蟲': '🟡', '人造衛星': '🛰️', '星座': '✦', '超亮': '💫', '超長': '☄️', '火流星': '🔥', '綠色': '🟢', '星鯨': '🐋' };
        const REWARD_NAMES = { '超亮': '超亮流星', '超長': '超長流星', '綠色': '綠色流星' };
        const REWARD_TABS = {
            real: ['現實生活', '換到的是一張「券」，獎勵要你自己在生活中兌現。先收著，真的去做的那天再按「使用」。名稱可以按 ✎ 改。', [['easy', '輕鬆換', '一天 1～2 小時'], ['three', '三天挑戰', '不扣收集品'], ['mid', '認真換', '約 2～3 小時的一天'], ['high', '星鯨級', '要好幾個讀到星鯨的日子']]],
            app: ['App 內', '換到的是這個計時器裡的東西，按下去馬上生效。', [['show', '現在就看', '每天各 1 次'], ['help', '小幫手', ''], ['keep', '永久擁有', '']]],
            streak: ['🔥 連勝', '', [...[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(n => [String(n), `連續 ${n} 天`, '']), ['110', '100 天以後', '每 10 天']]],
            hidden: ['❔ 隱藏', '有些東西只在專注時悄悄出現，圖鑑裡沒寫是什麼。點輪廓看線索。', [['found', '圖鑑獎勵', '不扣收集品']]]
        };
        // kind：real 是現實生活的券，app 是計時器裡的東西
        // cost：扣收集品；streak：連續 3 天每天至少幾小時；sum：3 天內累計幾小時；best：最長連勝天數；per：[幾天內, 最多幾次]
        const REWARDS = [
            { id: 'rest', kind: 'real', group: 'easy', icon: '📱', name: '15 分鐘自由時間', desc: '滑手機、發呆都可以。每天 1 次', cost: { '螢火蟲': 200 }, per: [1, 1] },
            { id: 'drink', kind: 'real', group: 'easy', icon: '🧋', name: '買一杯喜歡的飲料', desc: '一週最多 2 次', cost: { '螢火蟲': 360 }, per: [7, 2] },
            { id: 'sleep', kind: 'real', group: 'three', icon: '😴', name: '多睡 30 分鐘', desc: '用在不趕時間的早上', sum: 6, per: [3, 1] },
            { id: 'movie', kind: 'real', group: 'three', icon: '🎞️', name: '看一部電影', desc: '一週最多 1 次', streak: 3, per: [7, 1] },
            { id: 'episode', kind: 'real', group: 'mid', icon: '🎬', name: '看一集影集或玩一局遊戲', desc: '一週最多 2 次', cost: { '星藍螢火蟲': 250 }, per: [7, 2] },
            { id: 'dessert', kind: 'real', group: 'mid', icon: '🍰', name: '吃一份甜點', desc: '一週最多 1 次', cost: { '晨金螢火蟲': 60 }, per: [7, 1] },
            { id: 'stars', kind: 'real', group: 'mid', icon: '🌃', name: '去看一次夜景或散步看星星', desc: '兩週最多 1 次', cost: { '星座': 20 }, per: [14, 1] },
            { id: 'meal', kind: 'real', group: 'high', icon: '🍜', name: '好好吃一頓', desc: '一週最多 1 次', cost: { '星鯨': 2, '火流星': 28 }, per: [7, 1] },
            { id: 'buy', kind: 'real', group: 'high', icon: '🛍️', name: '買一樣想要的小東西', desc: '兩週最多 1 次', cost: { '星鯨': 3, '超亮': 50 }, per: [14, 1] },
            { id: 'half', kind: 'real', group: 'high', icon: '🌤️', name: '放半天假', desc: '兩週最多 1 次', cost: { '星鯨': 4, '綠色': 20 }, per: [14, 1] },

            { id: 'wish', kind: 'app', group: 'show', icon: '🌠', name: '流星雨 30 秒', desc: '夜空立刻下起滿天流星，不計入收藏', cost: { '螢火蟲': 140 }, per: [1, 1], run: () => startShow('meteor-show', plainMeteor, 150) },
            { id: 'glow', kind: 'app', group: 'show', icon: '✨', name: '螢火蟲之夜 30 秒', desc: '滿畫面的螢火蟲，不計入收藏', cost: { '星藍螢火蟲': 60 }, per: [1, 1], run: () => startShow('firefly-show', plainFirefly, 130) },
            { id: 'night', kind: 'app', group: 'show', icon: '✦', name: '星座之夜 30 秒', desc: '滿天星座一起慢慢織好，不計入收藏', cost: { '星座': 10 }, per: [1, 1], run: constellationNight },
            { id: 'luck', kind: 'app', group: 'help', icon: '🌱', name: '幸運值 +5', desc: '加在今天，明天遇見特殊流星的機率會高一點', streak: 1, per: [3, 1], run: () => { luckValue += 5; localStorage.setItem('zenLuckValue', luckValue); return '幸運值 +5'; } },
            { id: 'guard', kind: 'app', group: 'help', icon: '🛡️', name: '守護星', desc: '某天沒讀滿 1 小時會自動用掉，連勝不中斷', cost: { '晨金螢火蟲': 70 }, blocked: () => rewardState().guard >= guardMax() && `已有 ${guardMax()} 顆`, run: () => { giveGuard(); return '守護星已就位'; } },
            { id: 'name', kind: 'app', group: 'keep', icon: '🐋', name: '替星鯨取名字', desc: '牠游過夜空時會帶著名字，之後可再改', cost: { '星鯨': 1 }, once: true, run: renameWhale },
            { id: 'calf', kind: 'app', group: 'keep', icon: '🐳', name: '小鯨魚', desc: '從此跟著星鯨一起游', cost: { '星鯨': 7 }, once: true, run: () => '小鯨魚加入了，下次星鯨出現時就看得到' },

            { id: 't10', kind: 'app', group: '10', icon: '🔵', name: '藍焰 ＋ 守護星', desc: '火焰變成藍色，並送 1 顆守護星', best: 10, run: () => { giveGuard(); return lightFlame(1, '藍焰點燃了'); } },
            { id: 't20', kind: 'app', group: '20', icon: '🎵', name: '翠焰 ＋ 專屬曲「星海」', desc: '「讀書情境」多一首新曲', best: 20, run: () => lightFlame(2, '「星海」已加入讀書情境') },
            { id: 't30', kind: 'app', group: '30', icon: '🌌', name: '紫焰 ＋ 北斗七星', desc: '星空出現時，左上角永久多一個星座', best: 30, run: () => lightFlame(3, '北斗七星升起了') },
            { id: 't40', kind: 'app', group: '40', icon: '🛡️', name: '櫻焰 ＋ 守護星上限 2 顆', desc: '從此可以多存 1 顆，並馬上送 1 顆', best: 40, also: giveGuard, run: () => lightFlame(4, '守護星可以存 2 顆了') },
            { id: 't50', kind: 'app', group: '50', icon: '🎶', name: '霜焰 ＋ 專屬曲「黎明」', desc: '「讀書情境」再多一首新曲', best: 50, run: () => lightFlame(5, '「黎明」已加入讀書情境') },
            { id: 't60', kind: 'app', group: '60', icon: '🐋', name: '金焰 ＋ 金色星鯨', desc: '星鯨游過夜空時永久變成金色', best: 60, run: () => lightFlame(6, '金色星鯨誕生了') },
            { id: 't70', kind: 'real', group: '70', icon: '🍽️', name: '約朋友吃一頓大餐', desc: 'App 內另送「赤蓮」火焰', best: 70, also: () => lightFlame(7, '') },
            { id: 't80', kind: 'app', group: '80', icon: '✴️', name: '極光焰 ＋ 獵戶座', desc: '會變色的火焰，星空右側再多一個星座', best: 80, run: () => lightFlame(8, '獵戶座升起了') },
            { id: 't90', kind: 'real', group: '90', icon: '🏖️', name: '放一整天假', desc: '附 1 顆守護星，放假那天不會斷。App 內另送「星夜焰」', best: 90, also: () => { giveGuard(); lightFlame(9, ''); } },
            { id: 't100', kind: 'real', group: '100', icon: '👑', name: '送自己一份大禮', desc: '挑一個想很久的東西。App 內另送「星鯨之焰」', best: 100, also: () => lightFlame(10, '') },
            { id: 't110', kind: 'real', group: '110', icon: '🎁', name: '自己挑一個獎勵', desc: '100 天以後，每再 10 天領 1 次', best: 110, every: 10 },

            { id: 'found3', kind: 'real', group: 'found', icon: '🔎', name: '半天的自由探索', desc: '去一個一直想去的地方', found: 3, once: true },
            { id: 'found8', kind: 'real', group: 'found', icon: '🗝️', name: '實現一個大願望', desc: '八種隱藏款全部遇見的人才有', found: 8, once: true }
        ];
        REWARDS.forEach(r => { if (r.best && !r.every) r.once = true; });
        function streakGoal(r) { return r.best + (r.every || 0) * (rewardState().used[r.id] || []).length; }
        function guardMax() { return (rewardState().used.t40 || []).length ? 2 : 1; }
        function giveGuard() { rewardState().guard = Math.min(guardMax(), (rewardState().guard || 0) + 1); }
        function lightFlame(index, text) { rewardState().flame = index; return `${text}。點連勝天數看看新火焰`; }
        let rewardTab = 'real';
        const REWARD_DAY = 14400; // 每日目標：讀到星鯨

        function rewardState() {
            if (rewardState.data) return rewardState.data;
            let saved = {}; try { saved = JSON.parse(localStorage.getItem('zenRewards')) || {}; } catch (e) {}
            const isNew = !saved.focus;
            rewardState.data = { items: {}, today: { day: 0, items: {} }, focus: {}, used: {}, vouchers: {}, names: {}, guard: 0, whaleName: '', ...saved };
            if (isNew) rewardState.data.focus[rewardDay()] = subjects.reduce((sum, s) => sum + s.totalSeconds, 0); // 今天已經讀的時間也算進三天挑戰
            return rewardState.data;
        }
        function saveRewards() { localStorage.setItem('zenRewards', JSON.stringify(rewardState())); }
        // 和每日結算一樣，早上 6 點換日
        function rewardDay() { const d = new Date(Date.now() - 6 * 3600 * 1000); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }

        // 今日專注從第 from 秒到第 to 秒，平均會遇到多少。數字與螢火蟲、流星程式裡的機率一致
        function expectedItems(from, to, rate = 750, todayLuck = 0, luckYesterday = 0) {
            const span = (a, b = Infinity) => Math.max(0, Math.min(to, b) - Math.max(from, a));
            const special = span(THRESHOLD_SHOOTING) / Math.max(1, 3600 / rate - Math.min(todayLuck, LUCK_CAP) * 0.02) * (7.5 + luckYesterday * 0.07) / 100;
            return {
                '螢火蟲': span(THRESHOLD_FIREFLIES, 3600) * 0.08 + span(3600) * 0.95 * 0.1, '星藍螢火蟲': span(3600) * 0.04, '晨金螢火蟲': span(3600) * 0.01,
                '人造衛星': span(THRESHOLD_STARS) / 600, '超亮': special * 20 / 60, '超長': special * 20 / 60, '火流星': special * 15 / 60, '綠色': special * 5 / 60
            };
        }
        const REWARD_CAPS = expectedItems(0, REWARD_DAY); Object.keys(REWARD_CAPS).forEach(k => { REWARD_CAPS[k] = Math.ceil(REWARD_CAPS[k] * 1.1); }); REWARD_CAPS['星鯨'] = 1; REWARD_CAPS['星座'] = WEAVE_PER_DAY * 3;

        function earnItem(type, count) {
            const state = rewardState(), day = rewardDay();
            if (state.today.day !== day) state.today = { day, items: {} };
            const add = Math.min(count, (REWARD_CAPS[type] || 0) - (state.today.items[type] || 0));
            if (add <= 0) return;
            state.today.items[type] = (state.today.items[type] || 0) + add; state.items[type] = (state.items[type] || 0) + add;
        }
        // 螢幕關著時動畫不會跑，改用同樣的機率補上這段時間該遇到的數量
        function earnUnseen(from, to) {
            const expected = expectedItems(from, to, getMeteorRate(), luckValue, yesterdayLuck);
            for (const type in expected) { const n = Math.floor(expected[type]) + (Math.random() < expected[type] % 1 ? 1 : 0); if (n) earnItem(type, n); }
            saveRewards();
        }
        // 畫面上真的遇到的：原本的生成函式不動，只在外面看它多收了什麼
        function countSpawn(spawn) {
            return function () {
                const before = { ...meteorCollection }; spawn();
                if (isPaused || document.hidden) return;
                let changed = false;
                for (const type in meteorCollection) { const n = meteorCollection[type] - (before[type] || 0); if (n > 0 && type !== '星鯨') { earnItem(type, n); changed = true; } }
                if (changed) saveRewards();
            };
        }
        const plainMeteor = spawnMeteorInstance, plainFirefly = spawnFireflyInstance;
        spawnMeteorInstance = countSpawn(spawnMeteorInstance); spawnFireflyInstance = countSpawn(spawnFireflyInstance); spawnSatellite = countSpawn(spawnSatellite);

        function logFocus(seconds) {
            const state = rewardState(), day = rewardDay(), before = state.focus[day] || 0;
            state.focus[day] = before + seconds;
            if (before < REWARD_DAY && state.focus[day] >= REWARD_DAY) { earnItem('星鯨', 1); rollEvent('whale', 25000); } // 每天第一次讀滿 240 分
            const wasAway = (state.focus[day - 1] || 0) < STREAK_GOAL && Object.keys(state.focus).some(d => d < day - 1 && state.focus[d] >= STREAK_GOAL);
            if (before < STREAK_GOAL && state.focus[day] >= STREAK_GOAL) { if (wasAway) rollEvent('comeback'); saveReminder(); }
            for (const d in state.focus) if (day - d > 14) delete state.focus[d];
            saveRewards();
        }
        function useGuardStar(days) {
            if (!localStorage.getItem('zenRewards')) return false;
            const state = rewardState(); if ((state.guard || 0) < days) return false;
            state.guard -= days; saveRewards(); setTimeout(() => showTextToast('🛡️ 守護星用掉了，連勝沒有中斷', 5000), 3000);
            return true;
        }

        // 每個條件回傳 { label, now, goal, text }
        function rewardNeeds(r) {
            const state = rewardState(), day = rewardDay(), hours = (d) => (state.focus[d] || 0) / 3600;
            if (r.best) return [{ label: '最長連勝', now: Math.min(streakGoal(r), state.bestStreak || 0), goal: streakGoal(r) }];
            if (r.found) return [{ label: '遇見過的隱藏款', now: hiddenFound(), goal: r.found }];
            if (r.cost) return Object.entries(r.cost).map(([type, goal]) => ({ label: `${REWARD_ITEMS[type]} ${REWARD_NAMES[type] || type}`, now: state.items[type] || 0, goal }));
            if (r.sum) { const now = Math.floor((hours(day) + hours(day - 1) + hours(day - 2)) * 10) / 10; return [{ label: `3 天內累計 ${r.sum} 小時`, now, goal: r.sum }]; }
            let run = 0; for (let d = hours(day) >= r.streak ? day : day - 1; hours(d) >= r.streak && run < 3; d--) run++;
            return [{ label: `連續 3 天，每天滿 ${r.streak} 小時`, now: run, goal: 3 }];
        }
        // 防通膨：這些日常小獎勵合計每 7 天最多換 5 張，想要哪幾樣自己挑
        const WEEKLY = ['drink', 'sleep', 'movie', 'episode', 'dessert'], WEEKLY_MAX = 5;
        function weeklyUsed() { return WEEKLY.reduce((n, id) => n + (rewardState().used[id] || []).filter(d => rewardDay() - d < 7).length, 0); }
        // 換不了的原因；空字串代表可以換
        function rewardBlock(r) {
            const state = rewardState(), used = state.used[r.id] || [];
            if (r.once && used.length) return r.kind === 'real' ? '已領取' : '已擁有';
            const blocked = r.blocked && r.blocked(); if (blocked) return blocked;
            if (WEEKLY.includes(r.id) && weeklyUsed() >= WEEKLY_MAX) return '本週已滿';
            if (r.per) { const recent = used.filter(d => rewardDay() - d < r.per[0]); if (recent.length >= r.per[1]) return r.per[0] === 1 ? '明天再來' : `${r.per[0] - (rewardDay() - Math.min(...recent))} 天後`; }
            return rewardNeeds(r).every(n => n.now >= n.goal) ? '' : '還不夠';
        }
        function rewardName(r) { return rewardState().names[r.id] || r.name; }

        let rewardConfirm = '', rewardConfirmTimer;
        function redeemReward(id) {
            const r = REWARDS.find(x => x.id === id), state = rewardState();
            if (!r || rewardBlock(r)) return;
            if (rewardConfirm !== id) { // 第一下先確認，避免手滑
                rewardConfirm = id; clearTimeout(rewardConfirmTimer); rewardConfirmTimer = setTimeout(() => { rewardConfirm = ''; renderRewards(); }, 3500);
                renderRewards(); return;
            }
            rewardConfirm = ''; clearTimeout(rewardConfirmTimer);
            const message = r.run ? r.run() : `換到一張券「${rewardName(r)}」，收在「現實生活」最上面`;
            if (message === false) { renderRewards(); return; } // 取消取名，不扣
            for (const type in r.cost || {}) state.items[type] -= r.cost[type];
            state.used[id] = [...(state.used[id] || []), rewardDay()].slice(-6);
            if (r.also) r.also();
            if (r.kind === 'real') state.vouchers[id] = (state.vouchers[id] || 0) + 1;
            saveRewards(); renderDrawer(); renderConstellations(); syncNoiseUI(); if (message) showTextToast(`🎁 ${message}`, 4000);
        }
        function rewardAction(action, id) {
            const r = REWARDS.find(x => x.id === id), state = rewardState();
            if (action === 'tab') { rewardTab = id; renderRewards(); document.getElementById('view-rewards').scrollTop = 0; }
            else if (action === 'flame') { state.flame = +id; saveRewards(); renderRewards(); showStreak(); }
            else if (action === 'clue') { const h = HIDDEN.find(x => x.id === id); if (hiddenState().count[id]) h.show(); showTextToast(hiddenState().count[id] ? `${h.name}：${h.clue}` : `線索：${h.clue}`, 5000); }
            else if (action === 'fest') replayFestival(id);
            else if (action === 'season') replaySeason(id);
            else if (action === 'redeem') redeemReward(id);
            else if (action === 'use' && state.vouchers[id] > 0) { state.vouchers[id]--; saveRewards(); renderRewards(); showTextToast(r ? `${r.icon} 去享受吧：${rewardName(r)}` : '🎁 去享受吧', 4000); }
            else if (action === 'rename' && id === 'name') { if (renameWhale() !== false) { saveRewards(); renderRewards(); } }
            else if (action === 'rename') { const name = prompt('改成你自己想要的獎勵：', rewardName(r)); if (name !== null) { state.names[id] = name.trim().slice(0, 20); saveRewards(); renderRewards(); } }
        }

        function renderRewards() {
            const state = rewardState(); if (getStreak() > (state.bestStreak || 0)) { state.bestStreak = getStreak(); saveRewards(); }
            const ready = REWARDS.filter(r => !rewardBlock(r)).length;
            document.getElementById('hidden-note').innerText = `${hiddenFound()} / ${HIDDEN.length} ›`;
            document.getElementById('reward-entry-note').innerText = ready || '';
            if (!document.getElementById('view-rewards').classList.contains('active')) return;
            const esc = (t) => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
            const oldVouchers = [['s20', '🏖️', '放一整天假'], ['s40', '🍽️', '約朋友吃一頓大餐'], ['s60', '👑', '送自己一份大禮'], ['s70', '🎁', '自己挑一個獎勵']].map(([id, icon, name]) => ({ id, icon, name })); // 上一版領到、還沒用的券
            const vouchers = [...REWARDS, ...oldVouchers].filter(r => state.vouchers[r.id] > 0).map(r => `<div class="rw-item ready"><span class="rw-icon">${r.icon}</span><span class="rw-name">${esc(rewardName(r))} ×${state.vouchers[r.id]}</span><button class="rw-btn" data-rw="use" data-id="${r.id}">使用</button></div>`).join('');
            const card = (r) => {
                const block = rewardBlock(r), owned = r.once && block.startsWith('已');
                const edit = r.kind === 'real' || (r.id === 'name' && owned) ? `<button data-rw="rename" data-id="${r.id}" title="改名" aria-label="改名">✎</button>` : '';
                const title = r.id === 'name' && owned ? `星鯨的名字：${state.whaleName}` : rewardName(r);
                const needs = owned ? '' : `<div class="rw-needs">${rewardNeeds(r).map(n => `<div class="rw-need ${n.now >= n.goal ? 'met' : ''}"><span>${n.label}</span><b>${n.now} / ${n.goal}</b><i style="--p:${Math.min(100, n.now / n.goal * 100)}%"></i></div>`).join('')}</div>`;
                return `<div class="rw-item ${block ? '' : 'ready'}"><span class="rw-icon">${r.icon}</span><div><div class="rw-name">${r.best || r.found ? `<span class="rw-tag ${r.kind}">${r.kind === 'real' ? '現實' : 'App'}</span>` : ''}${esc(title)}${edit}</div><div class="rw-desc">${r.desc}</div></div><button class="rw-btn" data-rw="redeem" data-id="${r.id}" ${block ? 'disabled' : ''}>${block || (rewardConfirm === r.id ? '確定？' : r.best || r.found ? '領取' : '兌換')}</button>${needs}</div>`;
            };
            const hours = [1, 2, 3, 4], expected = hours.map(h => expectedItems(0, h * 3600, getMeteorRate(), 0, yesterdayLuck));
            const rows = Object.keys(REWARD_ITEMS).map(type => `<tr><td>${REWARD_ITEMS[type]} ${REWARD_NAMES[type] || type}</td>${hours.map((h, i) => `<td>${type === '星鯨' ? (h === 4 ? 1 : 0) : type === '星座' ? Math.floor(Math.max(0, Math.min(WEAVE_PER_DAY, (h * 3600 - THRESHOLD_STARS) / WEAVE_TIME))) : Math.round(expected[i][type])}</td>`).join('')}<td>${state.items[type] || 0}</td></tr>`).join('');
            const [, intro, groups] = REWARD_TABS[rewardTab], shown = REWARDS.filter(r => rewardTab === 'streak' ? r.best : rewardTab === 'hidden' ? r.found : !r.best && !r.found && r.kind === rewardTab);
            const body = document.getElementById('rewards-body'), wasOpen = body.querySelector('details')?.open;
            body.innerHTML = `<div class="rw-tabs">${Object.entries(REWARD_TABS).map(([key, [label]]) => `<button class="panel-btn ${key === rewardTab ? 'active' : ''}" data-rw="tab" data-id="${key}">${label}</button>`).join('')}</div>`
                + `<p class="rw-intro">${rewardTab === 'streak' ? `每天專注滿 1 小時就算 1 天。目前 ${getStreak()} 天，最長 ${state.bestStreak || 0} 天。獎勵看最長紀錄，斷掉也不會收回。` : intro}${rewardTab === 'real' ? `<br>飲料、甜點、影集、電影、多睡這幾樣，7 天內合計最多換 ${WEEKLY_MAX} 張，目前 ${weeklyUsed()} 張。` : ''}</p>`
                + (rewardTab === 'real' && vouchers ? `<div class="set-label">我的券</div>${vouchers}` : '')
                + (rewardTab === 'hidden' ? `<div class="hid-grid">${HIDDEN.map(hiddenCard).join('')}</div>${festivalCard()}${seasonCard()}` : '')
                + (rewardTab === 'streak' ? `<div class="flame-row">${FLAMES.map((f, i) => { const has = ownedFlames().includes(i); return `<button class="${has ? '' : 'no'} ${has && i === (state.flame || 0) ? 'on' : ''}" ${has ? `data-rw="flame" data-id="${i}"` : 'disabled'}>${flameSvg(f, 'mini-flame-' + i)}${has ? f.name : (i * 10) + ' 天'}</button>`; }).join('')}</div>` : '')
                + groups.map(([key, title, note]) => `<div class="set-label">${title}<span style="font-weight:400; color:#777; letter-spacing:0;">　${note}</span></div>${shown.filter(r => r.group === key).map(card).join('')}`).join('')
                + (rewardTab === 'streak' || rewardTab === 'hidden' ? '' : `<details ${wasOpen ? 'open' : ''}><summary>一天大約能收集多少</summary><table class="rw-table"><tr><th>專注時數</th>${hours.map(h => `<th>${h}h</th>`).join('')}<th>現有</th></tr>${rows}</table>
                   <p class="rw-desc">「現有」是可以拿來換的數量，只在計時中累積，螢幕關著也算。每種一天最多收到 4 小時的份量，星鯨一天 1 隻。兌換不會扣掉「我的收藏」。</p></details>`);
        }
        function toggleRewardsView(show) { showDrawerView(show ? 'rewards' : 'records'); }
        document.getElementById('drawer-nav').addEventListener('click', (e) => { const btn = e.target.closest('button'); if (btn) { btn.blur(); showDrawerView(btn.dataset.view); } });
        function openRewards() { document.getElementById('theme-drawer').classList.remove('open'); document.getElementById('drawer').classList.add('open'); toggleRewardsView(true); }
        document.getElementById('view-rewards').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-rw]'); if (!btn) return;
            e.stopPropagation(); rewardAction(btn.dataset.rw, btn.dataset.id); // 內容會重畫，別讓外層誤以為點到了側欄外面
        });

        // 30 秒的流星雨或螢火蟲之夜：借用原本的生成函式，但不計入收藏
        function startShow(name, spawn, count) {
            document.getElementById('drawer').classList.remove('open'); toggleRewardsView(false); document.body.classList.add(name);
            for (let i = 0; i < count; i++) setTimeout(() => {
                const keep = { ...meteorCollection }; spawn(); meteorCollection = keep;
                localStorage.setItem('zenMeteorCollection', JSON.stringify(meteorCollection)); renderMeteorCollection();
            }, 1200 + Math.random() * 28800);
            setTimeout(() => document.body.classList.remove(name), 36000);
            return '好好看一會兒吧';
        }
        function renameWhale() {
            const name = prompt('星鯨的名字：', rewardState().whaleName); if (name === null || !name.trim()) return false;
            rewardState().whaleName = name.trim().slice(0, 12); return `牠叫「${rewardState().whaleName}」了`;
        }
        function decorateWhale(whale, toRight, isHigh) {
            const state = rewardState(); whale.classList.toggle('gold', !!state.used.t60);
            if (state.used.calf) { const calf = document.createElement('div'); calf.className = 'whale-calf'; calf.innerHTML = whale.innerHTML; calf.style.cssText = `left:6%; ${isHigh ? 'top:74%' : 'top:-22%'}`; whale.appendChild(calf); }
            if (state.whaleName) { const label = document.createElement('div'); label.className = 'whale-name' + (toRight ? '' : ' flip'); label.innerText = state.whaleName; if (!isHigh) label.style.top = '-14%'; whale.appendChild(label); }
        }

        // 計時頁上方的迷你時刻：同款字體、半透明，只到分鐘
        function updateMiniClock() {
            const el = document.getElementById('mini-clock');
            el.classList.toggle('show', isTimerMode && !isViewingMode && !isClockHidden);
            const now = new Date(), h = now.getHours();
            const text = `${is24HourMode ? String(h).padStart(2, '0') : (h % 12 || 12)}:${String(now.getMinutes()).padStart(2, '0')}${is24HourMode ? '' : (h >= 12 ? ' PM' : ' AM')}`;
            if (el.innerText !== text) el.innerText = text;
        }

        // ===== 面板與重置按鈕的狀態 =====
        function syncModeUI() {
            const mode = getMode(), peeking = isPeeking(), inProgress = timerSeconds > 0 || peeking;
            document.querySelectorAll('[data-mode]').forEach(b => { b.classList.toggle('active', b.dataset.mode === mode); b.classList.toggle('running', !isPaused && b.dataset.mode === (isCountdown ? 'countdown' : 'timer')); });
            document.getElementById('cd-settings').classList.toggle('show', mode === 'countdown');
            document.querySelectorAll('[data-min]').forEach(b => { b.classList.toggle('active', b.dataset.min * 60 === countdownTotal); b.disabled = inProgress; });
            document.querySelectorAll('[data-step]').forEach(b => { b.disabled = inProgress; });
            const input = document.getElementById('cd-minutes');
            input.value = Math.round(countdownTotal / 60); input.disabled = inProgress;
            document.getElementById('cd-start').innerText = peeking ? `先暫停${runningName()}` : (!isPaused ? '暫停' : (inProgress ? '繼續' : '開始'));
            document.getElementById('reset-btn').classList.toggle('show', isTimerMode && !peeking && inProgress && (isPaused || isCountdownDone()) && !isViewingMode);
            // 倒數時秒數一定要看得到，否則最後一分鐘畫面會停在 00:00
            document.getElementById('sec-text').style.opacity = (isShowSecondsMode || mode === 'countdown') ? 1 : 0;
            document.querySelectorAll('[data-check]').forEach(b => b.classList.toggle('active', document.getElementById(b.dataset.check).checked));
            updatePeekNote(); updateMiniClock(); updateEnvIndicator(); updateMediaNotification(); updateWakeLock();
        }

        function toggleModePanel(open) {
            const panel = document.getElementById('mode-panel');
            const willOpen = open === undefined ? !panel.classList.contains('open') : open;
            panel.classList.toggle('open', willOpen);
            if (!willOpen && panel.contains(document.activeElement)) document.activeElement.blur();
        }

        // ===== 聲音：直接用 Web Audio 產生，不需要音檔，離線也能用 =====
        let audioCtx = null, noiseSource = null, noiseGain = null;
        // 正計時與倒數各有一組聲音設定；下面三個變數是「目前載入的那一組」
        let noiseType = 'off', soundStageLock = -1, presetSoundLock = -1, soundMode = 'timer';
        const soundPrefs = loadSoundPrefs();
        function loadSoundPrefs() {
            let saved = null; try { saved = JSON.parse(localStorage.getItem('zenSoundPrefs')); } catch (e) {}
            if (saved && saved.timer && saved.countdown) return saved;
            let type = localStorage.getItem('zenNoiseType') || 'off'; // 沿用之前共用的那一組
            if (!['off', 'theme', 'preset'].includes(type)) type = 'preset';
            const lock = (key, max) => { const v = parseInt(localStorage.getItem(key)); return v >= 0 && v < max ? v : -1; };
            const base = { type, stage: lock('zenSoundStage', 7), preset: lock('zenPresetSound', 4) };
            return { timer: { ...base }, countdown: { ...base } };
        }
        function engineMode() { return isCountdown ? 'countdown' : 'timer'; }
        function applySoundPrefs(mode = engineMode()) { soundMode = mode; ({ type: noiseType, stage: soundStageLock, preset: presetSoundLock } = soundPrefs[mode]); }
        applySoundPrefs();
        const savedVolume = parseInt(localStorage.getItem('zenNoiseVolume'));
        let noiseVolume = isNaN(savedVolume) ? 50 : savedVolume;

        // 瀏覽器規定要在使用者操作時才能啟用聲音，所以在點擊 / 按鍵時呼叫
        function ensureAudio() {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
            return audioCtx;
        }

        function noiseGainValue() { return Math.pow(noiseVolume / 100, 2) * 2; }

        // ===== 雪境：每個階段一首原創氛圍曲（柔和長音 + 殘響 + 雪地底噪），即時合成 =====
        // chords 為 MIDI 音高，第一個音是低音；cutoff 越低越悶越暖；bells 為鈴音密度；bed 為底噪的明暗與份量
        const SOUND_STAGES = [
            { icon: '⚪', name: '初雪', desc: '最安靜的雪夜', chords: [[38,57,60,64,65],[34,53,57,60,62],[41,55,57,60,64],[36,55,58,62,64]], cutoff: 620, bells: 0.25, bed: [0.30, 0.22] },
            { icon: '🌰', name: '沉睡種子', desc: '低沉溫暖，像埋在土裡', chords: [[36,51,55,58,62],[32,48,51,55,60],[39,50,55,58,63],[34,50,53,56,60]], cutoff: 430, bells: 0.10, bed: [0.03, 0.30] },
            { icon: '🌱', name: '萌發新芽', desc: '變亮，出現零星鈴音', chords: [[36,55,59,64,67],[35,55,59,62,66],[40,54,59,62,67],[38,55,57,62,64]], cutoff: 820, bells: 0.45, bed: [0.25, 0.16] },
            { icon: '🌿', name: '舒展枝葉', desc: '風吹過樹葉', chords: [[41,57,60,64,67],[45,55,60,64,71],[43,55,59,62,64],[40,55,59,62,66]], cutoff: 700, bells: 0.30, bed: [0.18, 0.38] },
            { icon: '🌸', name: '堅韌花朵', desc: '鈴音最多，最明亮', chords: [[32,55,58,60,63],[43,55,58,63,65],[36,55,58,62,63],[34,55,58,60,65]], cutoff: 950, bells: 0.70, bed: [0.28, 0.14] },
            { icon: '🍅', name: '甜美果實', desc: '飽滿溫暖的黃昏', chords: [[31,54,57,59,62],[42,54,57,62,64],[35,54,57,61,62],[33,52,57,59,62]], cutoff: 680, bells: 0.35, bed: [0.12, 0.20] },
            { icon: '🗻', name: '繁盛群山', desc: '遼闊深遠，山谷風聲', chords: [[35,50,54,61,66],[31,50,54,59,66],[38,52,57,61,66],[30,49,52,57,64]], cutoff: 560, bells: 0.20, bed: [0.06, 0.34] }
        ];
        // 四種聲音對應四個預設時間（maxMin：倒數在幾分鐘以內用這首）
        const PRESET_SOUNDS = [
            { icon: '雨幕', name: '雨幕', desc: '沒有旋律的雨聲，隔絕雜音，馬上進入狀況', maxMin: 20, rain: true },
            { icon: '暖燈', name: '暖燈', desc: '溫暖弦樂與柔和鋼琴，沒力氣時陪你撐完', maxMin: 45, lead: 'piano',
              chords: [[41,57,60,64,67],[36,55,60,64,67],[38,57,60,65,69],[34,58,62,65,69]], cutoff: 780, bells: 0, bed: [0.05, 0.10] },
            { icon: '雪夜', name: '雪夜', desc: '冷冽空靈，殘響很長，適合深度推導', maxMin: 80, lead: 'glass', shimmer: true,
              chords: [[33,57,60,64,71],[29,57,60,64,67],[36,55,59,64,67],[28,55,59,62,66]], cutoff: 520, bells: 0, bed: [0.30, 0.06] },
            { icon: '凌晨', name: '凌晨', desc: '幾乎沒有旋律的低鳴與遠方城市底噪，久聽不累', maxMin: Infinity, drone: true,
              chords: [[37,49,56],[37,49,56],[37,49,54],[37,49,56]], cutoff: 420, bells: 0, bed: [0.10, 0.75] },
            // 連勝的專屬曲目，不會被自動選到
            { icon: '星海', name: '星海', desc: '開闊明亮，像躺著看整片星空', maxMin: -1, reward: 't20', lead: 'glass', shimmer: true,
              chords: [[36,55,59,62,67],[33,55,60,64,67],[41,57,60,64,69],[43,57,59,62,66]], cutoff: 760, bells: 0.4, bed: [0.16, 0.12] },
            { icon: '黎明', name: '黎明', desc: '鋼琴與漸亮的弦樂，天快亮時的安靜', maxMin: -1, reward: 't50', lead: 'piano', shimmer: true,
              chords: [[34,58,62,65,69],[41,57,60,64,69],[38,57,62,65,69],[36,55,60,62,67]], cutoff: 700, bells: 0.15, bed: [0.12, 0.14] }
        ];
        const CHORD_SECONDS = 9;
        const themeBuffers = new Map(); // 只留最近 2 首，避免手機記憶體不足
        let isNoiseOn = false, noiseToken = 0, playingTrack = '';

        // 成長曲每 25 分鐘解鎖一首，看今天的總時長（正計時加倒數）
        function unlockedStage() { return Math.min(SOUND_STAGES.length - 1, Math.floor(totalDailySecondsGlobal / SECONDS_PER_CYCLE)); }
        function stageMinutesLeft(index) { return Math.ceil((index * SECONDS_PER_CYCLE - totalDailySecondsGlobal) / 60); }
        function getSoundStage() {
            if (soundStageLock >= 0 && soundStageLock <= unlockedStage()) return soundStageLock;
            if (!isTimerMode && isPaused) return 0;
            if (isCustomGlowLocked && isRightDrawerUnlockedToday()) return customGlowIndex; // 與鎖定的背光一致
            return Math.min(getCurrentCycle(), SOUND_STAGES.length - 1);
        }

        function getPresetSound(lock = presetSoundLock) { return lock >= 0 ? lock : PRESET_SOUNDS.findIndex(p => countdownTotal / 60 <= p.maxMin); }
        // 現在該播哪一首，例如 theme-3、preset-0
        function getTrack() { return noiseType === 'theme' ? `theme-${getSoundStage()}` : `preset-${getPresetSound()}`; }

        function getTrackBuffer(track) {
            let promise = themeBuffers.get(track);
            if (promise) themeBuffers.delete(track);
            else { const [group, index] = track.split('-'); promise = renderTrack((group === 'theme' ? SOUND_STAGES : PRESET_SOUNDS)[index], +index + (group === 'theme' ? 1 : 11)); }
            themeBuffers.set(track, promise);
            promise.catch(() => themeBuffers.delete(track));
            while (themeBuffers.size > 2) themeBuffers.delete(themeBuffers.keys().next().value);
            return promise;
        }

        // 雨聲：綿密的底噪 + 大量細小雨滴，頻譜平均、沒有起伏
        function renderRain() {
            const rate = 24000, len = 30 * rate, fade = rate, out = audioCtx.createBuffer(2, len, rate);
            for (let ch = 0; ch < 2; ch++) {
                const raw = new Float32Array(len + fade), dst = out.getChannelData(ch);
                let b0 = 0, b1 = 0, b2 = 0, low = 0, sum = 0;
                for (let i = 0; i < raw.length; i++) {
                    const w = Math.random() * 2 - 1;
                    b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913;
                    const pink = b0 + b1 + b2 + w * 0.1848; low += (pink - low) * 0.04; raw[i] = pink - low * 0.7;
                }
                for (let i = 0; i < len; i++) dst[i] = i < fade ? raw[i] * Math.sqrt(i / fade) + raw[len + i] * Math.sqrt(1 - i / fade) : raw[i];
                for (let n = 0; n < 30 * 140; n++) {
                    const at = Math.floor(Math.random() * len), w = 2 * Math.PI * (900 + Math.random() * 3200) / rate, amp = 0.4 + Math.pow(Math.random(), 3) * 2.2;
                    for (let i = 0; i < 260; i++) dst[(at + i) % len] += Math.sin(w * i) * Math.exp(-i / 55) * Math.min(1, i / 12) * amp;
                }
                for (let i = 0; i < len; i++) sum += dst[i] * dst[i];
                const scale = 0.055 / Math.sqrt(sum / len);
                for (let i = 0; i < len; i++) dst[i] *= scale;
            }
            return out;
        }

        async function renderTrack(cfg, seedIndex) {
            if (cfg.rain) return renderRain();
            const rate = 24000, tail = 13;
            const chords = [...cfg.chords, ...cfg.chords], loop = chords.length * CHORD_SECONDS;
            const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
            const ctx = new Offline(2, (loop + tail) * rate, rate);
            let seed = 7919 * seedIndex;
            const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // 固定亂數，每次都是同一首
            const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

            // 殘響：6 秒、越後面越暗
            const ir = ctx.createBuffer(2, 6 * rate, rate);
            for (let ch = 0; ch < 2; ch++) {
                const d = ir.getChannelData(ch); let lp = 0;
                for (let i = 0; i < d.length; i++) {
                    const t = i / d.length;
                    lp += ((rnd() * 2 - 1) - lp) * (0.45 - 0.38 * t);
                    d[i] = lp * Math.pow(1 - t, 3) * Math.min(1, i / (0.03 * rate));
                }
            }
            const reverb = ctx.createConvolver(); reverb.buffer = ir;
            const dry = ctx.createGain(), wet = ctx.createGain(); dry.gain.value = 0.35; wet.gain.value = 1;
            // 輕微的音高飄移，像舊錄音帶
            const tape = ctx.createDelay(0.1); tape.delayTime.value = 0.02;
            const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 0.17; depth.gain.value = 0.002;
            lfo.connect(depth).connect(tape.delayTime); lfo.start();
            dry.connect(tape); wet.connect(tape); tape.connect(ctx.destination); reverb.connect(wet);
            const bus = ctx.createBiquadFilter(); bus.type = 'lowpass'; bus.frequency.value = cfg.cutoff; bus.Q.value = 0.3;
            bus.connect(dry); bus.connect(reverb);
            const bellBus = ctx.createGain(); bellBus.connect(reverb);

            const tone = (type, freq, detune, pan, t, attack, hold, release, level, out) => {
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                osc.type = type; osc.frequency.value = freq; osc.detune.value = detune;
                gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level, t + attack);
                gain.gain.setValueAtTime(level, t + attack + hold); gain.gain.linearRampToValueAtTime(0, t + attack + hold + release);
                osc.connect(gain);
                if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; gain.connect(p).connect(out); } else gain.connect(out);
                osc.start(t); osc.stop(t + attack + hold + release);
            };

            // 撥奏音：起音後自然衰減（鋼琴、玻璃鈴）
            const pluck = (freq, pan, t, attack, decay, level, out) => {
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                osc.frequency.value = freq; gain.gain.setValueAtTime(0.00001, t);
                gain.gain.exponentialRampToValueAtTime(level, t + attack); gain.gain.exponentialRampToValueAtTime(0.00001, t + attack + decay);
                osc.connect(gain);
                if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; gain.connect(p).connect(out); } else gain.connect(out);
                osc.start(t); osc.stop(t + attack + decay);
            };

            chords.forEach((chord, i) => {
                const t = i * CHORD_SECONDS;
                if (cfg.drone) { // 低鳴：兩個極接近的頻率緩慢拍動，加上微弱電流聲
                    chord.forEach((note, k) => {
                        tone('triangle', hz(note), -2, -0.4, t, 3.5, 5.5, 5, [0.03, 0.09, 0.08][k], bus);
                        tone('triangle', hz(note), 2, 0.4, t, 3.5, 5.5, 5, [0.03, 0.09, 0.08][k], bus);
                    });
                    [120, 240, 360].forEach((f, k) => tone('sine', f, 0, 0.3, t, 4, 5, 4, 0.006 / (k + 1), dry));
                    if (i % 4 === 1) pluck(hz(chord[2] + 12), rnd() - 0.5, t + 3, 0.6, 5, 0.05, reverb); // 半分鐘才一個遠方的音
                    return;
                }
                if (cfg.lead === 'piano') { // 每個和弦幾顆柔和的鋼琴音
                    [[0.6, 1], [2.4, 3], [4.6, 2], [6.8, 4]].forEach(([at, k]) => {
                        if (rnd() > 0.8) return;
                        const f = hz(chord[k] + (k === 1 ? 12 : 0)), start = t + at + rnd() * 0.25, pan = (k - 2.5) * 0.2;
                        [[1, 0.10], [2, 0.028], [3, 0.009], [4, 0.003]].forEach(([h, level]) => { pluck(f * h, pan, start, 0.03, 4.5 / h, level, dry); pluck(f * h, pan, start, 0.03, 4.5 / h, level, reverb); });
                    });
                }
                if (cfg.lead === 'glass') { // 冷冽的高音旋律，兩個音一句
                    const a = chord[i % 2 ? 4 : 2] + 12, b = chord[3] + 12;
                    pluck(hz(a), -0.25, t + 1.2, 0.25, 5, 0.12, reverb); pluck(hz(b), 0.25, t + 5.2, 0.25, 5, 0.10, reverb);
                }
                if (cfg.shimmer) chord.slice(2).forEach((note, k) => tone('sine', hz(note + 12), 4, k - 1, t, 4, 4, 5, 0.018, reverb));
                tone('sine', hz(chord[0]), 0, 0, t, 3.5, 5.5, 5, 0.10, bus);
                chord.slice(1).forEach((note, k) => {
                    const pan = (k - 1.5) * 0.35;
                    tone('sawtooth', hz(note), -6, pan - 0.15, t + k * 0.25, 3.5, 5.5, 5, 0.07, bus);
                    tone('sawtooth', hz(note), 6, pan + 0.15, t + k * 0.25, 3.5, 5.5, 5, 0.07, bus);
                });
                // 鈴音：從和弦音高八度取音，起音柔和，不搶注意力
                for (let slot = 0; slot < 4; slot++) {
                    if (rnd() > cfg.bells) continue;
                    const note = chord[1 + Math.floor(rnd() * 4)] + 12, at = t + 1 + slot * 2 + rnd() * 0.6, pan = rnd() - 0.5;
                    tone('sine', hz(note), 0, pan, at, 0.12, 0, 3, 0.10, bellBus);
                    tone('sine', hz(note) * 2, 3, pan, at, 0.12, 0, 1.5, 0.02, bellBus);
                }
            });

            const rendered = await ctx.startRendering();
            const len = loop * rate, fade = 2 * rate, out = ctx.createBuffer(2, len, rate);
            const [bright, amount] = cfg.bed;
            for (let ch = 0; ch < 2; ch++) {
                const src = rendered.getChannelData(ch), dst = out.getChannelData(ch); let sum = 0;
                // 尾音疊回開頭，循環完全無縫
                for (let i = 0; i < len; i++) { dst[i] = src[i] + (i < tail * rate ? src[len + i] : 0); sum += dst[i] * dst[i]; }
                const scale = 0.075 / Math.sqrt(sum / len);
                // 雪地 / 風的底噪，音量緩慢起伏
                const bed = new Float32Array(len + fade); let a = 0, b = 0, bedSum = 0;
                for (let i = 0; i < bed.length; i++) { a += ((Math.random() * 2 - 1) - a) * bright; b += (a - b) * bright; bed[i] = a * 0.4 + b; bedSum += bed[i] * bed[i]; }
                const bedScale = 0.075 * amount / Math.sqrt(bedSum / bed.length);
                for (let i = 0; i < len; i++) {
                    const n = i < fade ? bed[i] * Math.sqrt(i / fade) + bed[len + i] * Math.sqrt(1 - i / fade) : bed[i];
                    dst[i] = dst[i] * scale + n * bedScale * (1 + 0.4 * Math.sin(2 * Math.PI * 5 * i / len + ch));
                }
            }
            return out;
        }

        function fadeOutNoise(time) {
            if (!noiseSource) return;
            noiseGain.gain.cancelScheduledValues(audioCtx.currentTime);
            noiseGain.gain.setTargetAtTime(0, audioCtx.currentTime, time);
            noiseSource.stop(audioCtx.currentTime + time * 6); noiseSource = null;
        }

        async function startNoise(fadeTime = 0.4) {
            if (noiseType === 'off' || !ensureAudio()) return;
            // iPhone：讓靜音鍵開著時也能播放
            if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) {} }
            const token = ++noiseToken;
            isNoiseOn = true; playingTrack = getTrack();
            syncNoiseUI();
            let buffer;
            try { buffer = await getTrackBuffer(playingTrack); }
            catch (e) { console.error(e); if (token === noiseToken) { stopNoise(); showTextToast('這個瀏覽器無法播放這個聲音', 3500); } return; }
            if (token !== noiseToken) return; // 合成期間已經暫停或換了聲音
            fadeOutNoise(Math.max(0.25, fadeTime));
            noiseSource = audioCtx.createBufferSource(); noiseSource.buffer = buffer; noiseSource.loop = true;
            noiseGain = audioCtx.createGain(); noiseGain.gain.value = 0;
            noiseGain.gain.setTargetAtTime(noiseGainValue(), audioCtx.currentTime, fadeTime);
            noiseSource.connect(noiseGain).connect(audioCtx.destination); noiseSource.start();
        }

        function stopNoise() { noiseToken++; isNoiseOn = false;
            if (navigator.audioSession) { try { navigator.audioSession.type = 'ambient'; } catch (e) {} } // 不佔用音訊，讓其他 App 繼續播
            fadeOutNoise(0.25); syncNoiseUI(); }

        // 階段或倒數時長改變時，慢慢淡入下一首
        function followSoundStage() {
            if (noiseType === 'off') return;
            if (isNoiseOn && getTrack() !== playingTrack) startNoise(2.5); else syncNoiseUI();
        }

        // 改某個模式的聲音。另一個模式正在計時的話只先記住，不打斷現在的聲音；否則立刻播放試聽
        function setSound(mode, change) {
            if (change.type) { const p = soundPrefs[mode]; if (p.type !== 'off') p.last = p.type; p.byMaster = false; }
            Object.assign(soundPrefs[mode], change); localStorage.setItem('zenSoundPrefs', JSON.stringify(soundPrefs));
            if (!isPaused && mode !== engineMode()) { syncNoiseUI(); return; }
            const wasOn = isNoiseOn; applySoundPrefs(mode);
            if (noiseType === 'off') stopNoise(); else if (wasOn && !('type' in change)) followSoundStage(); else startNoise();
            updateMediaNotification();
        }
        // 右側的總開關：關掉時兩個模式都靜音並記住原本選的，再打開就恢復
        function heardMode() { return isPaused ? panelSoundMode() : engineMode(); }
        function toggleMusic() {
            const mode = heardMode(), turnOn = soundPrefs[mode].type === 'off';
            for (const key in soundPrefs) {
                const p = soundPrefs[key];
                if (turnOn && p.type === 'off' && (key === mode || p.byMaster)) { p.type = p.last || 'theme'; p.byMaster = false; }
                else if (!turnOn && p.type !== 'off') { p.last = p.type; p.type = 'off'; p.byMaster = true; }
            }
            localStorage.setItem('zenSoundPrefs', JSON.stringify(soundPrefs)); applySoundPrefs(mode);
            if (turnOn) startNoise(); else stopNoise();
            updateMediaNotification();
        }
        document.getElementById('music-switch').addEventListener('click', (e) => { e.currentTarget.blur(); toggleMusic(); });
        function panelSoundMode() { return viewMode === 'clock' ? engineMode() : viewMode; }
        function selectNoise(type, mode = panelSoundMode()) { setSound(mode, { type }); }
        // 點某一首：試聽並固定；再點一次恢復自動
        function selectSound(index, mode = panelSoundMode()) {
            if (soundPrefs[mode].type === 'theme' && index > unlockedStage()) { showTextToast(`🔒 今天再專注 ${stageMinutesLeft(index)} 分鐘解鎖「${SOUND_STAGES[index].name}」`, 3000); return; }
            const p = soundPrefs[mode], key = p.type === 'theme' ? 'stage' : 'preset';
            setSound(mode, { [key]: p[key] === index ? -1 : index });
        }

        // 每個 .sound-block 都用同一套畫面：右下角面板，顯示目前這個模式的設定
        document.querySelectorAll('.sound-block').forEach(el => {
            el.innerHTML = `<div class="panel-row">
                    <button class="panel-btn preset-btn" data-noise="off">關閉<small>不播放</small></button>
                    <button class="panel-btn preset-btn" data-noise="theme" title="7 首曲子，跟著專注階段換，今天讀越久解鎖越多">成長曲<small>讀越久越多首</small></button>
                    <button class="panel-btn preset-btn" data-noise="preset" title="雨幕、暖燈、雪夜、凌晨，依倒數時長選，隨時都能換">讀書情境<small>雨聲、暖燈…</small></button>
                </div>
                <div class="sound-picks"><div class="panel-row sound-pick-row"></div><div class="sound-caption"></div></div>`;
            el.addEventListener('click', (e) => {
                const btn = e.target.closest('button'); if (!btn) return;
                e.stopPropagation(); btn.blur(); // 曲目列會重畫，別讓外層誤以為點到了面板外面
                const mode = el.dataset.for === 'panel' ? panelSoundMode() : el.dataset.for;
                if (btn.dataset.noise) selectNoise(btn.dataset.noise, mode); else selectSound(+btn.dataset.sound, mode);
            });
        });

        // 實心 = 播放中；只有外框 = 已選好，開始計時會自動播放
        function syncNoiseUI() {
            document.querySelectorAll('.sound-block').forEach(el => {
                const mode = el.dataset.for === 'panel' ? panelSoundMode() : el.dataset.for, p = soundPrefs[mode];
                const live = isNoiseOn && soundMode === mode, isTheme = p.type === 'theme';
                el.querySelectorAll('[data-noise]').forEach(b => {
                    const selected = b.dataset.noise === p.type;
                    b.classList.toggle('active', selected && (p.type === 'off' || live)); b.classList.toggle('remembered', selected);
                });
                el.querySelector('.sound-picks').classList.toggle('show', p.type !== 'off');
                const list = isTheme ? SOUND_STAGES : PRESET_SOUNDS, lock = isTheme ? p.stage : p.preset;
                const waiting = isTheme && lock > unlockedStage(); // 之前固定的那首，今天還沒解鎖
                const current = lock >= 0 && !waiting ? lock : !isTheme ? getPresetSound(lock) : soundMode === mode ? getSoundStage() : 0;
                const row = el.querySelector('.sound-pick-row');
                const hasSong = (song) => !song.reward || (rewardState().used[song.reward] || []).length > 0, listKey = p.type + list.map(hasSong);
                if (row.dataset.list !== listKey) {
                    row.dataset.list = listKey;
                    row.innerHTML = list.map((s, i) => !hasSong(s) ? '' : `<button class="panel-btn" data-sound="${i}" ${isTheme ? '' : 'data-preset-sound'} title="${s.name}">${s.icon}</button>`).join('');
                }
                row.querySelectorAll('[data-sound]').forEach(b => { b.classList.toggle('active', +b.dataset.sound === current); b.classList.toggle('locked', +b.dataset.sound === lock); b.classList.toggle('not-yet', isTheme && +b.dataset.sound > unlockedStage()); });
                const caption = `${list[current].name}：${list[current].desc}\n${waiting ? `今天再專注 ${stageMinutesLeft(lock)} 分鐘，換成你固定的「${list[lock].name}」` : lock >= 0 ? '已固定這首，再點一次恢復自動' : (isTheme ? '自動跟隨階段' : '自動跟隨倒數時長') + '，點一下可固定'}`;
                const captionEl = el.querySelector('.sound-caption'); if (captionEl.dataset.text !== caption) { captionEl.dataset.text = caption; captionEl.innerText = caption; }
            });
            const musicOn = soundPrefs[heardMode()].type !== 'off', musicSwitch = document.getElementById('music-switch');
            musicSwitch.innerText = musicOn ? '開' : '關'; musicSwitch.classList.toggle('active', musicOn); document.getElementById('music-volume-row').classList.toggle('off', !musicOn);
            document.querySelectorAll('.volume-music').forEach(r => { if (+r.value !== noiseVolume) r.value = noiseVolume; });
            document.getElementById('panel-sound-label').innerText = `背景音樂（${MODE_NAMES[panelSoundMode()]}）`;
            updateWakeLock();
        }

        // ===== 特效音：全部用 Web Audio，很小聲，不會搶走其他 App 的音樂 =====
        let isSfxOn = localStorage.getItem('zenSfx') !== 'false', sfxBus = null, sfxNoise = null;
        const sfxLastPlayed = {};
        const savedSfxVolume = parseInt(localStorage.getItem('zenSfxVolume'));
        let sfxVolume = isNaN(savedSfxVolume) ? 60 : savedSfxVolume;
        // 有背景音樂時自動再大一點，才不會被蓋過去
        function sfxGainValue() { return Math.pow(sfxVolume / 60, 1.5) * (isNoiseOn ? 1.5 : 1); }
        function toggleSfx() { isSfxOn = !isSfxOn; localStorage.setItem('zenSfx', isSfxOn); syncSfxUI(); if (isSfxOn) previewSfx('超亮'); }
        function syncSfxUI() {
            document.querySelectorAll('[data-sfx-toggle]').forEach(b => { b.classList.toggle('active', isSfxOn); b.innerText = b.dataset.sfxToggle + (isSfxOn ? '開' : '關'); });
            document.getElementById('sfx-controls').classList.toggle('off', !isSfxOn);
            document.getElementById('sfx-volume').value = sfxVolume;
        }
        // 試聽：不受「幾分鐘最多一次」的限制
        function previewSfx(type) {
            if (!isSfxOn || !ensureAudio()) return;
            Promise.resolve(audioCtx.state === 'running' ? 0 : audioCtx.resume()).then(() => {
                ['meteor', 'fire', 'green', 'gold'].forEach(k => { sfxLastPlayed[k] = 0; });
                if (type === '晨金螢火蟲') playGoldDustSfx(); else playMeteorSfx(type);
            });
        }

        // 音效都直接輸出、不加回音，一次就是短短一聲
        function getSfxBus() {
            if (sfxBus) return sfxBus;
            sfxBus = audioCtx.createGain(); sfxBus.connect(audioCtx.destination);
            const n = audioCtx.sampleRate; sfxNoise = audioCtx.createBuffer(1, n, n); const d = sfxNoise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
            return sfxBus;
        }
        // key 相同的音效在 gap 秒內只播一次；畫面看不到時也不播
        function canPlaySfx(key, gap) {
            if (!isSfxOn || document.hidden || !audioCtx || audioCtx.state !== 'running') return false;
            const now = Date.now(); if (now - (sfxLastPlayed[key] || 0) < gap * 1000) return false;
            sfxLastPlayed[key] = now; getSfxBus().gain.value = sfxGainValue(); return true;
        }
        function ping(freq, delay, decay, level, out = sfxBus) {
            const t = audioCtx.currentTime + 0.03 + delay, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
            osc.frequency.value = freq; gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(level, t + 0.015); gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
            osc.connect(gain).connect(out); osc.start(t); osc.stop(t + decay + 0.05);
        }
        function whoosh(from, to, time, level, out = sfxBus) {
            const t = audioCtx.currentTime + 0.03, src = audioCtx.createBufferSource(), band = audioCtx.createBiquadFilter(), gain = audioCtx.createGain();
            src.buffer = sfxNoise; src.loop = true; band.type = 'bandpass'; band.Q.value = 0.9;
            band.frequency.setValueAtTime(from, t); band.frequency.exponentialRampToValueAtTime(to, t + time);
            gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(level, t + time * 0.3); gain.gain.exponentialRampToValueAtTime(0.0001, t + time);
            src.connect(band).connect(gain).connect(out); src.start(t, Math.random() * 0.5); src.stop(t + time + 0.05);
        }
        function playMeteorSfx(type) {
            // 特殊流星一小時可能超過 60 顆，所以整體最多約 2 分鐘響一次；火流星與綠色流星各自計算
            if (type === '綠色' ? !canPlaySfx('green', 20) : type === '火流星' ? !canPlaySfx('fire', 60) : !canPlaySfx('meteor', 120)) return;
            if (type === '火流星') { whoosh(1100, 380, 0.5, 0.17); crackle(0.12, 0.75, 0.2); } // 咻 + 一點燃燒聲
            else if (type === '超長') whoosh(2600, 700, 0.5, 0.13);
            else whoosh(3000, 1100, 0.32, 0.12);
        }
        // 燃燒聲：零星、越來越疏的細小爆裂
        function crackle(delay, time, level) {
            for (let i = 0; i < 14; i++) {
                const at = Math.pow(Math.random(), 1.6) * time, t = audioCtx.currentTime + 0.03 + delay + at;
                const src = audioCtx.createBufferSource(), low = audioCtx.createBiquadFilter(), gain = audioCtx.createGain();
                src.buffer = sfxNoise; low.type = 'bandpass'; low.frequency.value = 500 + Math.random() * 1300; low.Q.value = 0.8;
                gain.gain.setValueAtTime(level * (0.4 + Math.random() * 0.6) * (1 - at / time * 0.7), t); gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
                src.connect(low).connect(gain).connect(sfxBus); src.start(t, Math.random() * 0.9); src.stop(t + 0.03);
            }
        }
        // 晨金螢火蟲掉金粉：不到一秒的細沙聲
        function playGoldDustSfx() {
            if (!canPlaySfx('gold', 30)) return;
            for (let i = 0; i < 9; i++) ping(3200 + Math.random() * 2400, i * 0.07 + Math.random() * 0.04, 0.06, 0.014 * (1 - i / 12));
        }
        function playStageSfx() { if (canPlaySfx('stage', 5)) ping(523, 0, 0.7, 0.022); }
        function playRewardSfx() { if (canPlaySfx('reward', 5)) ping(659, 0, 0.9, 0.028); }
        // 星鯨：一聲很短、很遠的低鳴
        function playWhaleSfx() {
            if (!document.querySelector('.whale') || !canPlaySfx('whale', 60)) return;
            const t = audioCtx.currentTime + 0.05, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
            osc.frequency.setValueAtTime(190, t); osc.frequency.exponentialRampToValueAtTime(265, t + 0.6); osc.frequency.exponentialRampToValueAtTime(225, t + 1.2);
            gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(0.035, t + 0.45); gain.gain.linearRampToValueAtTime(0, t + 1.2);
            osc.connect(gain).connect(sfxBus); osc.start(t); osc.stop(t + 1.25);
        }
        // 超時指針聲：滴、答交替，像翻牌鐘裡的小齒輪（屬於計時提醒，不受特效音開關影響）
        function playTick(n) {
            if (!audioCtx || audioCtx.state !== 'running') return;
            getSfxBus(); whoosh(n % 2 ? 3400 : 2500, n % 2 ? 2600 : 1900, 0.035, 0.11, audioCtx.destination); ping(n % 2 ? 1900 : 1450, 0, 0.045, 0.02, audioCtx.destination);
        }
        // 倒數歸零：輕輕一聲
        function playChime() {
            if (!ensureAudio()) return;
            getSfxBus(); [[660, 0.09], [990, 0.03]].forEach(([f, level]) => ping(f, 0, 2.2, level));
        }

        // ===== Android 通知列迷你時鐘 =====
        // 網頁不能自己放一個常駐通知，但播放中的 <audio> 會有系統的媒體通知（通知列與鎖定畫面），而且關螢幕後頁面仍會繼續執行。
        // 所以計時的時候循環播放一段人耳聽不到的極小聲音檔，再把通知內容換成計時器。
        const supportsNotif = /Android/i.test(navigator.userAgent) && 'mediaSession' in navigator && 'MediaMetadata' in window;
        let isNotifOn = supportsNotif && localStorage.getItem('zenNotif') !== 'false';
        let notifAudio = null, notifArtKey = '';
        // 媒體通知會搶走音訊焦點（Spotify 會被暫停），所以只有自己開了聲音才使用；聲音是關的就完全不碰
        function isNotifActive() { return isNotifOn && noiseType !== 'off'; }

        function createNotifAudio() {
            const rate = 8000, n = rate * 10, view = new DataView(new ArrayBuffer(44 + n * 2));
            const text = (at, str) => [...str].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
            text(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt '); view.setUint32(16, 16, true);
            view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
            view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, n * 2, true);
            for (let i = 0; i < n; i++) view.setInt16(44 + i * 2, (Math.random() * 2 - 1) * 45, true);
            const audio = new Audio(URL.createObjectURL(new Blob([view], { type: 'audio/wav' })));
            audio.loop = true; return audio;
        }

        // 通知圖片：小小的翻牌時鐘（分鐘）加上進度條，底色用目前階段的顏色
        function drawNotifArt(shown, progress, color) {
            const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
            const h = Math.floor(shown / 3600), m = Math.floor((shown % 3600) / 60);
            const box = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
            g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
            const glow = g.createRadialGradient(256, 230, 60, 256, 230, 330); glow.addColorStop(0, color); glow.addColorStop(1, '#000'); g.fillStyle = glow; g.fillRect(0, 0, 512, 512);
            g.textAlign = 'center'; g.textBaseline = 'middle';
            (h ? [[24, String(h).padStart(2, '0')], [264, String(m).padStart(2, '0')]] : [[86, String(m).padStart(2, '0')]]).forEach(([x, digits]) => {
                const w = h ? 224 : 340; g.fillStyle = '#111'; box(x, 90, w, 290, 28);
                g.fillStyle = '#ddd'; g.font = `700 ${h ? 190 : 270}px Oswald, sans-serif`; g.fillText(digits, x + w / 2, 245, w - 16);
                g.fillStyle = '#000'; g.fillRect(x, 233, w, 5);
            });
            g.fillStyle = 'rgba(255,255,255,0.2)'; box(40, 430, 432, 20, 10);
            g.fillStyle = '#fff'; box(40, 430, Math.max(20, 432 * progress), 20, 10);
            return c.toDataURL('image/png');
        }

        function updateMediaNotification() {
            if (!supportsNotif) return;
            const session = navigator.mediaSession, running = !isPaused;
            if (!isNotifActive() || (!running && timerSeconds === 0)) { // 關閉或重置：收掉通知
                if (notifAudio) { notifAudio.pause(); notifAudio.removeAttribute('src'); notifAudio.load(); notifAudio = null; notifArtKey = ''; session.metadata = null; session.playbackState = 'none'; }
                return;
            }
            if (!notifAudio) {
                if (!running) return;
                notifAudio = createNotifAudio();
                const act = (want) => () => { if (isPaused === want) togglePause('notification'); };
                try { session.setActionHandler('play', act(true)); session.setActionHandler('pause', act(false)); } catch (e) {}
            }
            if (running && notifAudio.paused) notifAudio.play().catch(() => {});
            if (!running && !notifAudio.paused) notifAudio.pause();
            session.playbackState = running ? 'playing' : 'paused';

            // 系統進度條會自己走秒：倒數走完整輪，正計時走到下一個階段
            const cycle = getCurrentCycle(), stage = SOUND_STAGES[Math.min(cycle, SOUND_STAGES.length - 1)], done = isCountdownDone();
            const duration = done ? 3600 : isCountdown ? countdownTotal : SECONDS_PER_CYCLE, position = done ? overtimeSeconds % 3600 : isCountdown ? timerSeconds : timerSeconds % SECONDS_PER_CYCLE;
            const shown = done ? overtimeSeconds : isCountdown ? Math.ceil((countdownTotal - timerSeconds) / 60) * 60 : timerSeconds;
            const minutes = Math.floor(shown / 60), label = minutes >= 60 ? `${Math.floor(minutes / 60)} 小時 ${minutes % 60} 分` : `${minutes} 分鐘`;
            const sub = subjects.find(s => s.id == activeSubjectId);
            const title = (done ? (minutes ? `時間到，超時 ${label}` : '時間到！') : isCountdown ? `倒數剩 ${label}` : `已專注 ${label}`) + (running ? '' : '（暫停）');
            const key = [title, stage.name, sub && sub.name].join('|');
            if (key !== notifArtKey) {
                notifArtKey = key;
                const color = cycle > 0 ? storyLines[Math.min(cycle, storyLines.length) - 1].color : '#555555';
                session.metadata = new MediaMetadata({ title, artist: sub ? sub.name : '', album: `${stage.icon} ${stage.name}`, artwork: [{ src: drawNotifArt(shown, position / duration, color), sizes: '512x512', type: 'image/png' }] });
            }
            if (session.setPositionState) { try { session.setPositionState({ duration, position: Math.min(position, duration), playbackRate: 1 }); } catch (e) {} }
        }

        // 正計時或倒數進行中（或正在播放聲音）螢幕保持常亮，和聲音、通知的設定無關
        let wakeLock = null, wakeLockPending = false;
        async function updateWakeLock() {
            if (!navigator.wakeLock || wakeLockPending) return;
            const wanted = () => !document.hidden && (!isPaused || isNoiseOn);
            if (wanted() === !!wakeLock) return;
            wakeLockPending = true;
            try {
                if (wanted()) { const lock = await navigator.wakeLock.request('screen'); wakeLock = lock; lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; }); }
                else { const lock = wakeLock; wakeLock = null; await lock.release(); }
            } catch (e) { wakeLockPending = false; return; }
            wakeLockPending = false; updateWakeLock();
        }
        setInterval(updateWakeLock, 10000); // 切到別的 App 或省電模式會讓系統收回常亮，回來後補上

        function togglePause(e) {
            const fromNotification = e === 'notification';
            if (!isTimerMode && !fromNotification) return; 
            if (e && e.type === 'contextmenu') return; 
            
            if (isPaused && isViewingMode) { isViewingMode = false; document.getElementById('btn-view-mode').classList.remove('active'); applyClockVisibility(); }

            if (isClaimOpen()) return;
            if (isPeeking() && !fromNotification) { peekToast(); return; }
            const isFreshStart = isPaused && timerSeconds === 0;
            if (!isPaused) runTimer(); // 先補上到這一刻為止的秒數
            if (isPaused && isCountdown && !isCountdownDone()) roundBroken = !isFreshStart; // 從頭開始的才算完整的一輪
            isPaused = !isPaused; shouldRun.timer = shouldRun.countdown = false; shouldRun[isCountdown ? 'countdown' : 'timer'] = !isPaused; lastTickTime = Date.now(); saveTimerSeconds(); cancelReset(); if (effectTimeout) clearTimeout(effectTimeout);
            const currentCycle = getCurrentCycle();

            if (isPaused) stopNoise(); else { applySoundPrefs(); ensureAudio(); startNoise(); } // 先啟用音訊，之後的指針聲與特效音才播得出來
            syncModeUI();

            if (isPaused) {
                const isWhaleUnlocked = totalDailySecondsGlobal > UNLOCK_CUSTOM_THRESHOLD;
                if (isCountdownDone()) { showTextToast(`超時 ${formatDuration(overtimeSeconds)}，按「重置」結算`, 4500); }
                else if (isCountdown) { showTextToast(`暫停中，剩餘約 ${Math.ceil((countdownTotal - timerSeconds) / 60)} 分鐘`, 4500); }
                else if (isWhaleUnlocked) { showTextToast('計時已暫停（已喚醒星鯨，右側面板可自訂）', 5000); } 
                else {
                    let nextCycleDiff = SECONDS_PER_CYCLE - (timerSeconds % SECONDS_PER_CYCLE);
                    let nextStoryIndex = currentCycle === 0 ? 0 : currentCycle - 1; let nextStoryName = nextStoryIndex < storyLines.length ? storyLines[nextStoryIndex].name : '巔峰狀態';
                    let milestones = [ { name: nextStoryName, diff: nextCycleDiff } ];
                    if (timerSeconds < THRESHOLD_FIREFLIES) milestones.push({ name: '流螢模式', diff: THRESHOLD_FIREFLIES - timerSeconds });
                    else if (timerSeconds < THRESHOLD_STARS) milestones.push({ name: '星空模式', diff: THRESHOLD_STARS - timerSeconds });
                    else if (timerSeconds < THRESHOLD_SHOOTING) milestones.push({ name: '流星模式', diff: THRESHOLD_SHOOTING - timerSeconds });
                    milestones.push({ name: '星鯨現身', diff: (UNLOCK_CUSTOM_THRESHOLD + 1) - totalDailySecondsGlobal });
                    milestones.sort((a, b) => a.diff - b.diff); const closest = milestones[0]; const diffInMinutes = Math.max(1, Math.ceil(closest.diff / 60));
                    showTextToast(`暫停中，約 ${diffInMinutes} 分鐘後進入 ${closest.name} `, 4500);
                }
                updateBacklightAndNorthStar(currentCycle, isTimerMode, true); updateUniverseBackground(); saveSubjects(); if (isPeeking()) { loadEngine(viewMode === 'countdown', false); renderTime(); syncModeUI(); } else if (isTimerMode) spawnBubbles(); renderDrawer(); 
            } else {
                showTextToast(isFreshStart ? '計時開始' : '計時繼續', 2500); updateBacklightAndNorthStar(currentCycle, isTimerMode, false); updateUniverseBackground(); clearBubbles(); hideQuote(); renderDrawer(); 
            }
        }

        // 重置：右鍵雙擊，或暫停時按「重置」按鈕兩下（第二下為確認）
        function cancelReset() {
            clearTimeout(resetTimeout); resetPending = false;
            const btn = document.getElementById('reset-btn'); btn.classList.remove('confirm'); btn.innerText = '↺ 重置';
        }

        function resetTimer(e) {
            e.preventDefault(); if (!isTimerMode) return;
            if (isClaimOpen()) return;
            if (isPeeking()) { peekToast(); return; }
            // 超時中：先結算超出的時間（不用先暫停）
            if (isCountdownDone()) {
                runTimer(); cancelReset();
                if (overtimeSeconds > 0) openClaim(); else rearmCountdown();
                return;
            }
            if (!isPaused) { showTextToast('請先暫停計時，再進行重置', 2500); return; }

            if (!resetPending) {
                resetPending = true; resetTimeout = setTimeout(cancelReset, 3500);
                const btn = document.getElementById('reset-btn'); btn.classList.add('confirm'); btn.innerText = '確定重置？';
                showTextToast(isCountdown ? '再按一次確認重置倒數' : '再按一次確認歸零 (將回到初始白光與種子階段)', 3500);
                return;
            }
            cancelReset();
            if (isCountdown) { rearmCountdown(); showTextToast('倒數已重置，點擊時鐘或空白鍵開始', 3000); return; }

            shouldRun.timer = false;
            timerSeconds = 0; saveTimerSeconds(); // 確保手動歸零時，暫存檔也被清空
            localStorage.removeItem('zenIsTimerMode');
            currentSessionSubjectId = null;
            renderTime(); updateBacklightAndNorthStar(0, true, true); updateEmojiBtn(0);
            showTextToast('計時已歸零，點擊時鐘或空白鍵開始', 3000); renderDrawer(); updateUniverseBackground(); hideQuote(); syncModeUI(); celebrateStreak();
        }

        document.addEventListener('keydown', function(e) { if (isStreakOpen()) { if (e.code === 'Escape' || e.code === 'Space') { e.preventDefault(); closeStreak(); } return; } if (isClaimOpen()) return; if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) { toggleFullScreen(); return; } if (e.code === 'Space') { if (document.activeElement && document.activeElement.tagName === 'INPUT') return; e.preventDefault(); togglePause(e); } });
        
        checkDailyReset(); localStorage.setItem('zenStreakReady', '1');
        // 網頁一直開著過夜時也要換日；正在計時就等到暫停
        function rollDayIfNeeded() {
            if (!isPaused || isClaimOpen() || document.hidden || localStorage.getItem('zenLastDate') === new Date(Date.now() - 6 * 3600 * 1000).toDateString()) return;
            checkDailyReset(); renderDrawer(); syncNoiseUI();
        }
        setTimeout(syncSeason, 0); setInterval(syncSeason, 3000); window.addEventListener('resize', syncSeason); document.addEventListener('visibilitychange', syncSeason);
        setInterval(rollDayIfNeeded, 30000); document.addEventListener('visibilitychange', rollDayIfNeeded);
        // 💡 對抗瀏覽器背景休眠：回到畫面時立刻依實際時間補上秒數，並恢復聲音
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) return;
            if (audioCtx && audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
            runTimer(); updateMediaNotification(); updateWakeLock();
        });

        // 💡 檢查是否有過期或還沒過期的體驗任務
      let tkExpire = localStorage.getItem('zenTK888Expire');
      if (tkExpire) {
          let timeLeft = parseInt(tkExpire) - Date.now();
          if (timeLeft <= 0) {
              // 已經過期了，直接刪除
              subjects = subjects.filter(s => !s.name.includes('體驗卡任務'));
              localStorage.removeItem('zenTK888Expire');
              saveSubjects();
          } else {
              // 還沒過期，重新接上剩下的定時器
              setTimeout(() => {
                  subjects = subjects.filter(s => !s.name.includes('體驗卡任務'));
                  localStorage.removeItem('zenTK888Expire');
                  if (!subjects.find(s => s.id == activeSubjectId)) activeSubjectId = subjects[0].id;
                  saveSubjects();
                  renderDrawer();
                  showTextToast("⏳ 體驗卡任務已到期消失，控制台重新鎖定", 4500);
              }, timeLeft);
          }
      }

         renderDrawer();  

document.getElementById('toggle-btn').addEventListener('click', () => toggleModePanel());
document.getElementById('reset-btn').addEventListener('click', (e) => { e.currentTarget.blur(); resetTimer(e); });
document.getElementById('mode-panel').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    if (btn.dataset.mode) setMode(btn.dataset.mode);
    else if (btn.dataset.check === 'chk-fullscreen') toggleFullScreen();
    else if (btn.dataset.check) { const chk = document.getElementById(btn.dataset.check); chk.checked = !chk.checked; chk.dispatchEvent(new Event('change')); }
    else if (btn.dataset.min) setCountdownMinutes(+btn.dataset.min);
    else if (btn.dataset.step) setCountdownMinutes(countdownTotal / 60 + (+btn.dataset.step));
    else if (btn.id === 'cd-start') {
        if (isPeeking()) { releasePeek(); return; }
        togglePause(); if (!isPaused) toggleModePanel(false);
    }
});
document.getElementById('cd-minutes').addEventListener('focus', (e) => e.target.select()); // 點一下就整個選起來，直接打新的數字
document.getElementById('cd-minutes').addEventListener('change', (e) => {
    const min = parseInt(e.target.value);
    if (min > 0) setCountdownMinutes(min); else syncModeUI(); // 空白或亂打：維持原本的時間
    if (min > 600) showTextToast('最長 600 分鐘', 2500);
});
document.getElementById('cd-minutes').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
document.getElementById('btn-fullscreen').addEventListener('click', (e) => { toggleFullScreen(); e.currentTarget.blur(); });
document.getElementById('peek-stop').addEventListener('click', releasePeek);

// ===== 倒數尚未開始時：滾輪、上下鍵切換四個預設時間；點畫面開始 =====
const PRESETS = [[15, '卡關題'], [30, '低能量'], [60, '一單元'], [100, '模擬考']];
function isArmed() { return viewMode === 'countdown' && !isPeeking() && isPaused && timerSeconds === 0 && !isClaimOpen() && !isStreakOpen() && !isTourOpen() && !isViewingMode; }
function stepPreset(up) {
    const now = countdownTotal / 60;
    const next = up ? PRESETS.find(([m]) => m > now) : [...PRESETS].reverse().find(([m]) => m < now);
    if (!next) return;
    setCountdownMinutes(next[0]); showTextToast(`${next[0]} 分鐘　${next[1]}`, 1500);
}
let lastWheelTime = 0;
document.addEventListener('wheel', (e) => {
    if (!isArmed() || Math.abs(e.deltaY) < 4 || e.ctrlKey || e.target.closest('.drawer, .mode-panel')) return;
    const now = Date.now(); if (now - lastWheelTime < 220) return; // 滾一格換一個，觸控板也不會一次衝到底
    lastWheelTime = now; stepPreset(e.deltaY < 0);
}, { passive: true });
document.addEventListener('keydown', (e) => {
    if ((e.code !== 'ArrowUp' && e.code !== 'ArrowDown') || !isArmed() || document.activeElement?.tagName === 'INPUT') return;
    e.preventDefault(); stepPreset(e.code === 'ArrowUp');
});
// 點時鐘以外的空白處也能開始（這一下若是用來關閉側欄就不算）
let wasOverlayOpen = false;
document.addEventListener('click', () => { wasOverlayOpen = !!document.querySelector('.drawer.open'); }, true);
document.addEventListener('click', (e) => { if (!wasOverlayOpen && isArmed() && (e.target === document.body || e.target === document.documentElement)) togglePause(); });

syncSfxUI();
document.getElementById('claim-yes').addEventListener('click', () => settleOvertime(true));
document.getElementById('claim-no').addEventListener('click', () => settleOvertime(false));
document.getElementById('claim-cancel').addEventListener('click', cancelClaim);
if (!document.fullscreenEnabled) { document.getElementById('btn-fullscreen').style.display = 'none'; document.querySelector('[data-check=chk-fullscreen]').style.display = 'none'; document.getElementById('chk-fullscreen').closest('label').style.display = 'none'; } // iPhone 不支援
// 點完開關就放掉焦點，空白鍵才會是暫停 / 繼續
document.addEventListener('change', (e) => { if (e.target.type === 'checkbox') e.target.blur(); });
setInterval(updateMiniClock, 1000);
document.getElementById('notif-row').classList.toggle('show', supportsNotif);
document.getElementById('chk-notif').checked = isNotifOn;
document.getElementById('chk-notif').addEventListener('change', (e) => { isNotifOn = e.target.checked; localStorage.setItem('zenNotif', isNotifOn); updateMediaNotification(); updateWakeLock(); e.target.blur(); });
document.querySelectorAll('.volume-music').forEach(el => {
    el.value = noiseVolume;
    el.addEventListener('input', () => {
        noiseVolume = +el.value; localStorage.setItem('zenNoiseVolume', noiseVolume);
        document.querySelectorAll('.volume-music').forEach(o => { if (o !== el) o.value = noiseVolume; });
        if (noiseSource) noiseGain.gain.setTargetAtTime(noiseGainValue(), audioCtx.currentTime, 0.05);
    });
    el.addEventListener('change', () => el.blur()); // 放開後空白鍵仍可暫停
});
document.getElementById('sfx-volume').addEventListener('input', (e) => { sfxVolume = +e.target.value; localStorage.setItem('zenSfxVolume', sfxVolume); });
document.getElementById('sfx-volume').addEventListener('change', (e) => { e.target.blur(); previewSfx('超亮'); }); // 放開就聽得到現在多大聲
document.querySelectorAll('[data-sfx-toggle]').forEach(b => b.addEventListener('click', () => { b.blur(); toggleSfx(); }));
document.querySelectorAll('[data-sfx-test]').forEach(b => b.addEventListener('click', () => { b.blur(); previewSfx(b.dataset.sfxTest); }));
// 點面板外面關閉面板；若點到時鐘，這一下只負責關閉，不會誤觸暫停
document.addEventListener('click', (e) => {
    if (!document.getElementById('mode-panel').classList.contains('open')) return;
    if (e.target.closest('#mode-panel') || e.target.closest('#toggle-btn')) return;
    toggleModePanel(false);
    if (e.target.closest('#clock-area') && !isArmed()) e.stopPropagation(); // 倒數待命時，點畫面直接開始
}, true);
document.getElementById('clock-area').addEventListener('click', togglePause); 
document.getElementById('clock-area').addEventListener('contextmenu', resetTimer); 

// 💡 判斷：如果是重新整理後帶有計時狀態，直接還原畫面但不自動開始跑
if (isTimerMode) {
    const secondsUnit = document.getElementById('seconds');
    secondsUnit.classList.add('flask-shape');
    document.getElementById('ampm').style.opacity = 0;

    renderTime();
    const currentCycle = getCurrentCycle();
    applyClockVisibility(); 
    updateUniverseBackground(); 
    updateEmojiBtn(currentCycle);
    showTextToast('已恢復上次計時狀態（目前為暫停）', 3000);
} else {
    runClock(); 
    clockInterval = setInterval(runClock, 1000);
}
timerInterval = setInterval(runTimer, 250);
// 上一版還沒結算的那一輪倒數：直接補進今日總時數
if (localStorage.getItem('zenCountdownClaim')) {
    localStorage.removeItem('zenCountdownClaim');
    const pending = parseInt(localStorage.getItem('zenCountdownElapsed')) || 0;
    if (pending > 0) { addFocusSeconds(pending); renderDrawer(); }
}
syncModeUI(); syncNoiseUI(); renderConstellations();
    </script>
</body>
</html>
